import db from '../database/db.js';
import { generateStudyPlan } from '../services/claudeService.js';

// Generate and save a study plan
export const createStudyPlan = async (req, res) => {
    try {
        const {
            user_id,
            study_hours_per_day = 3,
            additional_notes = ''
        } = req.body ?? {};

        const userId = Number(user_id);
        const studyHours = Number(study_hours_per_day);

        // Validate user ID
        if (!Number.isSafeInteger(userId) || userId <= 0) {
            return res.status(400).json({
                success: false,
                message: 'A valid user ID is required.'
            });
        }

        // Validate study hours
        if (
            !Number.isFinite(studyHours) ||
            studyHours < 1 ||
            studyHours > 12
        ) {
            return res.status(400).json({
                success: false,
                message: 'Study hours must be between 1 and 12 per day.'
            });
        }

        // Validate additional notes
        if (
            typeof additional_notes !== 'string' ||
            additional_notes.length > 1000
        ) {
            return res.status(400).json({
                success: false,
                message: 'Additional notes must be text under 1000 characters.'
            });
        }

        // Check whether the user exists
        const user = db.prepare(
            'SELECT id FROM users WHERE id = ?'
        ).get(userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found.'
            });
        }

        // Retrieve the user's courses
        const courses = db.prepare(`
            SELECT id, name, course_code
            FROM courses
            WHERE user_id = ?
            ORDER BY name ASC
        `).all(userId);

        if (courses.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Please add at least one course before generating a study plan.'
            });
        }

        // Retrieve the user's deadlines
        const deadlines = db.prepare(`
            SELECT
                d.id,
                d.title,
                d.description,
                d.due_date,
                d.course_id,
                c.name AS course_name
            FROM deadlines d
            LEFT JOIN courses c ON d.course_id = c.id
            WHERE d.user_id = ?
            ORDER BY d.due_date ASC
        `).all(userId);

        console.log(`Preparing study plan for user ${userId}...`);
        console.log(`Courses found: ${courses.length}`);
        console.log(`Deadlines found: ${deadlines.length}`);

        // Ask Claude to generate the study plan
        let plan;

        try {
            plan = await generateStudyPlan({
                courses,
                deadlines,
                studyHoursPerDay: studyHours,
                additionalNotes: additional_notes.trim()
            });
        } catch (error) {
            console.error('Claude API error:', error.message);

            return res.status(502).json({
                success: false,
                message: 'Unable to generate a study plan using the AI service. Please try again.'
            });
        }

        // Save the generated plan in SQLite
        const result = db.prepare(`
            INSERT INTO study_plans (user_id, plan_content)
            VALUES (?, ?)
        `).run(userId, plan);

        const savedPlan = db.prepare(`
            SELECT id, user_id, plan_content, generated_at
            FROM study_plans
            WHERE id = ?
        `).get(result.lastInsertRowid);

        console.log(`Study plan saved for user ${userId}.`);

        return res.status(201).json({
            success: true,
            message: 'Study plan generated and saved successfully.',
            plan: savedPlan
        });

    } catch (error) {
        console.error('Error creating study plan:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Failed to create study plan.'
        });
    }
};


// Retrieve saved study plans
export const getStudyPlans = (req, res) => {
    try {
        const rawUserId = req.query.user_id;
        const userId = Number(rawUserId);

        if (
            typeof rawUserId !== 'string' ||
            !rawUserId.trim() ||
            !Number.isSafeInteger(userId) ||
            userId <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: 'A valid user_id is required.'
            });
        }

        const plans = db.prepare(`
            SELECT id, user_id, plan_content, generated_at
            FROM study_plans
            WHERE user_id = ?
            ORDER BY generated_at DESC
        `).all(userId);

        console.log(`Retrieved ${plans.length} study plans for user ${userId}.`);

        return res.status(200).json({
            success: true,
            count: plans.length,
            plans
        });

    } catch (error) {
        console.error('Error retrieving study plans:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Failed to retrieve study plans.'
        });
    }
};