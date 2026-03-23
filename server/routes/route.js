import { signup, login, logout, getMe } from "../controller/controller.js"
import express from 'express'
import authMiddleware from "../middleware/middleware.js";

const router = express.Router();
router.post('/signup', signup);
router.post('/login', login);
router.post('/logout', logout);

// Protected routes using our PASETO middleware
router.get('/me', authMiddleware, getMe);

export default router;