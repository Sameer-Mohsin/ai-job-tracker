import { ChatOpenAI } from '@langchain/openai';
import { PromptTemplate } from '@langchain/core/prompts';
import { StructuredOutputParser } from 'langchain/output_parsers';
import { z } from 'zod';
import { extractSkills, extractExperience } from '../utils/resumeParser.js';

// Output schema for job matching
const matchSchema = z.object({
    score: z.number().min(0).max(100).describe('Match score from 0 to 100'),
    matchingSkills: z.array(z.string()).describe('Skills that match between resume and job'),
    relevantExperience: z.array(z.string()).describe('Relevant experience points'),
    explanation: z.string().describe('Brief explanation of the match')
});

const parser = StructuredOutputParser.fromZodSchema(matchSchema);

const matchPrompt = PromptTemplate.fromTemplate(`
You are a job matching expert. Analyze how well this resume matches the job description.

Resume:
{resume}

Job Title: {jobTitle}
Company: {company}
Job Description:
{jobDescription}

Required Skills: {requiredSkills}

{format_instructions}

Be accurate and specific. Consider:
1. Technical skills overlap
2. Experience level requirements
3. Industry relevance
4. Job title alignment
`);

/**
 * Match jobs with resume using LangChain (if API key available) or algorithm
 */
export async function matchJobsWithResume(jobs, resumeText) {
    const hasOpenAI = !!process.env.OPENAI_API_KEY;

    if (hasOpenAI) {
        return matchWithLangChain(jobs, resumeText);
    }

    return matchWithAlgorithm(jobs, resumeText);
}

/**
 * Match using LangChain + OpenAI
 */
async function matchWithLangChain(jobs, resumeText) {
    const llm = new ChatOpenAI({
        modelName: 'gpt-3.5-turbo',
        temperature: 0.3,
        openAIApiKey: process.env.OPENAI_API_KEY
    });

    const matchedJobs = [];

    // Process in batches to avoid rate limits
    for (const job of jobs) {
        try {
            const formattedPrompt = await matchPrompt.format({
                resume: resumeText.substring(0, 2000), // Limit resume length
                jobTitle: job.title,
                company: job.company,
                jobDescription: job.description.substring(0, 1000),
                requiredSkills: job.skills?.join(', ') || 'Not specified',
                format_instructions: parser.getFormatInstructions()
            });

            const response = await llm.invoke(formattedPrompt);
            const matchDetails = await parser.parse(response.content);

            matchedJobs.push({
                ...job,
                matchScore: matchDetails.score,
                matchDetails: {
                    matchingSkills: matchDetails.matchingSkills,
                    relevantExperience: matchDetails.relevantExperience,
                    explanation: matchDetails.explanation
                }
            });
        } catch (error) {
            console.error(`LangChain matching error for job ${job.id}:`, error);
            // Fall back to algorithm for this job
            const algorithmMatch = calculateAlgorithmMatch(job, resumeText);
            matchedJobs.push({
                ...job,
                matchScore: algorithmMatch.score,
                matchDetails: algorithmMatch.details
            });
        }
    }

    return matchedJobs;
}

/**
 * Match using algorithm (no API key needed)
 */
function matchWithAlgorithm(jobs, resumeText) {
    return jobs.map(job => {
        const match = calculateAlgorithmMatch(job, resumeText);
        return {
            ...job,
            matchScore: match.score,
            matchDetails: match.details
        };
    });
}

/**
 * Calculate match score using keyword matching algorithm
 */
function calculateAlgorithmMatch(job, resumeText) {
    const resumeSkills = extractSkills(resumeText);
    const resumeExp = extractExperience(resumeText);
    const resumeLower = resumeText.toLowerCase();

    // Get job requirements
    const jobSkills = job.skills || extractSkillsFromJob(job);
    const jobText = `${job.title} ${job.description}`.toLowerCase();

    // 1. Skill match (40% of score)
    const skillMatches = resumeSkills.filter(skill =>
        jobSkills.some(js => js.toLowerCase() === skill.toLowerCase()) ||
        jobText.includes(skill.toLowerCase())
    );
    const skillScore = jobSkills.length > 0
        ? (skillMatches.length / jobSkills.length) * 40
        : skillMatches.length > 0 ? 25 : 0;

    // 2. Title relevance (25% of score)
    const titleWords = job.title.toLowerCase().split(/\s+/);
    const titleMatches = titleWords.filter(word =>
        word.length > 3 && resumeLower.includes(word)
    );
    const titleScore = (titleMatches.length / Math.max(titleWords.length, 1)) * 25;

    // 3. Experience level match (20% of score)
    let expScore = 10; // Base score
    if (resumeExp.level === 'senior' && jobText.includes('senior')) expScore = 20;
    else if (resumeExp.level === 'mid' && !jobText.includes('senior')) expScore = 18;
    else if (resumeExp.level === 'entry' && (jobText.includes('junior') || jobText.includes('entry'))) expScore = 18;

    // 4. Keyword overlap (15% of score)
    const importantKeywords = ['full-stack', 'frontend', 'backend', 'devops', 'cloud', 'api', 'database', 'agile'];
    const keywordMatches = importantKeywords.filter(kw =>
        resumeLower.includes(kw) && jobText.includes(kw)
    );
    const keywordScore = (keywordMatches.length / importantKeywords.length) * 15;

    // Calculate total score
    const totalScore = Math.min(100, Math.round(skillScore + titleScore + expScore + keywordScore));

    // Build explanation
    const matchingSkills = skillMatches.length > 0 ? skillMatches : ['General programming skills'];
    const relevantExp = [];
    if (resumeExp.years > 0) relevantExp.push(`${resumeExp.years}+ years of experience`);
    if (resumeExp.hasLeadership) relevantExp.push('Leadership experience');
    if (titleMatches.length > 0) relevantExp.push(`Relevant ${titleMatches.join(', ')} experience`);

    let explanation = '';
    if (totalScore >= 70) {
        explanation = `Strong match! Your skills in ${matchingSkills.slice(0, 3).join(', ')} align well with this role.`;
    } else if (totalScore >= 40) {
        explanation = `Moderate match. Consider highlighting your ${matchingSkills[0] || 'relevant'} experience.`;
    } else {
        explanation = `This role may require additional skills. Focus on gaining experience in ${jobSkills[0] || 'relevant technologies'}.`;
    }

    return {
        score: totalScore,
        details: {
            matchingSkills,
            relevantExperience: relevantExp.length > 0 ? relevantExp : ['General software development'],
            explanation
        }
    };
}

/**
 * Extract skills from job posting
 */
function extractSkillsFromJob(job) {
    const commonSkills = [
        'javascript', 'typescript', 'python', 'java', 'react', 'angular', 'vue', 'node.js',
        'express', 'django', 'flask', 'spring', 'aws', 'azure', 'gcp', 'docker', 'kubernetes',
        'sql', 'postgresql', 'mongodb', 'redis', 'graphql', 'rest'
    ];

    const jobText = `${job.title} ${job.description}`.toLowerCase();
    return commonSkills.filter(skill => jobText.includes(skill));
}
