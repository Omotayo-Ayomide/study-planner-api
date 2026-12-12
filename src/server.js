import planRoutes from './routes/planRoutes.js';
import deadlinesRoutes from './routes/deadlinesRoutes.js';
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

import db from './database/db.js';
import coursesRoutes from './routes/coursesRoutes.js';
import usersRoutes from './routes/usersRoutes.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// API Routes
app.use('/users', usersRoutes);
app.use('/courses', coursesRoutes);
app.use('/deadlines', deadlinesRoutes);
app.use('/plan', planRoutes);

// Welcome endpoint
app.get('/', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'Welcome to Study Planner API!',
        status: 'Server is running'
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`Study Planner API running on port ${PORT}`);
});

export default app;
