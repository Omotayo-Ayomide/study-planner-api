import express from 'express';

import {
    createStudyPlan,
    getStudyPlans
} from '../controllers/planController.js';

const router = express.Router();

router.post('/', createStudyPlan);
router.get('/', getStudyPlans);

export default router;