import jwt from "jsonwebtoken";

import { AppError, handleError } from "../utils/erroHandler.js";

import { supabase } from "../config/db.js";

const isAuthorized = async (req: any, res: any, next: any) => {
  try {
    const bearer = req?.headers?.authorization;
    if (!bearer) {
      throw new AppError("Token Not Found", 401);
    }

    const token = bearer.split(" ")[1] || "";

    if (!token) {
      throw new AppError("Token Not Found", 401);
    }

    const decodeUser = { email: "abubakarwaqas.7033@gamil.com" }; //Later Replace with real token verification

    const email = decodeUser?.email;

    if (!email) {
      throw new AppError("Unauthorized access", 401);
    }

    const user = await getUserByEmail(email);
    console.log(user);

    if (!user) {
      throw new AppError("Username not Found", 401);
    }

    req.userId = user.id;
    req.companyId = user.companyid;
    req.user = user;

    // if (!userDetail) throw new AppError("Unauthorized acces", 401);

    // const email = decodeUser?.email;

    // const { data: user, error } = await supabase
    //   .from("users")
    //   .select("*")
    //   .eq("email", email)
    //   .single();

    // if (error || !user) {
    //   throw new AppError("USername not Found", 401);
    // }

    // let currentDate = new Date();

    // if (new Date(user.expirysubscriptiondate) < currentDate) {
    //   throw next(
    //     apiError.badRequest(
    //       MESSEGES.USER_SUBSCRIPTION_PLAN_EXPIRED,
    //       "user subscription"
    //     )
    //   );
    // }

    req.userId = user.id;
    req.companyId = user.companyid;
    req.user = user;

    next();
  } catch (error) {
    console.log(error, "error");
    // return next(
    //   apiError.badRequest(
    //     error?.message === "jwt expired"
    //       ? MESSEGES.TOKEN_EXPIRED
    //       : MESSEGES.TOKEN_INVALID,
    //     "verifyRefreshToken"
    //   )
    // );
    throw new AppError("Authorization Middleware Error Found", 401);
  }
};

// const isAuthorizedTeamOwner = (req, res, next) => {
//   const user = req.user;
//   // team detail get here
//   // team store in user variabnle
//   // apply conitionaking and testing
// };

const isAuthorizedTeamOwner = async (req: any, res: any, next: any) => {
  try {
    const user = req.user;
    if (!user) {
      throw new AppError("User not authenticated", 401);
    }

    const teamId = req.params.teamId;
    if (!teamId) {
      throw new AppError("Team ID is required", 400);
    }

    const { data: team, error } = await supabase
      .from("teams")
      .select("*")
      .eq("id", teamId)
      .single();

    if (error || !team) {
      throw new AppError("Team not found", 404);
    }

    if (team.owner_id !== user.id) {
      throw new AppError("User is not authorized to access this team", 403);
    }

    next();
  } catch (error) {
    console.log(error, "error");
    const { statusCode, message } = handleError(error);
    return res.status(statusCode).json({ isSuccess: false, message });
  }
};

const getUserByEmail = async (email: string) => {
  const { data, error } = await supabase
    .from("users")
    .select("*")
    .eq("email", email)
    .single(); // .single() to fetch a single user object

  if (error) {
    console.error("Error fetching user:", error);
    throw new Error("Error fetching user");
  }

  return data; // This will be the user object if found
};

export { isAuthorizedTeamOwner, isAuthorized };