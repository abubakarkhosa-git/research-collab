"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deactivateTeamSchema = exports.deactivateTeamMemberSchema = exports.getAllTeamSchema = exports.getAllTeamMembersSchema = exports.createTeamMembershipSchema = exports.updateTeamMemberRoleSchema = exports.verifyInvitationSchema = exports.sendInvitationSchema = exports.updateTeamSchema = exports.createTeamSchema = void 0;
const joi_1 = __importDefault(require("joi"));
exports.createTeamSchema = joi_1.default.object({
    name: joi_1.default.string().min(3).max(30).required(),
    description: joi_1.default.string().min(3).max(255).required(),
});
exports.updateTeamSchema = joi_1.default.object({
    team_id: joi_1.default.number().required(),
    name: joi_1.default.string().min(3).max(30).required(),
    description: joi_1.default.string().min(3).max(255).optional(),
});
exports.sendInvitationSchema = joi_1.default.object({
    team_id: joi_1.default.number().required(),
    email: joi_1.default.string().email().required(),
    role: joi_1.default.string().valid('team_owner', 'team_member').required()
});
exports.verifyInvitationSchema = joi_1.default.object({
    token: joi_1.default.string().required(),
});
exports.updateTeamMemberRoleSchema = joi_1.default.object({
    team_id: joi_1.default.number().required(),
    member_id: joi_1.default.number().required(),
    new_role: joi_1.default.string().valid('team_owner', 'team_member').required()
});
exports.createTeamMembershipSchema = joi_1.default.object({
    team_id: joi_1.default.number().required(),
    role: joi_1.default.string().min(3).max(30).required(),
});
exports.getAllTeamMembersSchema = joi_1.default.object({
    team_id: joi_1.default.number().required(),
    pageNo: joi_1.default.number().integer().min(1).default(1),
    limit: joi_1.default.number().integer().min(1).default(10),
    search: joi_1.default.string().optional().allow('').default(''),
});
exports.getAllTeamSchema = joi_1.default.object({
    pageNo: joi_1.default.number().integer().min(1).default(1),
    limit: joi_1.default.number().integer().min(1).default(10),
    search: joi_1.default.string().optional().allow('').default(''),
});
exports.deactivateTeamMemberSchema = joi_1.default.object({
    membership_id: joi_1.default.number().required(),
});
exports.deactivateTeamSchema = joi_1.default.object({
    id: joi_1.default.string().required(),
});
