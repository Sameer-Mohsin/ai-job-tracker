import { ChatOpenAI } from '@langchain/openai';
import { HumanMessage, AIMessage, SystemMessage } from '@langchain/core/messages';

// Filter action types
const FILTER_ACTIONS = {
    SET_WORK_MODE: 'setWorkMode',
    SET_JOB_TYPE: 'setJobType',
    SET_LOCATION: 'setLocation',
    SET_SKILLS: 'setSkills',
    SET_TITLE: 'setTitle',
    SET_MIN_MATCH_SCORE: 'setMinMatchScore',
    CLEAR_FILTERS: 'clearFilters',
    SEARCH: 'search'
};

/**
 * Process a chat message and return response with optional UI actions
 */
export async function processMessage({ message, conversationHistory, resumeText, userId }) {
    const hasOpenAI = !!process.env.OPENAI_API_KEY;

    if (hasOpenAI) {
        return processWithLangGraph(message, conversationHistory, resumeText);
    }

    return processWithPatterns(message, resumeText);
}

/**
 * Process with LangGraph (when OpenAI key is available)
 */
async function processWithLangGraph(message, conversationHistory, resumeText) {
    const llm = new ChatOpenAI({
        modelName: 'gpt-3.5-turbo',
        temperature: 0.7,
        openAIApiKey: process.env.OPENAI_API_KEY
    });

    const systemPrompt = `You are an AI assistant for a job search application. You can:
1. Help users search for jobs using natural language
2. Control UI filters based on user requests
3. Explain job matching and how the app works
4. Help track job applications

When a user asks to filter or search jobs, you should return filter actions in your response.
Be concise and helpful. If the user asks about their resume match, use the resume context provided.

Resume Summary: ${resumeText ? resumeText.substring(0, 500) + '...' : 'No resume uploaded yet'}

Return your response in this JSON format:
{
  "message": "Your helpful response to the user",
  "actions": [
    {
      "type": "actionType",
      "value": "action value"
    }
  ]
}

Available action types:
- setWorkMode: "remote" | "hybrid" | "on-site"
- setJobType: "full-time" | "internship" | "contract"
- setLocation: string (city name)
- setSkills: string[] (array of skills)
- setTitle: string (job title search)
- setMinMatchScore: number (0-100)
- clearFilters: true
- search: string (search query)

If no filter actions are needed, return an empty actions array.`;

    const messages = [
        new SystemMessage(systemPrompt),
        ...conversationHistory.map(msg =>
            msg.role === 'user' ? new HumanMessage(msg.content) : new AIMessage(msg.content)
        ),
        new HumanMessage(message)
    ];

    try {
        const response = await llm.invoke(messages);

        // Try to parse JSON response
        try {
            const parsed = JSON.parse(response.content);
            return {
                message: parsed.message,
                actions: parsed.actions || [],
                source: 'langchain'
            };
        } catch {
            // If not JSON, return as plain message
            return {
                message: response.content,
                actions: [],
                source: 'langchain'
            };
        }
    } catch (error) {
        console.error('LangGraph error:', error);
        return processWithPatterns(message, resumeText);
    }
}

/**
 * Process with pattern matching (no API key needed)
 */
function processWithPatterns(message, resumeText) {
    const msgLower = message.toLowerCase();
    const actions = [];
    let responseMessage = '';

    // Work mode detection
    if (msgLower.includes('remote')) {
        actions.push({ type: FILTER_ACTIONS.SET_WORK_MODE, value: 'remote' });
        responseMessage = "I've filtered to show only remote positions.";
    } else if (msgLower.includes('hybrid')) {
        actions.push({ type: FILTER_ACTIONS.SET_WORK_MODE, value: 'hybrid' });
        responseMessage = "I've filtered to show hybrid positions.";
    } else if (msgLower.includes('on-site') || msgLower.includes('onsite') || msgLower.includes('office')) {
        actions.push({ type: FILTER_ACTIONS.SET_WORK_MODE, value: 'on-site' });
        responseMessage = "I've filtered to show on-site positions.";
    }

    // Job type detection
    if (msgLower.includes('internship') || msgLower.includes('intern')) {
        actions.push({ type: FILTER_ACTIONS.SET_JOB_TYPE, value: 'internship' });
        responseMessage += " Showing internship positions.";
    } else if (msgLower.includes('full-time') || msgLower.includes('full time')) {
        actions.push({ type: FILTER_ACTIONS.SET_JOB_TYPE, value: 'full-time' });
        responseMessage += " Showing full-time positions.";
    } else if (msgLower.includes('contract')) {
        actions.push({ type: FILTER_ACTIONS.SET_JOB_TYPE, value: 'contract' });
        responseMessage += " Showing contract positions.";
    }

    // Skill/technology detection
    const skills = [];
    const techKeywords = ['react', 'node', 'python', 'java', 'javascript', 'typescript',
        'angular', 'vue', 'django', 'flask', 'aws', 'docker', 'kubernetes', 'mongodb', 'postgresql'];

    for (const tech of techKeywords) {
        if (msgLower.includes(tech)) {
            skills.push(tech.charAt(0).toUpperCase() + tech.slice(1));
        }
    }

    if (skills.length > 0) {
        actions.push({ type: FILTER_ACTIONS.SET_SKILLS, value: skills });
        responseMessage += ` Filtering for ${skills.join(', ')} jobs.`;
    }

    // Location detection
    const locations = ['bangalore', 'mumbai', 'delhi', 'hyderabad', 'chennai', 'pune',
        'new york', 'san francisco', 'seattle', 'austin', 'chicago', 'boston',
        'london', 'berlin', 'toronto'];

    for (const loc of locations) {
        if (msgLower.includes(loc)) {
            const capitalizedLoc = loc.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
            actions.push({ type: FILTER_ACTIONS.SET_LOCATION, value: capitalizedLoc });
            responseMessage += ` Showing jobs in ${capitalizedLoc}.`;
            break;
        }
    }

    // Match score filter
    if (msgLower.includes('high match') || msgLower.includes('best match') || msgLower.includes('top match')) {
        actions.push({ type: FILTER_ACTIONS.SET_MIN_MATCH_SCORE, value: 70 });
        responseMessage += " Showing only high-matching jobs (70%+ match).";
    }

    // Clear filters
    if (msgLower.includes('clear') && (msgLower.includes('filter') || msgLower.includes('all'))) {
        actions.push({ type: FILTER_ACTIONS.CLEAR_FILTERS, value: true });
        responseMessage = "I've cleared all filters. Showing all jobs now.";
    }

    // Help questions
    if (msgLower.includes('how') && (msgLower.includes('match') || msgLower.includes('score'))) {
        responseMessage = `Our job matching works by comparing your resume with each job description. We analyze:
    
📊 **Skills Match** - Technical skills that overlap
📈 **Experience Level** - Years of experience alignment  
🎯 **Role Relevance** - How well the job title fits your background
🔑 **Keywords** - Important industry terms

The resulting score (0-100) helps you prioritize applications!`;
    }

    if (msgLower.includes('how') && msgLower.includes('apply')) {
        responseMessage = `To track an application:

1. Click **Apply** on any job card
2. You'll be taken to the company's site
3. When you return, a popup asks "Did you apply?"
4. Click **Yes, Applied** to track it
5. View your applications in the **Dashboard**

You can update status as you progress: Applied → Interview → Offer/Rejected`;
    }

    if (msgLower.includes('upload') && msgLower.includes('resume')) {
        responseMessage = `To upload your resume:

1. Go to the **Resume** section (in navbar or after login)
2. Drag & drop your PDF or TXT file
3. We'll extract the text and use it for matching

Only one resume is stored at a time - you can replace it anytime!`;
    }

    if (msgLower.includes('where') && msgLower.includes('application')) {
        responseMessage = "Your tracked applications are in the **Dashboard** tab. You'll see all jobs you've applied to with their current status and timeline.";
    }

    // Default greeting
    if (!responseMessage && (msgLower.includes('hello') || msgLower.includes('hi') || msgLower.includes('hey'))) {
        responseMessage = `Hello! 👋 I'm your AI job search assistant. I can help you:

• **Search jobs**: "Show me remote React jobs"
• **Filter results**: "Only full-time in Bangalore"  
• **Get matches**: "Show high-matching jobs"
• **Answer questions**: "How does matching work?"

What would you like to do?`;
    }

    // Fallback
    if (!responseMessage && actions.length === 0) {
        responseMessage = `I can help you search and filter jobs! Try saying:

• "Show remote jobs"
• "React and Node.js positions"
• "Full-time jobs in New York"
• "Only high match scores"
• "Clear all filters"

Or ask me about how job matching works, how to apply, or upload your resume.`;
    }

    return {
        message: responseMessage.trim(),
        actions,
        source: 'patterns'
    };
}
