"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const organizationController_1 = __importDefault(require("../controllers/organization/organizationController"));
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
const organizationController = new organizationController_1.default();
router.post("/createOrganization", auth_1.isAuthorized, auth_1.isAuthorizedTeamOwner, (req, res) => organizationController.createOrganization(req, res));
router.get("/findAll", auth_1.isAuthorized, (req, res) => organizationController.getOrganization(req, res));
router.put("/updateOrganization", auth_1.isAuthorized, auth_1.isAuthorizedTeamOwner, (req, res) => organizationController.updateOrganization(req, res));
router.delete("/:organizationId", auth_1.isAuthorized, auth_1.isAuthorizedTeamOwner, (req, res) => organizationController.deleteOrganization(req, res));
router.get('/getNotifications', auth_1.isAuthorized, (req, res, next) => organizationController.subscriptionNotification(req, res, next));
exports.default = router;
