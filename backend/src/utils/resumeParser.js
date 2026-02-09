import pdf from 'pdf-parse/lib/pdf-parse.js';

/**
 * Parse resume text from PDF or TXT file
 * @param {Buffer} buffer - File buffer
 * @param {string} mimeType - File MIME type
 * @returns {Promise<string>} Extracted text
 */
export async function parseResume(buffer, mimeType) {
    if (mimeType === 'text/plain') {
        return buffer.toString('utf-8');
    }

    if (mimeType === 'application/pdf') {
        try {
            const data = await pdf(buffer);
            return data.text;
        } catch (error) {
            console.error('PDF parsing error:', error);
            throw new Error('Failed to parse PDF');
        }
    }

    throw new Error('Unsupported file type');
}

/**
 * Extract skills from resume text
 * @param {string} text - Resume text
 * @returns {string[]} List of skills found
 */
export function extractSkills(text) {
    const commonSkills = [
        'javascript', 'typescript', 'python', 'java', 'c++', 'c#', 'ruby', 'go', 'rust', 'php',
        'react', 'angular', 'vue', 'svelte', 'next.js', 'nuxt', 'node.js', 'express', 'fastify',
        'django', 'flask', 'spring', 'rails', 'laravel',
        'html', 'css', 'sass', 'tailwind', 'bootstrap',
        'sql', 'postgresql', 'mysql', 'mongodb', 'redis', 'elasticsearch',
        'aws', 'azure', 'gcp', 'docker', 'kubernetes', 'terraform',
        'git', 'linux', 'bash', 'rest', 'graphql', 'websocket',
        'machine learning', 'deep learning', 'tensorflow', 'pytorch', 'nlp',
        'agile', 'scrum', 'jira', 'ci/cd', 'devops'
    ];

    const textLower = text.toLowerCase();
    return commonSkills.filter(skill => textLower.includes(skill));
}

/**
 * Extract experience level indicators from resume
 * @param {string} text - Resume text
 * @returns {object} Experience indicators
 */
export function extractExperience(text) {
    const textLower = text.toLowerCase();

    // Look for years of experience
    const yearPatterns = [
        /(\d+)\+?\s*years?\s*(of)?\s*experience/gi,
        /experience.*?(\d+)\+?\s*years?/gi
    ];

    let maxYears = 0;
    for (const pattern of yearPatterns) {
        const matches = [...text.matchAll(pattern)];
        for (const match of matches) {
            const years = parseInt(match[1]);
            if (years > maxYears && years < 50) {
                maxYears = years;
            }
        }
    }

    // Determine level
    let level = 'entry';
    if (maxYears >= 5) level = 'senior';
    else if (maxYears >= 2) level = 'mid';

    // Check for leadership indicators
    const leadershipKeywords = ['lead', 'manager', 'director', 'head of', 'principal', 'architect'];
    const hasLeadership = leadershipKeywords.some(kw => textLower.includes(kw));

    return {
        years: maxYears,
        level,
        hasLeadership
    };
}
