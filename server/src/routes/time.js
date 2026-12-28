import express from 'express';
import { getISTParts } from '../utils/time.js';

const router = express.Router();

router.get('/', (req, res) => {
  return res.json(getISTParts());
});

export default router;
