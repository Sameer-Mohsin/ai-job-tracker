import { getJobs, searchJobs } from '../services/jobFetcher.js';
import { matchJobsWithResume } from '../ai/jobMatcher.js';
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

async function jobsRoutes(fastify, options) {
    // Get all jobs with filters
    fastify.get('/', {
        onRequest: [fastify.authenticate]
    }, async (request) => {
        const {
            title,
            skills,
            datePosted,
            jobType,
            workMode,
            location,
            minMatchScore,
            page = 1,
            limit = 20
        } = request.query;

        const filters = {
            title,
            skills: skills ? skills.split(',').map(s => s.trim()) : [],
            datePosted,
            jobType,
            workMode,
            location
        };

        // Fetch jobs (from Adzuna or mock data)
        let jobs = await searchJobs(filters);

        // Get user's resume for matching
        const resumeText = getResumeText(request.user.id);

        // Calculate match scores if resume exists
        if (resumeText) {
            jobs = await matchJobsWithResume(jobs, resumeText);
        } else {
            // Add default scores if no resume
            jobs = jobs.map(job => ({ ...job, matchScore: null, matchDetails: null }));
        }

        // Filter by match score if specified
        if (minMatchScore && resumeText) {
            jobs = jobs.filter(job => job.matchScore >= parseInt(minMatchScore));
        }

        // Sort by match score (highest first)
        jobs.sort((a, b) => (b.matchScore || 0) - (a.matchScore || 0));

        // Paginate
        const startIndex = (page - 1) * limit;
        const paginatedJobs = jobs.slice(startIndex, startIndex + parseInt(limit));

        return {
            jobs: paginatedJobs,
            total: jobs.length,
            page: parseInt(page),
            totalPages: Math.ceil(jobs.length / limit),
            hasResume: !!resumeText
        };
    });

    // Get top matches for user
    fastify.get('/matches', {
        onRequest: [fastify.authenticate]
    }, async (request) => {
        const resumeText = getResumeText(request.user.id);

        if (!resumeText) {
            return {
                matches: [],
                message: 'Upload your resume to see personalized matches'
            };
        }

        let jobs = await getJobs();
        jobs = await matchJobsWithResume(jobs, resumeText);

        // Get top 8 matches
        const topMatches = jobs
            .filter(job => job.matchScore >= 50)
            .sort((a, b) => b.matchScore - a.matchScore)
            .slice(0, 8);

        return { matches: topMatches };
    });

    // Get single job by ID
    fastify.get('/:id', {
        onRequest: [fastify.authenticate]
    }, async (request, reply) => {
        const { id } = request.params;
        const jobs = await getJobs();
        const job = jobs.find(j => j.id === id);

        if (!job) {
            return reply.status(404).send({ error: 'Job not found' });
        }

        const resumeText = getResumeText(request.user.id);
        if (resumeText) {
            const [matchedJob] = await matchJobsWithResume([job], resumeText);
            return matchedJob;
        }

        return { ...job, matchScore: null, matchDetails: null };
    });
}

export default jobsRoutes;
