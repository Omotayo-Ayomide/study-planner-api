
import express from 'express';
import { createUser } from '../controllers/usersController.js';

const router = express.Router();

// Register a new user
router.post('/', createUser);

export default router;
