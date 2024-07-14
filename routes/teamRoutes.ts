import { Router } from "express";
import TeamController from "../controllers/team/teamController";
import { supabase } from "../config/db";
import { isAuthorized, isAuthorizedTeamOwner } from "../middleware/auth";
const router = Router();
const teamController = new TeamController(supabase);

router.post("/createTeam", isAuthorized, (req, res) =>
  teamController.createTeam(req, res)
);

router.post("/invitations", isAuthorized, (req, res, next) =>
  teamController.sendInvitation(req, res, next)
);

router.get("/invitations/verify/:token", isAuthorized, (req, res, next) =>
  teamController.verifyInvitation(req, res, next)
);

router.post("/team-memberships", isAuthorized, (req, res, next) =>
  teamController.createTeamMembership(req, res, next)
);

// router.post(
//   "/deactivate-team-memberships",
//   isAuthorized,
//   isAuthorizedTeamOwner,
//   (req, res, next) => teamController.deactivateTeamMember(req, res, next)
// );

router.get(
  "/:team_id/members",
  isAuthorized,
//   isAuthorizedTeamOwner,
  (req, res, next) => teamController.getAllTeamMembers(req, res, next)
);
router.post(
  "/updateTeam",
  isAuthorized,
  (req, res) => teamController.updateTeam(req, res)
);

router.get("/getTeams", isAuthorized, (req, res) =>
  teamController.getAllTeams(req, res)
);

export default router;