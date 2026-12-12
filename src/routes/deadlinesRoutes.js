import express from 'express';

import {
    createDeadline,
    remindDeadline
} from '../controllers/deadlinesController.js';

const router = express.Router();

router.post('/', createDeadline);
router.post('/:id/remind', remindDeadline);

export default router;