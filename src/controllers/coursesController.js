
import db from '../database/db.js';

// Add a new course
export const createCourse = (req, res) => {
    try {
        const { user_id, name, course_code } = req.body ?? {};

        // Validate user ID
        const userId = Number(user_id);

        if (
            !Number.isSafeInteger(userId) ||
            userId <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: 'A valid user ID is required.'
            });
        }

        // Validate course name
        if (
            typeof name !== 'string' ||
            !name.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: 'Course name is required and must be a valid string.'
            });
        }

        // Validate optional course code
        if (
            course_code !== undefined &&
            course_code !== null &&
            typeof course_code !== 'string'
        ) {
            return res.status(400).json({
                success: false,
                message: 'Course code must be a valid string.'
            });
        }

        const courseName = name.trim();
        const courseCode = course_code?.trim() || null;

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

        // Insert course into database
        const result = db.prepare(`
            INSERT INTO courses (user_id, name, course_code)
            VALUES (?, ?, ?)
        `).run(userId, courseName, courseCode);

        console.log(`Course created: ${courseName}`);

        return res.status(201).json({
            success: true,
            message: 'Course created successfully.',
            course: {
                id: result.lastInsertRowid,
                user_id: userId,
                name: courseName,
                course_code: courseCode
            }
        });

    } catch (error) {
        console.error('Error creating course:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Failed to create course.'
        });
    }
};


// Get all courses belonging to a user
export const getCourses = (req, res) => {
    try {
        const rawUserId = req.query.user_id;
        const userId = Number(rawUserId);

        // Validate user ID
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

        // Retrieve courses from database
        const courses = db.prepare(`
            SELECT * FROM courses
            WHERE user_id = ?
            ORDER BY created_at DESC
        `).all(userId);

        console.log(`Retrieved ${courses.length} courses for user ${userId}`);

        return res.status(200).json({
            success: true,
            count: courses.length,
            courses
        });

    } catch (error) {
        console.error('Error retrieving courses:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Failed to retrieve courses.'
        });
    }
};
