import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { parseResume } from '../utils/resumeParser.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const resumesFile = path.join(__dirname, '../../../data/resumes.json');

// Ensure data file exists
function ensureDataFile() {
    const dataDir = path.dirname(resumesFile);
    if (!fs.existsSync(dataDir)) {
        fs.mkdirSync(dataDir, { recursive: true });
    }
    if (!fs.existsSync(resumesFile)) {
        fs.writeFileSync(resumesFile, JSON.stringify({ resumes: {} }, null, 2));
    }
}

function getResumes() {
    ensureDataFile();
    return JSON.parse(fs.readFileSync(resumesFile, 'utf-8')).resumes;
}

function saveResumes(resumes) {
    ensureDataFile();
    fs.writeFileSync(resumesFile, JSON.stringify({ resumes }, null, 2));
}

async function resumeRoutes(fastify, options) {
    // Upload resume
    fastify.post('/upload', {
        onRequest: [fastify.authenticate]
    }, async (request, reply) => {
        const data = await request.file();

        if (!data) {
            return reply.status(400).send({ error: 'No file uploaded' });
        }

        const allowedTypes = ['application/pdf', 'text/plain'];
        if (!allowedTypes.includes(data.mimetype)) {
            return reply.status(400).send({ error: 'Only PDF and TXT files are allowed' });
        }

        try {
            // Read file buffer
            const buffer = await data.toBuffer();

            // Parse resume text
            const text = await parseResume(buffer, data.mimetype);

            if (!text || text.trim().length < 50) {
                return reply.status(400).send({ error: 'Could not extract text from resume. Please try a different file.' });
            }

            // Save resume (one per user)
            const resumes = getResumes();
            resumes[request.user.id] = {
                text,
                filename: data.filename,
                uploadedAt: new Date().toISOString()
            };
            saveResumes(resumes);

            return {
                success: true,
                message: 'Resume uploaded successfully',
                filename: data.filename,
                textLength: text.length
            };
        } catch (error) {
            console.error('Resume upload error:', error);
            return reply.status(500).send({ error: 'Failed to process resume' });
        }
    });

    // Get current resume
    fastify.get('/', {
        onRequest: [fastify.authenticate]
    }, async (request) => {
        const resumes = getResumes();
        const resume = resumes[request.user.id];

        if (!resume) {
            return { hasResume: false };
        }

        return {
            hasResume: true,
            filename: resume.filename,
            uploadedAt: resume.uploadedAt,
            textPreview: resume.text.substring(0, 500) + '...'
        };
    });

    // Delete resume
    fastify.delete('/', {
        onRequest: [fastify.authenticate]
    }, async (request) => {
        const resumes = getResumes();

        if (!resumes[request.user.id]) {
            return { success: true, message: 'No resume to delete' };
        }

        delete resumes[request.user.id];
        saveResumes(resumes);

        return { success: true, message: 'Resume deleted' };
    });
}

export default resumeRoutes;
