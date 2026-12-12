
import db from '../database/db.js';

// Create a new user
export const createUser = (req, res) => {
    try {
        const { name, email } = req.body;

        // Validate required fields
        if (!name || !email) {
            return res.status(400).json({
                success: false,
                message: 'Name and email are required.'
            });
        }

        // Check if email already exists
        const existingUser = db.prepare(
            'SELECT id FROM users WHERE email = ?'
        ).get(email.trim().toLowerCase());

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: 'A user with this email already exists.'
            });
        }

        // Insert new user
        const result = db.prepare(`
            INSERT INTO users (name, email)
            VALUES (?, ?)
        `).run(name.trim(), email.trim().toLowerCase());

        console.log(`New user created: ${email}`);

        return res.status(201).json({
            success: true,
            message: 'User created successfully.',
            user: {
                id: result.lastInsertRowid,
                name: name.trim(),
                email: email.trim().toLowerCase()
            }
        });

    } catch (error) {
        console.error('Error creating user:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Failed to create user.'
        });
    }
};
