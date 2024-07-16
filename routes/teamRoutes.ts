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

router.post("/invitations", isAuthorized, isAuthorizedTeamOwner, (req, res,next) =>
  teamController.sendInvitation(req, res,next)
);

router.get("/invitations/verify/:token", isAuthorized, (req, res) =>
  teamController.verifyInvitation(req, res)
);

router.put('/teams/:team_id/members/:email/role', isAuthorized, (req, res, next) =>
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

export default router;
