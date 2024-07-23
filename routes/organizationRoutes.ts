import { Router } from "express";
import OrganizationController from "../controllers/organization/organizationController";
import { supabase } from "../config/db";
import { isAuthorized, isAuthorizedTeamOwner } from "../middleware/auth";

const router = Router();
const organizationController = new OrganizationController(supabase);




router.patch("/updateSubscriptionPlan", (req, res,next) =>
  organizationController.updateUserSubscriptionPlan(req, res,next)
);


router.post("/createOrganization", isAuthorized, (req, res) =>
  organizationController.createOrganization(req, res,)
);


router.get("/findAll", isAuthorized, (req, res) =>
  organizationController.getOrganization(req, res,)
);



router.put("/updateOrganization", isAuthorized, (req, res) =>
  organizationController.updateOrganization(req, res,)
);


router.delete("/:organizationId", isAuthorized, (req, res) =>
  organizationController.deleteOrganization(req, res,)
);

export default router;
