import { Request, Response, NextFunction } from "express";
import { nanoid } from "nanoid";
import bcrypt from "bcrypt";
import { MESSEGES } from "../../constants";
import {
  createUser,
  encryptPassword,
  ExistUser,
  findUser,
  findUserByEmail,
  findUserByResetToken,
  getUserById,
  updateEmailVerificationStatus,
  updatePassword,
  updateResetToken,
  updateUserPassword,
  verifyGoogleIdToken,
//  verifyGoogleIdToken,
  // verifyGoogleIdToken,
} from "../../services/user/userServices";
import {
  resetPasswordSchema,
  forgotPasswordSchema,
  signUpSchema,
  signInSchema,
  ResendEmailSchema,
  changePasswordSchema,
} from "../../services/user/userValidation";
import {  sendVerificationEmail } from "../../utils/email";
import { AppError, handleError } from "../../utils/erroHandler";
import { createStripeCustomer } from "../../utils/stripe";
import { generateRefreshToken, generateToken } from "../../utils/token";
import { config } from "../../config";
import { log } from "console";
import { supabase } from "../../config/db";
import { getUserInfo } from "../../services/user/userSocialLogin";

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

      const {  email, password,confirmPassword } = req.body;
      const existingUser = await findUser(email);

      
      
      if (existingUser) {
        throw new AppError(MESSEGES.USER_ALREADY_EXISTS, 400);
      }
      const hashedPassword = await encryptPassword(password);

  
      const stripeResponse = await createStripeCustomer(email);
      const token = await generateToken( {email});

      // pending issue
      // const refreshToken = await generateRefreshToken(email);


      const resetToken = nanoid(100);
      const token_expiry = new Date(Date.now() + config.emailVerifyExpiry);

      await createUser({
        email,
        password: hashedPassword,
        resetToken,
        token_expiry,
        stripe_customer_id: stripeResponse,
      });

      await sendVerificationEmail(email, resetToken, "accountVerification", next);

      return res.status(201).send({ isSuccess: true, message: MESSEGES.VERIFICATION_EMAIL_SENT, data: { token, refreshToken:token } });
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
        generateToken(user),
        generateRefreshToken(user)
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

      this.validate(resetPasswordSchema, req.body);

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
  public resendEmailVerify = async (req: Request, res: Response, next: NextFunction) => {
    try {

      this.validate(ResendEmailSchema, req.body);

      const { email } = req.body;
  
      const existingUser = await findUser(email);
    
      if (!existingUser) {
        throw new AppError(MESSEGES.USER_ALREADY_EXISTS, 400);
       
      }

      const resetToken = nanoid(100);
      const token_expiry = new Date(Date.now() + 10 * 60 * 1000); 

      await updateResetToken(email, resetToken, token_expiry)

      await sendVerificationEmail(email, resetToken, "accountVerification",next);   
  
      return res.status(201).send({ isSuccess: true, message: MESSEGES.EMAIL_SENT, data: { email } });
    } catch (error) {
      const { statusCode, message } = handleError(error);
      return next(new AppError(message, statusCode));
    }
  };

  public async changePassword(req: any, res: Response, next: NextFunction) {
    try {
     
      // this.validate(changePasswordSchema, req.body);
      

      const { newPassword, password } = req.body;
      const userId=req.userId;
      const user = await getUserById(userId);
     
      if (!user) {
        throw new AppError(MESSEGES.USER_DOES_NOT_EXIST, 400);
      }
      const match = await bcrypt.compare(password, user.password);
      if (!match) {
        throw new AppError(MESSEGES.PASSWORD_INVALID, 400);
      }

      const hashedPassword = await bcrypt.hash(newPassword, 10);
      await updateUserPassword(user.id, hashedPassword);

      return res.status(201).send({ isSuccess: true, message: MESSEGES.PASSWORD_RESET_SUCCESS });
    } catch (error) {
      const { statusCode, message } = handleError(error);
      return next(new AppError(message, statusCode));
    }
  }


  // public socialLogin = async (req: Request, res: Response, next: NextFunction): Promise<Response> => {

  //   const {  provider, token, } = req.body;
    
  //   let userObj :any= null;
  //   try {
  //     if (provider === 'google') {
  //       userObj = await verifyGoogleIdToken(token);
  //     }  else {
  //       throw new AppError('Invalid Social Provider', 400);
  //     }

  //     // return res.send(userObj)
      
  //     if (!userObj || !userObj.uid) {
  //       throw new AppError('Invalid Oauth.', 400);
  //     }

  //     const { data: existingUser, error: userError } = userObj.email
  //       ? await supabase.from('users').select('*').eq('email', userObj.email).single()
  //       : await supabase.from('users').select('*').eq('uid', userObj.uid).eq('provider', provider).single();

  //     if (userError && userError.code !== 'PGRST100') {
  //       throw new AppError('Something went wrong.', 500);
  //     }

  //     if (existingUser) {
  //       const jwtToken = generateToken(existingUser);
  //       return res.status(200).json({
  //         isSuccess: true,
  //         user: existingUser,
  //         jwtToken,
  //         message: 'Successfully signed in.',
  //       });
  //     } else {
     
  //       const { data: newUser, error: newUserError } = await supabase
  //         .from('users')
  //         .insert({
          
            
  //           email: userObj.email,
  //           provider,
  //           uid: userObj.uid,
          
  //           password: token, 
  //         })
  //         .single();

  //       if (newUserError) {
  //         throw new AppError('Something went wrong.', 500);
  //       }

  //       // const jwtToken = generateJwtToken(newUser);
  //       // return res.status(200).json({
  //       //   isSuccess: true,
  //       //   user: newUser,
  //       //   jwtToken,
  //       //   message: 'Successfully signed up.',
  //       // });
  //     }
  //   } catch (error) {
  //     console.log('catch me')
  //     return res.send(error?.message)
  //     const { statusCode, message } = handleError(error);
  //     return res.status(statusCode).json({ isSuccess: false, message });
  //   }
  // };

  

  // public socialLogin = async (req: Request, res: Response, next: NextFunction): Promise<Response> => {
  //   const { provider, token } = req.body;
    
  //   let userObj: any = null;
  //   try {
  //     if (provider === 'google') {
  //       userObj = await getUserInfo(token);

  //       return userObj
  //     } else {
  //       throw new AppError('Invalid Social Provider', 400);
  //     }

  //     if (!userObj || !userObj.sub) {
  //       throw new AppError('Invalid Oauth.', 400);
  //     }

  //     const { data: existingUser, error: userError } = userObj.email
  //       ? await supabase.from('users').select('*').eq('email', userObj.email).single()
  //       : await supabase.from('users').select('*').eq('uid', userObj.sub).eq('provider', provider).single();

  //     if (userError && userError.code !== 'PGRST100') {
  //       throw new AppError('Something went wrong.', 500);
  //     }

  //     if (existingUser) {
  //       const jwtToken = generateToken(existingUser);
  //       return res.status(200).json({
  //         isSuccess: true,
  //         user: existingUser,
  //         jwtToken,
  //         message: 'Successfully signed in.',
  //       });
  //     } else {
  //       const { data: newUser, error: newUserError } = await supabase
  //         .from('users')
  //         .insert({
  //           email: userObj.email,
  //           provider,
  //           uid: userObj.sub,
  //           name: userObj.name,
  //         })
  //         .single();

  //       if (newUserError) {
  //         throw new AppError('Something went wrong.', 500);
  //       }

  //       const jwtToken = generateToken(newUser);
  //       return res.status(200).json({
  //         isSuccess: true,
  //         user: newUser,
  //         jwtToken,
  //         message: 'Successfully signed up.',
  //       });
  //     }
  //   } catch (error) {
  //     const { statusCode, message } = handleError(error);
  //     return res.status(statusCode).json({ isSuccess: false, message });
  //   }
  // };
 
 
 
//   public socialLogin = async (req: Request, res: Response, next: NextFunction): Promise<Response> => {
//     const { provider, token } = req.body;
    
//     try {
//       if (provider !== 'google') {
//         throw new AppError('Invalid Social Provider', 400);
//       }
      
//       const userObj:any = await getUserInfo(token);
//       // return userObj
  
    
      
//       if (!userObj || !userObj.sub) {
//         throw new AppError('Invalid Oauth.', 400);
//       }
  
//       const { data: existingUser, error: userError } = userObj.email
//         ? await supabase.from('users').select('*').eq('email', userObj.email).single()
//         : await supabase.from('users').select('*').eq('uid', userObj.sub).eq('provider', provider).single();
  
      
        
//       if (userError && userError.code !== 'PGRST100') {
//         throw new AppError('Something went wrong.', 500);
//       }
  
//       if (existingUser) {
//         const jwtToken = generateToken(existingUser);
//         return res.status(200).json({
//           isSuccess: true,
//           user: existingUser,
//           jwtToken,
//           message: 'Successfully signed in.',
//         });
//       } else {
//         const { data: newUser, error: newUserError } = await supabase
//           .from('users')
//           .insert({
//             email: userObj.email,
//             provider,
//             uid: userObj.sub,
//             name: userObj.name,
//           })
//           .single();
  
//         if (newUserError) {
//           throw new AppError('Something went wrong.', 500);
//         }
  
//         const jwtToken = generateToken(newUser);
//         return res.status(200).json({
//           isSuccess: true,
//           user: newUser,
//           jwtToken,
//           message: 'Successfully signed up.',
//         });
//       }
//     } catch (error) {
//       const { statusCode, message } = handleError(error);
//       return res.status(statusCode).json({ isSuccess: false, message });
//     }
// }

public socialLogin = async (req: Request, res: Response, next: NextFunction): Promise<Response> => {
  const { provider, token } = req.body;
  
  try {
  
    
    if (provider !== 'google') {
      console.error('Invalid Social Provider');
      throw new AppError('Invalid Social Provider', 400);
    }
    
    const userObj: any = await getUserInfo(token);
    
    
    if (!userObj || !userObj.sub) {
   
      throw new AppError('Invalid Oauth.', 400);
    }
    
    const { data: existingUser, error: userError } = userObj.email
      ? await supabase.from('users').select('*').eq('email', userObj.email).single()
      : await supabase.from('users').select('*').eq('uid', userObj.sub).eq('provider', provider).single();
    

    if (existingUser) {
      const jwtToken = generateToken(existingUser);
      
      
      
      return res.status(200).json({
        isSuccess: true,
        user: existingUser,
        jwtToken,
        message: 'Successfully signed in.',
      });
    } else {
      const { data: newUser, error: newUserError } = await supabase
        .from('users')
        .insert({
          email: userObj.email,
          provider,
          uid: userObj.sub,
       
        })
        .single();
      
      console.log('New User:', newUser);
      console.error('New User Error:', newUserError);
      
      if (newUserError) {
        console.error('Something went wrong while creating new user:', newUserError);
        throw new AppError('Something went wrong.', 500);
      }
      
      const jwtToken = generateToken(newUser);
      console.log('New User Token:', jwtToken);
      return res.status(200).json({
        isSuccess: true,
        user: newUser,
        jwtToken,
        message: 'Successfully signed up.',
      });
    }
  } catch (error) {
    const { statusCode, message } = handleError(error);
    console.error('Error:', error);
    return res.status(statusCode).json({ isSuccess: false, message });
  }
}

}

export default UserController;
