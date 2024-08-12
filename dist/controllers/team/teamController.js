"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
const erroHandler_1 = require("../../utils/erroHandler");
const index_1 = require("../../constants/index");
const nanoid_1 = require("nanoid");
const teamService_1 = require("../../services/team/teamService");
const teamValidation_1 = require("../../services/team/teamValidation");
const email_1 = require("../../utils/email");
const organizationService_1 = require("../../services/organization/organizationService");
const userServices_1 = require("../../services/user/userServices");
const stripe_1 = require("../../utils/stripe");
class TeamController {
    validate(schema, data) {
        const { error } = schema.validate(data);
        if (error) {
            throw new erroHandler_1.AppError(error.details[0].message, 400);
        }
    }
    createTeam(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.validate(teamValidation_1.createTeamSchema, req.body);
                const { name, description } = req.body;
                const user = req.user;
                if (!user) {
                    throw new erroHandler_1.AppError(index_1.MESSEGES.USER_UNAUTHORIZED, 401);
                }
                const teamName = name.toLowerCase();
                const isUnique = yield (0, teamService_1.isTeamNameUnique)(teamName);
                if (!isUnique) {
                    throw new erroHandler_1.AppError(index_1.MESSEGES.ALREADY_TEAM_NAME, 400);
                }
                const organization = yield (0, organizationService_1.getOrganizationService)("owner_id", user === null || user === void 0 ? void 0 : user.id);
                if (!organization) {
                    throw new erroHandler_1.AppError(index_1.MESSEGES.ORGANIZATION_NOT_FOUND, 400);
                }
                const data = yield (0, teamService_1.createTeam)(teamName, description, user === null || user === void 0 ? void 0 : user.id, organization === null || organization === void 0 ? void 0 : organization.id);
                return res.status(201).json({
                    isSuccess: true,
                    message: index_1.MESSEGES.TEAM_CREATED,
                    team: data,
                });
            }
            catch (error) {
                const { statusCode, message } = (0, erroHandler_1.handleError)(error);
                return res.status(statusCode).json({ isSuccess: false, message });
            }
        });
    }
    updateTeam(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            try {
                this.validate(teamValidation_1.updateTeamSchema, req.body);
                const { name, description, team_id } = req.body;
                const response = yield (0, teamService_1.fetchTeamById)(team_id);
                if (((_a = response === null || response === void 0 ? void 0 : response.data) === null || _a === void 0 ? void 0 : _a.name) !== name) {
                    const isUnique = yield (0, teamService_1.isTeamNameUnique)(name);
                    if (!isUnique) {
                        throw new erroHandler_1.AppError(index_1.MESSEGES.UNIQUE_TEAM_NAME, 400);
                    }
                }
                const data = yield (0, teamService_1.updateTeam)(team_id, name, description);
                return res.status(200).json({
                    isSuccess: true,
                    message: index_1.MESSEGES.TEAM_UPDATED,
                    team: data,
                });
            }
            catch (error) {
                const { statusCode, message } = (0, erroHandler_1.handleError)(error);
                return res.status(statusCode).json({ isSuccess: false, message });
            }
        });
    }
    sendInvitation(req, res, next) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.validate(teamValidation_1.sendInvitationSchema, req.body);
                const { team_id, email, role } = req.body;
                const user = req.user;
                const team = yield (0, teamService_1.fetchTeamById)(team_id);
                if (team === null || team === void 0 ? void 0 : team.error) {
                    throw new erroHandler_1.AppError(index_1.MESSEGES.TEAM_NOT_FOUND, 400);
                }
                if ((user === null || user === void 0 ? void 0 : user.email) === email) {
                    throw new erroHandler_1.AppError(index_1.MESSEGES.OWNER_NOT_ALLOWED, 400);
                }
                if (role === "team_owner") {
                    yield (0, teamService_1.validateTeamOwnerRole)(team_id);
                }
                const resetToken = (0, nanoid_1.nanoid)(100);
                const tokenExpiry = new Date(Date.now() + 3600 * 1000);
                const stripeResponse = yield (0, stripe_1.createStripeCustomer)(email);
                let account_type = "member";
                const inivite = yield (0, teamService_1.createInviteUser)(team_id, email, resetToken, tokenExpiry, role);
                yield (0, userServices_1.createUser)({
                    email,
                    account_type,
                    stripe_customer_id: stripeResponse,
                    resetToken,
                    token_expiry: tokenExpiry,
                    is_email_verified: true,
                    is_user_plan_active: true,
                });
                if (inivite) {
                    yield (0, email_1.sendVerificationEmail)(email, resetToken, "accountTeamEmailVerification", next);
                }
                return res.status(201).json({
                    isSuccess: true,
                    message: index_1.MESSEGES.INVITATION_SENT,
                });
            }
            catch (error) {
                const { statusCode, message } = (0, erroHandler_1.handleError)(error);
                return res.status(statusCode).json({ isSuccess: false, message });
            }
        });
    }
    verifyInvitation(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.validate(teamValidation_1.verifyInvitationSchema, req.params);
                const { token } = req.params;
                const type = req.query.type;
                const invitationData = yield (0, teamService_1.verifyInvitation)(token);
                if ((invitationData === null || invitationData === void 0 ? void 0 : invitationData.token_expiry) < new Date()) {
                    throw new erroHandler_1.AppError(index_1.MESSEGES.INVITATION_EXPIRED, 400);
                }
                yield (0, teamService_1.updateInvitationStatus)(invitationData === null || invitationData === void 0 ? void 0 : invitationData.id);
                return res.status(200).json({
                    isSuccess: true,
                    message: index_1.MESSEGES.INVITATION_VERIFIED,
                    token,
                });
            }
            catch (error) {
                const { statusCode, message } = (0, erroHandler_1.handleError)(error);
                return res.status(statusCode).json({ isSuccess: false, message });
            }
        });
    }
    updateTeamMemberRoleHandler(req, res, next) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.validate(teamValidation_1.updateTeamMemberRoleSchema, req.body);
                const { team_id, member_id, new_role } = req.body;
                if (new_role === "team_owner") {
                    yield (0, teamService_1.validateTeamOwnerRole)(team_id);
                }
                const updatedMember = yield (0, teamService_1.updateTeamMemberRole)(team_id, member_id, new_role);
                return res.status(200).json({
                    isSuccess: true,
                    message: index_1.MESSEGES.UPDATE_TEAM_ROLE,
                    member: updatedMember,
                });
            }
            catch (error) {
                const { statusCode, message } = (0, erroHandler_1.handleError)(error);
                return res.status(statusCode).json({ isSuccess: false, message });
            }
        });
    }
    getAllTeamMembers(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.validate(teamValidation_1.getAllTeamMembersSchema, Object.assign({}, req.query));
                const { team_id, pageNo = 1, limit = 10, search = "" } = req.query;
                const pageNumber = parseInt(pageNo, 10);
                const limitNumber = parseInt(limit, 10);
                if (pageNumber < 1 || limitNumber < 5) {
                    throw new erroHandler_1.AppError(index_1.MESSEGES.PAGE_LIMIT, 400);
                }
                const user = req.user;
                if (!user) {
                    throw new erroHandler_1.AppError(index_1.MESSEGES.USER_UNAUTHORIZED, 401);
                }
                let memberFilter = {};
                if (user.account_type === "member") {
                    memberFilter = { email: user.email };
                }
                const { data, count, error } = yield (0, teamService_1.fetchAllTeamMembers)(team_id, pageNumber, limitNumber, search, memberFilter);
                if (error) {
                    throw new erroHandler_1.AppError(error.message, 500);
                }
                const organization = yield (0, organizationService_1.getOrganizationService)("owner_id", user === null || user === void 0 ? void 0 : user.id);
                if (!organization) {
                    return res.status(200).json({
                        isSuccess: true,
                        message: index_1.MESSEGES.TEAM_MEMBERS,
                        members: [],
                        totalMembers: count,
                        totalPages: Math.ceil(count / limitNumber),
                        currentPage: pageNumber,
                    });
                }
                return res.status(200).json({
                    isSuccess: true,
                    message: index_1.MESSEGES.TEAM_MEMBERS,
                    members: data,
                    totalMembers: count,
                    totalPages: Math.ceil(count / limitNumber),
                    currentPage: pageNumber,
                });
            }
            catch (error) {
                const { statusCode, message } = (0, erroHandler_1.handleError)(error);
                return res.status(statusCode).json({ isSuccess: false, message });
            }
        });
    }
    getAllTeams(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.validate(teamValidation_1.getAllTeamSchema, Object.assign({}, req.query));
                const { pageNo = "1", limit = "10", search = "" } = req.query;
                const pageNumber = parseInt(pageNo, 10);
                const limitNumber = parseInt(limit, 10);
                if (pageNumber < 1 || limitNumber < 5) {
                    throw new erroHandler_1.AppError(index_1.MESSEGES.PAGE_LIMIT, 400);
                }
                const user = req.user;
                if (!user) {
                    throw new erroHandler_1.AppError(index_1.MESSEGES.USER_UNAUTHORIZED, 401);
                }
                let teamFilter = {};
                if (user.account_type === "member") {
                    teamFilter = { email: user.email };
                }
                const organization = yield (0, organizationService_1.getOrganizationService)("owner_id", user === null || user === void 0 ? void 0 : user.id);
                if (!organization) {
                    return res.status(200).json({
                        isSuccess: true,
                        message: index_1.MESSEGES.TEAM_MEMBERS,
                        teams: [],
                        totalTeams: 0,
                        totalPages: 0,
                        currentPage: pageNumber,
                    });
                }
                const { data, count } = yield (0, teamService_1.fetchAllTeams)(organization === null || organization === void 0 ? void 0 : organization.id, pageNumber, limitNumber, search, teamFilter);
                return res.status(200).json({
                    isSuccess: true,
                    message: index_1.MESSEGES.TEAM_MEMBERS,
                    teams: data,
                    totalTeams: count,
                    totalPages: Math.ceil((count !== null && count !== void 0 ? count : 0) / limitNumber),
                    currentPage: pageNumber,
                });
            }
            catch (error) {
                const { statusCode, message } = (0, erroHandler_1.handleError)(error);
                return res.status(statusCode).json({ isSuccess: false, message });
            }
        });
    }
    getSingleTeam(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const { id } = req.params;
                if (!id) {
                    throw new erroHandler_1.AppError(index_1.MESSEGES.INVALID_ID, 400);
                }
                const team = yield (0, teamService_1.fetchTeamById)(id);
                if (team === null || team === void 0 ? void 0 : team.error) {
                    throw new erroHandler_1.AppError(index_1.MESSEGES.TEAM_NOT_FOUND, 400);
                }
                return res.status(200).json({
                    isSuccess: true,
                    message: index_1.MESSEGES.TEAM_MEMBERS,
                    team,
                });
            }
            catch (error) {
                const { statusCode, message } = (0, erroHandler_1.handleError)(error);
                return res.status(statusCode).json({ isSuccess: false, message });
            }
        });
    }
    deactivateTeamMember(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const membership_id = req.params;
                if (!membership_id) {
                    throw new erroHandler_1.AppError(index_1.MESSEGES.TEAM_MEMBER_NOT_FOUND, 401);
                }
                const user = req.user;
                if (!user) {
                    throw new erroHandler_1.AppError(index_1.MESSEGES.USER_UNAUTHORIZED, 401);
                }
                yield (0, teamService_1.deactivateTeamMember)(membership_id, user === null || user === void 0 ? void 0 : user.id);
                return res.status(200).json({
                    isSuccess: true,
                    message: index_1.MESSEGES.TEAM_MEMBER_DELETED,
                });
            }
            catch (error) {
                const { statusCode, message } = (0, erroHandler_1.handleError)(error);
                return res.status(statusCode).json({ isSuccess: false, message });
            }
        });
    }
    deactivateTeam(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            try {
                const team_id = (_a = req.params) === null || _a === void 0 ? void 0 : _a.id;
                const user = req.user;
                if (!user) {
                    throw new erroHandler_1.AppError(index_1.MESSEGES.USER_UNAUTHORIZED, 401);
                }
                yield (0, teamService_1.deactivateTeam)(team_id, user.id);
                return res.status(200).json({
                    isSuccess: true,
                    message: index_1.MESSEGES.TEAM_DELETED,
                });
            }
            catch (error) {
                const { statusCode, message } = (0, erroHandler_1.handleError)(error);
                return res.status(statusCode).json({ isSuccess: false, message });
            }
        });
    }
}
exports.default = TeamController;
