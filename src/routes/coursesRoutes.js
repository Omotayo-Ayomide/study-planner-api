
import express from 'express';
import {
    createCourse,
    getCourses
} from '../controllers/coursesController.js';

const router = express.Router();

// Create a course
router.post('/', createCourse);

// Retrieve courses
router.get('/', getCourses);

export default router;
