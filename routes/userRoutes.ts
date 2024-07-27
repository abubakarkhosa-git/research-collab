
import express from 'express';
import UserController from "../controllers/user/userController.ts";
import isAuthorized from '../middleware/auth.ts';

const router = express.Router();
const userController = new UserController();

router.post('/signup', userController.signUp);
router.get('/verify-email/:token', userController.verifyEmail);
router.post('/resend-verify-email', userController.resendEmailVerify)
router.post('/change-password', isAuthorized,userController.changePassword)
router.patch("/updateSubscriptionPlan", isAuthorized,(req, res,next) =>
    userController.updateUserSubscriptionPlan(req, res,next)
  );
  


router.post ("/google",userController.socialLogin)
// router.post('/google', userController.socialLogin);
router.post('/signin', userController.signIn);
router.post('/forgot-password', userController.forgotPassword);
router.post('/reset-password/:token', userController.resetPassword);

export default router;