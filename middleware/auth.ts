
import { MESSEGES } from '../constants/index.js';
import { supabase } from '../config/db.js';
import { verifyJwtToken } from "../utils/token.js";

import { AppError, handleError } from "../utils/erroHandler.ts";
import { findUserById } from '../services/user/userServices.ts';


  export const isAuthorized = async (req: any, res: any, next: any) => {
    try {
    
     
        const bearer = req?.headers?.authorization;
       
        if (!bearer) {
          throw new AppError(MESSEGES.AUTHORIZATION_INVALID, 401);
        }
      

        const token = bearer.split(' ')[1] || '';

        if (!token) {
          throw new AppError(MESSEGES.AUTHORIZATION_TOKEN_NOT_FOUND, 401);
        }
        
        const decodeUser = await verifyJwtToken(token);
        
        
        if (!decodeUser) {
          throw new AppError(MESSEGES.TOKEN_NOT_VERIFIED, 401);  
        }
    
        

    const { email } = decodeUser || {};
   
    if (!email) {
      throw new AppError("Unauthorized access please Contact with the Administrator", 401);
    }

    const user = await getUserByEmail(email);

    if (!user) {
      throw new AppError("Username not Found", 401);
    }

    // console.log(user, "user");
    
        // let currentDate = new Date();

        // if (new Date(user.expirysubscriptiondate) < currentDate) {
        //   throw new AppError(MESSEGES.USER_SUBSCRIPTION_PLAN_EXPIRED, 401);
        // }

        req.userId = user.id; 
       
        req.user = user;


  
        
        next();
    } catch (error) {
          const { statusCode, message } = handleError(error);
          res.status(statusCode).json({ message });
        }
};


export default isAuthorized

export const isAuthorizedTeamOwner = async (req: any, res: any, next: any) => {
  try {
    const user = req.user;
    const accountOwner = await findUserById(user?.id);


    if (!accountOwner) {
      throw new AppError("User not authenticated", 401);
    }

    if (accountOwner.account_type === 'owner') {
      return next();
    }

    throw new AppError("User is not authorized to access this resource", 403);
  } catch (error) {
    const { statusCode, message } = handleError(error);
    return res.status(statusCode).json({ isSuccess: false, message });
  }
};
const getUserByEmail = async (email: string) => {
  const { data, error } = await supabase
    .from("users")
    .select("*")
    .eq("email", email)
    .single();


  if (error) {
    console.error("Error fetching user:", error);
    throw new Error("Error fetching user");
  }

  return data; 
};


