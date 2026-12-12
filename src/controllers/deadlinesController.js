
import db from '../database/db.js';
import { sendDeadlineReminder } from '../services/emailService.js';

// Create a new deadline
export const createDeadline = (req, res) => {
    try {
        const {
            user_id,
            course_id,
            title,
            description,
            due_date
        } = req.body ?? {};

        const userId = Number(user_id);

        if (!Number.isSafeInteger(userId) || userId <= 0) {
            return res.status(400).json({
                success: false,
                message: 'A valid user ID is required.'
            });
        }

        if (typeof title !== 'string' || !title.trim()) {
            return res.status(400).json({
                success: false,
                message: 'Deadline title is required.'
            });
        }

        if (
            typeof due_date !== 'string' ||
            !due_date.trim() ||
            Number.isNaN(Date.parse(due_date))
        ) {
            return res.status(400).json({
                success: false,
                message: 'A valid due date is required.'
            });
        }

        const user = db.prepare(
            'SELECT id FROM users WHERE id = ?'
        ).get(userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found.'
            });
        }

        let courseId = null;

        if (course_id !== undefined && course_id !== null && course_id !== '') {
            courseId = Number(course_id);

            if (!Number.isSafeInteger(courseId) || courseId <= 0) {
                return res.status(400).json({
                    success: false,
                    message: 'A valid course ID is required.'
                });
            }

            const course = db.prepare(`
                SELECT id FROM courses
                WHERE id = ? AND user_id = ?
            `).get(courseId, userId);

            if (!course) {
                return res.status(404).json({
                    success: false,
                    message: 'Course not found for this user.'
                });
            }
        }

        const cleanTitle = title.trim();
        const cleanDescription =
            typeof description === 'string' ? description.trim() : null;

        const result = db.prepare(`
            INSERT INTO deadlines (
                user_id,
                course_id,
                title,
                description,
                due_date
            )
            VALUES (?, ?, ?, ?, ?)
        `).run(
            userId,
            courseId,
            cleanTitle,
            cleanDescription,
            due_date.trim()
        );

        console.log(`Deadline created: ${cleanTitle}`);

        return res.status(201).json({
            success: true,
            message: 'Deadline created successfully.',
            deadline: {
                id: result.lastInsertRowid,
                user_id: userId,
                course_id: courseId,
                title: cleanTitle,
                description: cleanDescription,
                due_date: due_date.trim()
            }
        });

    } catch (error) {
        console.error('Error creating deadline:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Failed to create deadline.'
        });
    }
};


// Send an email reminder for a deadline
export const remindDeadline = async (req, res) => {
    try {
        const deadlineId = Number(req.params.id);

        if (!Number.isSafeInteger(deadlineId) || deadlineId <= 0) {
            return res.status(400).json({
                success: false,
                message: 'A valid deadline ID is required.'
            });
        }

        const result = db.prepare(`
            SELECT
                d.id,
                d.title,
                d.description,
                d.due_date,
                u.name AS user_name,
                u.email AS user_email
            FROM deadlines d
            JOIN users u ON d.user_id = u.id
            WHERE d.id = ?
        `).get(deadlineId);

        if (!result) {
            return res.status(404).json({
                success: false,
                message: 'Deadline not found.'
            });
        }

        const user = {
            name: result.user_name,
            email: result.user_email
        };

        const deadline = {
            title: result.title,
            description: result.description,
            due_date: result.due_date
        };

        await sendDeadlineReminder(user, deadline);

        return res.status(200).json({
            success: true,
            message: 'Deadline reminder email sent successfully.'
        });

    } catch (error) {
        console.error('Error sending deadline reminder:', error.message);

        return res.status(502).json({
            success: false,
            message: 'Unable to send deadline reminder.'
        });
    }
};
