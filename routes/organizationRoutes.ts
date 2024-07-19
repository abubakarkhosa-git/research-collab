import { Router } from "express";
import OrganizationController from "../controllers/organization/organizationController";
import { supabase } from "../config/db";
import { isAuthorized, isAuthorizedTeamOwner } from "../middleware/auth";

const router = Router();
const organizationController = new OrganizationController(supabase);

router.post("/createOrganization", isAuthorized, (req, res) =>
  organizationController.createOrganization(req, res,)
);


router.get("/organizations/:organizationId", isAuthorized, (req, res) =>
  organizationController.getOrganization(req, res,)
);

router.put("/:organizationId", isAuthorized, (req, res) =>
  organizationController.updateOrganization(req, res,)
);


router.delete("/:organizationId", isAuthorized, (req, res) =>
  organizationController.deleteOrganization(req, res,)
);

export default router;
