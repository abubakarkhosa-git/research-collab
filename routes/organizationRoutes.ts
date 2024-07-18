import { Router } from "express";
import OrganizationController from "../controllers/organization/organizationController";
import { supabase } from "../config/db";
import { isAuthorized, isAuthorizedTeamOwner } from "../middleware/auth";

const router = Router();
const teamController = new OrganizationController(supabase);

router.post("/createOrganization", isAuthorized, (req, res) =>
  teamController.createOrganization(req, res,)
);


router.get("/organizations/:organizationId", isAuthorized, (req, res) =>
  teamController.getOrganization(req, res,)
);

export default router;
