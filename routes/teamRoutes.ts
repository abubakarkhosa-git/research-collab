import { Router } from "express";
import TeamController from "../controllers/team/teamController";
import { supabase } from "../config/db";
import { isAuthorized, isAuthorizedTeamOwner } from "../middleware/auth";

const router = Router();
const teamController = new TeamController(supabase);

router.post("/createTeam", isAuthorized, isAuthorizedTeamOwner, (req, res) =>
  teamController.createTeam(req, res)
);

router.patch("/updateTeam", isAuthorized, isAuthorizedTeamOwner, (req, res) =>
  teamController.updateTeam(req, res)
);

router.post("/invitations", isAuthorized ,isAuthorizedTeamOwner,(req, res,next) =>
  teamController.sendInvitation(req, res,next)
);

router.get("/invitations/verify/:token", (req, res) =>
  teamController.verifyInvitation(req, res)
);

router.put('/members/role', isAuthorized, (req, res, next) =>
  teamController.updateTeamMemberRoleHandler(req, res, next)
);

router.get('/get_team_members', isAuthorized, isAuthorizedTeamOwner, (req, res) =>
  teamController.getAllTeamMembers(req, res)
);

router.get('/getTeams', isAuthorized, isAuthorizedTeamOwner, (req, res) =>
  teamController.getAllTeams(req, res)
);

router.get('/:id', isAuthorized, isAuthorizedTeamOwner, (req, res) =>
  teamController.getSingleTeam(req, res)
);


router.delete("/delete_team/:id", isAuthorized, isAuthorizedTeamOwner, (req, res) =>
  teamController.deactivateTeam(req, res)
);

router.delete("/delete_team_member/:id", isAuthorized, isAuthorizedTeamOwner, (req, res) =>
  teamController.deactivateTeamMember(req, res)
);




// import jwt from "jsonwebtoken";

// import { AppError, handleError } from "../utils/erroHandler.js";

// const secretKey = `aivoice$agent&*`;
// ;

// const generateAccessToken = (user) => {
//   return jwt.sign({ email: user.email, id: user.id }, secretKey, { expiresIn: '1y' });
// };

// router.post("/generate-token", async (req, res) => {
//   try {
//     const { email } = req.body;

//     if (!email) {
//       throw new AppError("Email is required", 400);
//     }

//     const user = await getUserByEmail(email);

//     if (!user) {
//       throw new AppError("User not found", 404);
//     }

//     const token = generateAccessToken(user);

//     res.status(200).json({ accessToken: token });
//   } catch (error) {
//     const { statusCode, message } = handleError(error);
//     res.status(statusCode).json({ message });
//   }
// });

// const getUserByEmail = async (email) => {
//   const { data, error } = await supabase
//     .from("users")
//     .select("*")
//     .eq("email", email)
//     .single();

//   if (error) {
//     console.error("Error fetching user:", error);
//     throw new Error("Error fetching user");
//   }

//   return data;
// };


export default router;
