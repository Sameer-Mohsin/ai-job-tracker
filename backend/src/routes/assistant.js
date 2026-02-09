import { processMessage } from '../ai/assistantGraph.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const resumesFile = path.join(__dirname, '../../../data/resumes.json');

function getResumeText(userId) {
    if (!fs.existsSync(resumesFile)) return null;
    const data = JSON.parse(fs.readFileSync(resumesFile, 'utf-8'));
    return data.resumes?.[userId]?.text || null;
}

async function assistantRoutes(fastify, options) {
    // Chat with AI assistant
    fastify.post('/chat', {
        onRequest: [fastify.authenticate]
    }, async (request, reply) => {
        const { message, conversationHistory = [] } = request.body;

        if (!message) {
            return reply.status(400).send({ error: 'Message required' });
        }

        try {
            const resumeText = getResumeText(request.user.id);

            const response = await processMessage({
                message,
                conversationHistory,
                resumeText,
                userId: request.user.id
            });

            return response;
        } catch (error) {
            console.error('Assistant error:', error);
            return reply.status(500).send({ error: 'Assistant temporarily unavailable' });
        }
    });

    // Get AI capabilities info
    fastify.get('/capabilities', async () => {
        const hasOpenAI = !!process.env.OPENAI_API_KEY;

        return {
            mode: hasOpenAI ? 'ai' : 'mock',
            capabilities: [
                'Natural language job search',
                'Filter control (e.g., "show remote jobs")',
                'Job matching explanations',
                'Application tracking help',
                'Product questions'
            ],
            examples: [
                'Show me remote React jobs',
                'Only full-time positions in Bangalore',
                'Jobs with high match scores',
                'Clear all filters',
                'How does job matching work?'
            ]
        };
    });
}

export default assistantRoutes;
