
import express from 'express';
import UserController from "../controllers/user/userController.ts";

const router = express.Router();
const userController = new UserController();

router.post('/signup', userController.signUp);
router.get('/verify-email/:token', userController.verifyEmail);
router.post('/signin', userController.signIn);
router.post('/forgot-password', userController.forgotPassword);
router.post('/reset-password/:token', userController.resetPassword);

export default router;