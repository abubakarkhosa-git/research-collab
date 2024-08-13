var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
import { AppError, handleError } from "../../utils/erroHandler.js";
import { MESSEGES } from "../../constants/index.js";
import { nanoid } from "nanoid";
import { createTeam, updateTeam, fetchTeamById, createInviteUser, verifyInvitation, updateInvitationStatus, fetchAllTeams, fetchAllTeamMembers, deactivateTeamMember, deactivateTeam, isTeamNameUnique, updateTeamMemberRole, validateTeamOwnerRole, } from "../../services/team/teamService.js";
import { createTeamSchema, updateTeamSchema, sendInvitationSchema, verifyInvitationSchema, getAllTeamMembersSchema, getAllTeamSchema, updateTeamMemberRoleSchema, } from "../../services/team/teamValidation.js";
import { sendVerificationEmail } from "../../utils/email.js";
import { getOrganizationService, } from "../../services/organization/organizationService.js";
import { createUser, } from "../../services/user/userServices.js";
import { createStripeCustomer } from "../../utils/stripe.js";
class TeamController {
    validate(schema, data) {
        const { error } = schema.validate(data);
        if (error) {
            throw new AppError(error.details[0].message, 400);
        }
    }
    createTeam(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.validate(createTeamSchema, req.body);
                const { name, description } = req.body;
                const user = req.user;
                if (!user) {
                    throw new AppError(MESSEGES.USER_UNAUTHORIZED, 401);
                }
                const teamName = name.toLowerCase();
                const isUnique = yield isTeamNameUnique(teamName);
                if (!isUnique) {
                    throw new AppError(MESSEGES.ALREADY_TEAM_NAME, 400);
                }
                const organization = yield getOrganizationService("owner_id", user === null || user === void 0 ? void 0 : user.id);
                if (!organization) {
                    throw new AppError(MESSEGES.ORGANIZATION_NOT_FOUND, 400);
                }
                const data = yield createTeam(teamName, description, user === null || user === void 0 ? void 0 : user.id, organization === null || organization === void 0 ? void 0 : organization.id);
                return res.status(201).json({
                    isSuccess: true,
                    message: MESSEGES.TEAM_CREATED,
                    team: data,
                });
            }
            catch (error) {
                const { statusCode, message } = handleError(error);
                return res.status(statusCode).json({ isSuccess: false, message });
            }
        });
    }
    updateTeam(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            try {
                this.validate(updateTeamSchema, req.body);
                const { name, description, team_id } = req.body;
                const response = yield fetchTeamById(team_id);
                if (((_a = response === null || response === void 0 ? void 0 : response.data) === null || _a === void 0 ? void 0 : _a.name) !== name) {
                    const isUnique = yield isTeamNameUnique(name);
                    if (!isUnique) {
                        throw new AppError(MESSEGES.UNIQUE_TEAM_NAME, 400);
                    }
                }
                const data = yield updateTeam(team_id, name, description);
                return res.status(200).json({
                    isSuccess: true,
                    message: MESSEGES.TEAM_UPDATED,
                    team: data,
                });
            }
            catch (error) {
                const { statusCode, message } = handleError(error);
                return res.status(statusCode).json({ isSuccess: false, message });
            }
        });
    }
    sendInvitation(req, res, next) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.validate(sendInvitationSchema, req.body);
                const { team_id, email, role } = req.body;
                const user = req.user;
                const team = yield fetchTeamById(team_id);
                if (team === null || team === void 0 ? void 0 : team.error) {
                    throw new AppError(MESSEGES.TEAM_NOT_FOUND, 400);
                }
                if ((user === null || user === void 0 ? void 0 : user.email) === email) {
                    throw new AppError(MESSEGES.OWNER_NOT_ALLOWED, 400);
                }
                if (role === "team_owner") {
                    yield validateTeamOwnerRole(team_id);
                }
                const resetToken = nanoid(100);
                const tokenExpiry = new Date(Date.now() + 3600 * 1000);
                const stripeResponse = yield createStripeCustomer(email);
                let account_type = "member";
                const inivite = yield createInviteUser(team_id, email, resetToken, tokenExpiry, role);
                yield createUser({
                    email,
                    account_type,
                    stripe_customer_id: stripeResponse,
                    resetToken,
                    token_expiry: tokenExpiry,
                    is_email_verified: true,
                    is_user_plan_active: true,
                });
                if (inivite) {
                    yield sendVerificationEmail(email, resetToken, "accountTeamEmailVerification", next);
                }
                return res.status(201).json({
                    isSuccess: true,
                    message: MESSEGES.INVITATION_SENT,
                });
            }
            catch (error) {
                const { statusCode, message } = handleError(error);
                return res.status(statusCode).json({ isSuccess: false, message });
            }
        });
    }
    verifyInvitation(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.validate(verifyInvitationSchema, req.params);
                const { token } = req.params;
                const type = req.query.type;
                const invitationData = yield verifyInvitation(token);
                if ((invitationData === null || invitationData === void 0 ? void 0 : invitationData.token_expiry) < new Date()) {
                    throw new AppError(MESSEGES.INVITATION_EXPIRED, 400);
                }
                yield updateInvitationStatus(invitationData === null || invitationData === void 0 ? void 0 : invitationData.id);
                return res.status(200).json({
                    isSuccess: true,
                    message: MESSEGES.INVITATION_VERIFIED,
                    token,
                });
            }
            catch (error) {
                const { statusCode, message } = handleError(error);
                return res.status(statusCode).json({ isSuccess: false, message });
            }
        });
    }
    updateTeamMemberRoleHandler(req, res, next) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.validate(updateTeamMemberRoleSchema, req.body);
                const { team_id, member_id, new_role } = req.body;
                if (new_role === "team_owner") {
                    yield validateTeamOwnerRole(team_id);
                }
                const updatedMember = yield updateTeamMemberRole(team_id, member_id, new_role);
                return res.status(200).json({
                    isSuccess: true,
                    message: MESSEGES.UPDATE_TEAM_ROLE,
                    member: updatedMember,
                });
            }
            catch (error) {
                const { statusCode, message } = handleError(error);
                return res.status(statusCode).json({ isSuccess: false, message });
            }
        });
    }
    getAllTeamMembers(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.validate(getAllTeamMembersSchema, Object.assign({}, req.query));
                const { team_id, pageNo = 1, limit = 10, search = "" } = req.query;
                const pageNumber = parseInt(pageNo, 10);
                const limitNumber = parseInt(limit, 10);
                if (pageNumber < 1 || limitNumber < 5) {
                    throw new AppError(MESSEGES.PAGE_LIMIT, 400);
                }
                const user = req.user;
                if (!user) {
                    throw new AppError(MESSEGES.USER_UNAUTHORIZED, 401);
                }
                let memberFilter = {};
                if (user.account_type === "member") {
                    memberFilter = { email: user.email };
                }
                const { data, count, error } = yield fetchAllTeamMembers(team_id, pageNumber, limitNumber, search, memberFilter);
                if (error) {
                    throw new AppError(error.message, 500);
                }
                const organization = yield getOrganizationService("owner_id", user === null || user === void 0 ? void 0 : user.id);
                if (!organization) {
                    return res.status(200).json({
                        isSuccess: true,
                        message: MESSEGES.TEAM_MEMBERS,
                        members: [],
                        totalMembers: count,
                        totalPages: Math.ceil(count / limitNumber),
                        currentPage: pageNumber,
                    });
                }
                return res.status(200).json({
                    isSuccess: true,
                    message: MESSEGES.TEAM_MEMBERS,
                    members: data,
                    totalMembers: count,
                    totalPages: Math.ceil(count / limitNumber),
                    currentPage: pageNumber,
                });
            }
            catch (error) {
                const { statusCode, message } = handleError(error);
                return res.status(statusCode).json({ isSuccess: false, message });
            }
        });
    }
    getAllTeams(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.validate(getAllTeamSchema, Object.assign({}, req.query));
                const { pageNo = "1", limit = "10", search = "" } = req.query;
                const pageNumber = parseInt(pageNo, 10);
                const limitNumber = parseInt(limit, 10);
                if (pageNumber < 1 || limitNumber < 5) {
                    throw new AppError(MESSEGES.PAGE_LIMIT, 400);
                }
                const user = req.user;
                if (!user) {
                    throw new AppError(MESSEGES.USER_UNAUTHORIZED, 401);
                }
                let teamFilter = {};
                if (user.account_type === "member") {
                    teamFilter = { email: user.email };
                }
                const organization = yield getOrganizationService("owner_id", user === null || user === void 0 ? void 0 : user.id);
                if (!organization) {
                    return res.status(200).json({
                        isSuccess: true,
                        message: MESSEGES.TEAM_MEMBERS,
                        teams: [],
                        totalTeams: 0,
                        totalPages: 0,
                        currentPage: pageNumber,
                    });
                }
                const { data, count } = yield fetchAllTeams(organization === null || organization === void 0 ? void 0 : organization.id, pageNumber, limitNumber, search, teamFilter);
                return res.status(200).json({
                    isSuccess: true,
                    message: MESSEGES.TEAM_MEMBERS,
                    teams: data,
                    totalTeams: count,
                    totalPages: Math.ceil((count !== null && count !== void 0 ? count : 0) / limitNumber),
                    currentPage: pageNumber,
                });
            }
            catch (error) {
                const { statusCode, message } = handleError(error);
                return res.status(statusCode).json({ isSuccess: false, message });
            }
        });
    }
    getSingleTeam(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const { id } = req.params;
                if (!id) {
                    throw new AppError(MESSEGES.INVALID_ID, 400);
                }
                const team = yield fetchTeamById(id);
                if (team === null || team === void 0 ? void 0 : team.error) {
                    throw new AppError(MESSEGES.TEAM_NOT_FOUND, 400);
                }
                return res.status(200).json({
                    isSuccess: true,
                    message: MESSEGES.TEAM_MEMBERS,
                    team,
                });
            }
            catch (error) {
                const { statusCode, message } = handleError(error);
                return res.status(statusCode).json({ isSuccess: false, message });
            }
        });
    }
    deactivateTeamMember(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const membership_id = req.params;
                if (!membership_id) {
                    throw new AppError(MESSEGES.TEAM_MEMBER_NOT_FOUND, 401);
                }
                const user = req.user;
                if (!user) {
                    throw new AppError(MESSEGES.USER_UNAUTHORIZED, 401);
                }
                yield deactivateTeamMember(membership_id, user === null || user === void 0 ? void 0 : user.id);
                return res.status(200).json({
                    isSuccess: true,
                    message: MESSEGES.TEAM_MEMBER_DELETED,
                });
            }
            catch (error) {
                const { statusCode, message } = handleError(error);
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
                    throw new AppError(MESSEGES.USER_UNAUTHORIZED, 401);
                }
                yield deactivateTeam(team_id, user.id);
                return res.status(200).json({
                    isSuccess: true,
                    message: MESSEGES.TEAM_DELETED,
                });
            }
            catch (error) {
                const { statusCode, message } = handleError(error);
                return res.status(statusCode).json({ isSuccess: false, message });
            }
        });
    }
}
export default TeamController;
