import { Request, Response, NextFunction } from "express";
import { nanoid } from "nanoid";
import bcrypt from "bcrypt";
import { MESSEGES } from "../../constants";
import {
  createUser,
  encryptPassword,
  ExistUser,
  findUser,
  findUserByResetToken,
  updateEmailVerificationStatus,
  updatePassword,
  updateResetToken,
} from "../../services/user/userServices";
import {
  changePasswordSchema,
  forgotPasswordSchema,
  signUpSchema,
  signInSchema,
} from "../../services/user/userValidation";
import {  sendVerificationEmail } from "../../utils/email";
import { AppError, handleError } from "../../utils/erroHandler";
import { createStripeCustomer } from "../../utils/stripe";
import { generateRefreshToken, generateToken } from "../../utils/token";
import { config } from "../../config";

class UserController {
  private async validate(schema: any, data: any) {
    const { error } = schema.validate(data);
    if (error) {
      throw new AppError(error.details[0].message, 400);
    }
  }

  public signUp = async (req: Request, res: Response, next: NextFunction): Promise<Response> => {
    try {
      this.validate(signUpSchema, req.body);

      const { firstName, lastName, email, password } = req.body;
      const existingUser = await findUser(email);

      if (existingUser) {
        throw new AppError(MESSEGES.USER_ALREADY_EXISTS, 400);
      }

      const SALT_ROUNDS = 10;
      const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS); // service

      const [stripeResponse, token, refreshToken] = await Promise.all([
        createStripeCustomer(email),
        generateToken({ email }),
        generateRefreshToken({ email })
      ]);

      const resetToken = nanoid(100);
      const token_expiry = new Date(Date.now() + config.emailVerifyExpiry);

      await createUser({
        firstName,
        lastName,
        email,
        password: hashedPassword,
        resetToken,
        token_expiry,
        stripe_customer_id: stripeResponse,
      });

      await sendVerificationEmail(email, resetToken, "accountVerification", next);

      return res.status(201).send({ isSuccess: true, message: MESSEGES.VERIFICATION_EMAIL_SENT, data: { token, refreshToken } });
    } catch (error) {
      const { statusCode, message } = handleError(error);
      return res.status(statusCode).json({ isSuccess: false, message });
    }
  };

  public verifyEmail = async (req: Request, res: Response, next: NextFunction): Promise<Response> => {
    try {
      const { token } = req.params;

      if (!token) {
        throw new AppError(MESSEGES.INVALID_TOKEN, 400);
      }

      const user = await findUserByResetToken(token);

      if (!user) {
        throw new AppError(MESSEGES.INVALID_OR_EXPIRED_TOKEN, 400);
      }

      if (user?.token_expiry < new Date()) {
        throw new AppError(MESSEGES.INVITATION_EXPIRED, 400);
      }

      await updateEmailVerificationStatus(user.email);

      return res.status(201).send({ isSuccess: true, message: MESSEGES.EMAIL_VERIFIED });
    } catch (error) {
      const { statusCode, message } = handleError(error);
      return res.status(statusCode).json({ isSuccess: false, message });
    }
  };

  public signIn = async (req: Request, res: Response, next: NextFunction): Promise<Response> => {
    try {
      const { email, password } = req.body;

      this.validate(signInSchema, req.body);

      const user = await ExistUser('users', email);
      if (!user) {
        throw new AppError(MESSEGES.INVALID_EMAIL_OR_PASSWORD, 401);
      }

      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        throw new AppError(MESSEGES.INVALID_EMAIL_OR_PASSWORD, 401);
      }

      if (!user.is_email_verified) {
        throw new AppError(MESSEGES.EMAIL_NOT_VERIFIED, 403);
      }

      const [token, refreshToken] = await Promise.all([
        generateToken({ email, userId: user._id, account_type: user.account_type }),
        generateRefreshToken({ email, userId: user._id, account_type: user.account_type })
      ]);

      delete user.password
      delete user.resetToken
      delete user.token_expiry
      delete user.is_email_verified
      delete user.stripe_customer_id
      delete user.account_type
      delete user.recovery_token
      delete user.createdat
      delete user.updatedat


      return res.status(200).send({
        isSuccess: true,
        message: MESSEGES.SIGNIN_SUCCESSFUL,
        data: { token, refreshToken ,user},
      });
    } catch (error) {
      const { statusCode, message } = handleError(error);
      return res.status(statusCode).json({ isSuccess: false, message });
    }
  };

  public forgotPassword = async (req: Request, res: Response, next: NextFunction): Promise<Response> => {
    try {
      const { email } = req.body;

      this.validate(forgotPasswordSchema, { email });

      const user = await ExistUser('users', email);
      if (!user) {
        throw new AppError(MESSEGES.USER_NOT_FOUND, 404);
      }

      const resetToken = nanoid(100);
      const token_expiry = new Date(Date.now() + 10 * 60 * 1000); // expire in 10 minutes

      await updateResetToken(email, resetToken, token_expiry);

      await sendVerificationEmail(email, resetToken, "accountForgotPassword", next);

      return res.status(200).send({ isSuccess: true, message: MESSEGES.PASSWORD_RESET_EMAIL_SENT });
    } catch (error) {
      const { statusCode, message } = handleError(error);
      return res.status(statusCode).json({ isSuccess: false, message });
    }
  };

  public resetPassword = async (req: Request, res: Response, next: NextFunction): Promise<Response> => {
    try {
      const { token } = req.params;
      const { newPassword } = req.body;

      this.validate(changePasswordSchema, req.body);

      const user = await findUserByResetToken(token);
      if (!user) {
        throw new AppError(MESSEGES.INVALID_OR_EXPIRED_TOKEN, 400);
      }

      const hashedPassword = await bcrypt.hash(newPassword, 10);
      await updatePassword(user.email, hashedPassword);

      return res.status(200).send({ isSuccess: true, message: MESSEGES.PASSWORD_CHANGED_SUCCESSFULLY });
    } catch (error) {
      const { statusCode, message } = handleError(error);
      return res.status(statusCode).json({ isSuccess: false, message });
    }
  };
}

export default UserController;
