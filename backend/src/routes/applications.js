import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { v4 as uuidv4 } from 'uuid';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const applicationsFile = path.join(__dirname, '../../../data/applications.json');

function ensureDataFile() {
    const dataDir = path.dirname(applicationsFile);
    if (!fs.existsSync(dataDir)) {
        fs.mkdirSync(dataDir, { recursive: true });
    }
    if (!fs.existsSync(applicationsFile)) {
        fs.writeFileSync(applicationsFile, JSON.stringify({ applications: [] }, null, 2));
    }
}

function getApplications() {
    ensureDataFile();
    return JSON.parse(fs.readFileSync(applicationsFile, 'utf-8')).applications;
}

function saveApplications(applications) {
    ensureDataFile();
    fs.writeFileSync(applicationsFile, JSON.stringify({ applications }, null, 2));
}

async function applicationsRoutes(fastify, options) {
    // Get user's applications
    fastify.get('/', {
        onRequest: [fastify.authenticate]
    }, async (request) => {
        const applications = getApplications();
        const userApps = applications.filter(app => app.userId === request.user.id);

        // Sort by most recent first
        userApps.sort((a, b) => new Date(b.appliedAt) - new Date(a.appliedAt));

        return { applications: userApps };
    });

    // Track new application
    fastify.post('/', {
        onRequest: [fastify.authenticate]
    }, async (request, reply) => {
        const { jobId, jobTitle, company, location, jobUrl } = request.body;

        if (!jobId || !jobTitle || !company) {
            return reply.status(400).send({ error: 'Job details required' });
        }

        const applications = getApplications();

        // Check if already applied
        const existing = applications.find(
            app => app.userId === request.user.id && app.jobId === jobId
        );

        if (existing) {
            return reply.status(400).send({ error: 'Already tracked this application' });
        }

        const newApplication = {
            id: uuidv4(),
            userId: request.user.id,
            jobId,
            jobTitle,
            company,
            location: location || '',
            jobUrl: jobUrl || '',
            status: 'applied',
            appliedAt: new Date().toISOString(),
            timeline: [
                {
                    status: 'applied',
                    timestamp: new Date().toISOString(),
                    note: 'Application submitted'
                }
            ]
        };

        applications.push(newApplication);
        saveApplications(applications);

        return { success: true, application: newApplication };
    });

    // Update application status
    fastify.patch('/:id', {
        onRequest: [fastify.authenticate]
    }, async (request, reply) => {
        const { id } = request.params;
        const { status, note } = request.body;

        const validStatuses = ['applied', 'interview', 'offer', 'rejected'];
        if (!validStatuses.includes(status)) {
            return reply.status(400).send({
                error: 'Invalid status. Must be one of: applied, interview, offer, rejected'
            });
        }

        const applications = getApplications();
        const appIndex = applications.findIndex(
            app => app.id === id && app.userId === request.user.id
        );

        if (appIndex === -1) {
            return reply.status(404).send({ error: 'Application not found' });
        }

        applications[appIndex].status = status;
        applications[appIndex].timeline.push({
            status,
            timestamp: new Date().toISOString(),
            note: note || `Status updated to ${status}`
        });

        saveApplications(applications);

        return { success: true, application: applications[appIndex] };
    });

    // Delete application
    fastify.delete('/:id', {
        onRequest: [fastify.authenticate]
    }, async (request, reply) => {
        const { id } = request.params;

        let applications = getApplications();
        const appIndex = applications.findIndex(
            app => app.id === id && app.userId === request.user.id
        );

        if (appIndex === -1) {
            return reply.status(404).send({ error: 'Application not found' });
        }

        applications = applications.filter(app => app.id !== id);
        saveApplications(applications);

        return { success: true, message: 'Application deleted' };
    });

    // Get application stats
    fastify.get('/stats', {
        onRequest: [fastify.authenticate]
    }, async (request) => {
        const applications = getApplications();
        const userApps = applications.filter(app => app.userId === request.user.id);

        const stats = {
            total: userApps.length,
            applied: userApps.filter(a => a.status === 'applied').length,
            interview: userApps.filter(a => a.status === 'interview').length,
            offer: userApps.filter(a => a.status === 'offer').length,
            rejected: userApps.filter(a => a.status === 'rejected').length
        };

        return { stats };
    });
}

export default applicationsRoutes;
