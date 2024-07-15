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

router.post("/invitations", isAuthorized, isAuthorizedTeamOwner, (req, res) =>
  teamController.sendInvitation(req, res)
);

router.get("/invitations/verify/:token", isAuthorized, (req, res) =>
  teamController.verifyInvitation(req, res)
);

router.get('/get_team_members/:team_id/:page/:limit', isAuthorized, isAuthorizedTeamOwner, (req, res) =>
  teamController.getAllTeamMembers(req, res)
);

router.get('/getTeams/:page/:limit', isAuthorized, isAuthorizedTeamOwner, (req, res) =>
  teamController.getAllTeams(req, res)
);

router.delete("/delete_team/:id", isAuthorized, isAuthorizedTeamOwner, (req, res) =>
  teamController.deactivateTeam(req, res)
);

router.delete("/delete_team_member/:id", isAuthorized, isAuthorizedTeamOwner, (req, res) =>
  teamController.deactivateTeamMember(req, res)
);

export default router;
