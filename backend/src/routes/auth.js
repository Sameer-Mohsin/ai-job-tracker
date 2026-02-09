import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const usersFile = path.join(__dirname, '../../../data/users.json');

// Ensure data directory exists
const dataDir = path.dirname(usersFile);
if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
}

// Initialize users file with test user
if (!fs.existsSync(usersFile)) {
    fs.writeFileSync(usersFile, JSON.stringify({
        users: [
            {
                id: '1',
                email: 'test@gmail.com',
                password: 'test@123',
                name: 'Test User',
                createdAt: new Date().toISOString()
            }
        ]
    }, null, 2));
}

function getUsers() {
    return JSON.parse(fs.readFileSync(usersFile, 'utf-8')).users;
}

function saveUsers(users) {
    fs.writeFileSync(usersFile, JSON.stringify({ users }, null, 2));
}

async function authRoutes(fastify, options) {
    // Login
    fastify.post('/login', async (request, reply) => {
        const { email, password } = request.body;

        if (!email || !password) {
            return reply.status(400).send({ error: 'Email and password required' });
        }

        const users = getUsers();
        const user = users.find(u => u.email === email && u.password === password);

        if (!user) {
            return reply.status(401).send({ error: 'Invalid credentials' });
        }

        const token = fastify.jwt.sign({
            id: user.id,
            email: user.email,
            name: user.name
        });

        return {
            token,
            user: {
                id: user.id,
                email: user.email,
                name: user.name
            }
        };
    });

    // Register
    fastify.post('/register', async (request, reply) => {
        const { email, password, name } = request.body;

        if (!email || !password || !name) {
            return reply.status(400).send({ error: 'Email, password, and name required' });
        }

        const users = getUsers();

        if (users.find(u => u.email === email)) {
            return reply.status(400).send({ error: 'Email already exists' });
        }

        const newUser = {
            id: String(users.length + 1),
            email,
            password,
            name,
            createdAt: new Date().toISOString()
        };

        users.push(newUser);
        saveUsers(users);

        const token = fastify.jwt.sign({
            id: newUser.id,
            email: newUser.email,
            name: newUser.name
        });

        return {
            token,
            user: {
                id: newUser.id,
                email: newUser.email,
                name: newUser.name
            }
        };
    });

    // Get current user
    fastify.get('/me', {
        onRequest: [fastify.authenticate]
    }, async (request) => {
        return { user: request.user };
    });
}

export default authRoutes;
