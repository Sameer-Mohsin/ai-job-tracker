import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const mockJobsFile = path.join(__dirname, '../../../data/jobs.json');

/**
 * Fetch jobs from Adzuna API or mock data
 */
export async function getJobs() {
    const hasAdzunaKey = process.env.ADZUNA_APP_ID && process.env.ADZUNA_APP_KEY;

    if (hasAdzunaKey) {
        return fetchFromAdzuna();
    }

    return getMockJobs();
}

/**
 * Search jobs with filters
 */
export async function searchJobs(filters = {}) {
    let jobs = await getJobs();

    // Apply filters
    if (filters.title) {
        const titleLower = filters.title.toLowerCase();
        jobs = jobs.filter(job =>
            job.title.toLowerCase().includes(titleLower) ||
            job.description.toLowerCase().includes(titleLower)
        );
    }

    if (filters.skills && filters.skills.length > 0) {
        jobs = jobs.filter(job => {
            const jobText = `${job.title} ${job.description} ${job.skills?.join(' ')}`.toLowerCase();
            return filters.skills.some(skill => jobText.includes(skill.toLowerCase()));
        });
    }

    if (filters.jobType) {
        jobs = jobs.filter(job => job.jobType === filters.jobType);
    }

    if (filters.workMode) {
        jobs = jobs.filter(job => job.workMode === filters.workMode);
    }

    if (filters.location) {
        const locLower = filters.location.toLowerCase();
        jobs = jobs.filter(job => job.location.toLowerCase().includes(locLower));
    }

    if (filters.datePosted) {
        const now = new Date();
        let cutoff;

        switch (filters.datePosted) {
            case '24h':
                cutoff = new Date(now - 24 * 60 * 60 * 1000);
                break;
            case 'week':
                cutoff = new Date(now - 7 * 24 * 60 * 60 * 1000);
                break;
            case 'month':
                cutoff = new Date(now - 30 * 24 * 60 * 60 * 1000);
                break;
            default:
                cutoff = null;
        }

        if (cutoff) {
            jobs = jobs.filter(job => new Date(job.postedAt) >= cutoff);
        }
    }

    return jobs;
}

/**
 * Fetch from Adzuna API
 */
async function fetchFromAdzuna() {
    const appId = process.env.ADZUNA_APP_ID;
    const appKey = process.env.ADZUNA_APP_KEY;

    try {
        const url = `https://api.adzuna.com/v1/api/jobs/us/search/1?app_id=${appId}&app_key=${appKey}&results_per_page=50&what=developer&content-type=application/json`;

        const response = await fetch(url);
        const data = await response.json();

        if (!data.results) {
            console.error('Adzuna API error:', data);
            return getMockJobs();
        }

        return data.results.map(job => ({
            id: String(job.id),
            title: job.title,
            company: job.company?.display_name || 'Unknown Company',
            location: job.location?.display_name || 'Remote',
            description: job.description,
            salary: job.salary_min ? `$${job.salary_min.toLocaleString()} - $${job.salary_max?.toLocaleString() || 'N/A'}` : 'Not specified',
            jobType: 'full-time',
            workMode: job.location?.display_name?.toLowerCase().includes('remote') ? 'remote' : 'on-site',
            url: job.redirect_url,
            postedAt: job.created,
            skills: extractSkillsFromText(job.description)
        }));
    } catch (error) {
        console.error('Adzuna fetch error:', error);
        return getMockJobs();
    }
}

/**
 * Get mock jobs from JSON file
 */
function getMockJobs() {
    if (!fs.existsSync(mockJobsFile)) {
        return generateMockJobs();
    }

    try {
        const data = JSON.parse(fs.readFileSync(mockJobsFile, 'utf-8'));
        return data.jobs || [];
    } catch {
        return generateMockJobs();
    }
}

/**
 * Extract skills from job description text
 */
function extractSkillsFromText(text) {
    if (!text) return [];

    const commonSkills = [
        'JavaScript', 'TypeScript', 'Python', 'Java', 'React', 'Angular', 'Vue',
        'Node.js', 'Express', 'Django', 'Flask', 'Spring', 'AWS', 'Azure', 'GCP',
        'Docker', 'Kubernetes', 'SQL', 'PostgreSQL', 'MongoDB', 'Redis',
        'HTML', 'CSS', 'Git', 'REST', 'GraphQL', 'Agile', 'Scrum'
    ];

    const textLower = text.toLowerCase();
    return commonSkills.filter(skill => textLower.includes(skill.toLowerCase()));
}

/**
 * Generate mock jobs for development
 */
function generateMockJobs() {
    const companies = [
        'TechFlow Inc', 'DataStream Labs', 'CloudNine Systems', 'InnovateTech',
        'PixelPerfect Studios', 'CodeCraft Solutions', 'NextGen Software', 'DevOps Pro',
        'AI Dynamics', 'WebScale Technologies', 'MobileFirst Corp', 'SecureStack'
    ];

    const titles = [
        'Senior Frontend Developer', 'Backend Engineer', 'Full Stack Developer',
        'React Developer', 'Node.js Engineer', 'Python Developer', 'DevOps Engineer',
        'Software Engineer', 'Junior Developer', 'Senior Software Engineer',
        'Frontend Engineer', 'Backend Developer', 'Cloud Engineer', 'Data Engineer'
    ];

    const locations = [
        'San Francisco, CA', 'New York, NY', 'Austin, TX', 'Seattle, WA',
        'Remote', 'Bangalore, India', 'London, UK', 'Berlin, Germany',
        'Toronto, Canada', 'Chicago, IL', 'Denver, CO', 'Boston, MA'
    ];

    const skillSets = [
        ['React', 'TypeScript', 'Node.js', 'PostgreSQL'],
        ['Python', 'Django', 'AWS', 'Docker'],
        ['Vue', 'JavaScript', 'MongoDB', 'Express'],
        ['Java', 'Spring', 'Kubernetes', 'MySQL'],
        ['React', 'Python', 'Flask', 'Redis'],
        ['Angular', 'TypeScript', 'Azure', 'SQL'],
        ['Node.js', 'GraphQL', 'AWS', 'MongoDB'],
        ['React', 'Next.js', 'Tailwind', 'Prisma']
    ];

    const descriptions = [
        `We're looking for a passionate developer to join our growing team. You'll work on cutting-edge projects and collaborate with talented engineers. Requirements: Strong programming skills, excellent problem-solving abilities, and a passion for clean code.`,
        `Join our innovative team building the next generation of web applications. You'll be responsible for designing and implementing scalable solutions. We value creativity, teamwork, and continuous learning.`,
        `Exciting opportunity to work on high-impact projects in a fast-paced environment. You'll architect solutions, mentor junior developers, and contribute to our engineering culture.`,
        `We're seeking a talented engineer to help us scale our platform. You'll work closely with product and design teams to deliver exceptional user experiences.`
    ];

    const jobs = [];

    for (let i = 0; i < 50; i++) {
        const skillSet = skillSets[i % skillSets.length];
        const isRemote = Math.random() > 0.6;
        const postedDaysAgo = Math.floor(Math.random() * 30);

        jobs.push({
            id: `job-${i + 1}`,
            title: titles[i % titles.length],
            company: companies[i % companies.length],
            location: isRemote ? 'Remote' : locations[i % locations.length],
            description: `${descriptions[i % descriptions.length]} Key skills: ${skillSet.join(', ')}. This role requires ${Math.floor(Math.random() * 5) + 1}+ years of experience.`,
            salary: `$${80 + Math.floor(Math.random() * 80)}k - $${120 + Math.floor(Math.random() * 80)}k`,
            jobType: Math.random() > 0.85 ? 'internship' : (Math.random() > 0.9 ? 'contract' : 'full-time'),
            workMode: isRemote ? 'remote' : (Math.random() > 0.5 ? 'hybrid' : 'on-site'),
            url: `https://example.com/jobs/${i + 1}`,
            postedAt: new Date(Date.now() - postedDaysAgo * 24 * 60 * 60 * 1000).toISOString(),
            skills: skillSet
        });
    }

    // Save mock jobs
    const dataDir = path.dirname(mockJobsFile);
    if (!fs.existsSync(dataDir)) {
        fs.mkdirSync(dataDir, { recursive: true });
    }
    fs.writeFileSync(mockJobsFile, JSON.stringify({ jobs }, null, 2));

    return jobs;
}
