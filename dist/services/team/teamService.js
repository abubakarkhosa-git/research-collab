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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.fetchAllTeamMembers = exports.fetchAllTeams = exports.updateTeamMemberRole = exports.validateTeamOwnerRole = exports.updateInvitationStatus = exports.verifyInvitation = exports.createInviteUser = exports.fetchTeamById = exports.updateTeam = exports.createTeam = void 0;
exports.isTeamNameUnique = isTeamNameUnique;
exports.deactivateTeamMember = deactivateTeamMember;
exports.deactivateTeam = deactivateTeam;
const erroHandler_1 = require("../../utils/erroHandler");
const constants_1 = require("../../constants");
const supabase_1 = __importDefault(require("../db/supabase"));
const createTeam = (name, description, userId, organization_id) => __awaiter(void 0, void 0, void 0, function* () {
    const { data, error } = yield supabase_1.default
        .getClient()
        .from("teams")
        .insert({
        name,
        description,
        owner_id: userId,
        created_at: new Date(),
        updated_at: new Date(),
        organization_id,
    })
        .select()
        .single();
    if (error) {
        throw new erroHandler_1.AppError(error.message, 500);
    }
    return data;
});
exports.createTeam = createTeam;
function isTeamNameUnique(teamName) {
    return __awaiter(this, void 0, void 0, function* () {
        var _a, _b;
        const response = yield supabase_1.default
            .getClient()
            .from("teams")
            .select("*")
            .eq("name", teamName)
            .single();
        if (((_a = response === null || response === void 0 ? void 0 : response.error) === null || _a === void 0 ? void 0 : _a.code) === "PGRST116") {
            return true;
        }
        return ((_b = response === null || response === void 0 ? void 0 : response.data) === null || _b === void 0 ? void 0 : _b.name) ? false : true;
    });
}
const updateTeam = (team_id, name, description) => __awaiter(void 0, void 0, void 0, function* () {
    const { data, error } = yield supabase_1.default
        .getClient()
        .from("teams")
        .update({ name, description, updated_at: new Date() })
        .eq("id", team_id)
        .select()
        .single();
    if (!data) {
        throw new Error(constants_1.MESSEGES.TEAM_NOT_FOUND);
    }
    if (error) {
        throw new erroHandler_1.AppError(error.message, 500);
    }
    return data;
});
exports.updateTeam = updateTeam;
const fetchTeamById = (team_id) => __awaiter(void 0, void 0, void 0, function* () {
    return yield supabase_1.default
        .getClient()
        .from("teams")
        .select("*")
        .eq("is_team_active", true)
        .eq("id", team_id)
        .single();
});
exports.fetchTeamById = fetchTeamById;
const createInviteUser = (team_id, email, resetToken, tokenExpiry, role) => __awaiter(void 0, void 0, void 0, function* () {
    const { data: existingMemberships, error: checkError } = yield supabase_1.default
        .getClient()
        .from("invitations")
        .select("*")
        .eq("team_id", team_id)
        .eq("email", email);
    if (checkError) {
        throw new erroHandler_1.AppError(checkError.message, 500);
    }
    if (existingMemberships.length > 0) {
        throw new erroHandler_1.AppError(constants_1.MESSEGES.ALREADY_TEAM_MEMBERS, 400);
    }
    const { data, error } = yield supabase_1.default
        .getClient()
        .from("invitations")
        .insert([
        {
            team_id,
            email,
            status: "pending",
            invited_at: new Date(),
            reset_token: resetToken,
            token_expiry: tokenExpiry,
            role: role,
        },
    ])
        .select()
        .single();
    if (error) {
        throw new erroHandler_1.AppError(error.message, 500);
    }
    return data;
});
exports.createInviteUser = createInviteUser;
const verifyInvitation = (token) => __awaiter(void 0, void 0, void 0, function* () {
    const { data, error, status } = yield supabase_1.default
        .getClient()
        .from("invitations")
        .select("*")
        .eq("reset_token", token)
        .single();
    if (!data || (data === null || data === void 0 ? void 0 : data.reset_token) === null) {
        throw new erroHandler_1.AppError(constants_1.MESSEGES.INVALID_OR_EXPIRED_TOKEN, 404);
    }
    return data;
});
exports.verifyInvitation = verifyInvitation;
const updateInvitationStatus = (invitationId) => __awaiter(void 0, void 0, void 0, function* () {
    const { data, error } = yield supabase_1.default
        .getClient()
        .from("invitations")
        .update({ status: "active", accepted_at: new Date() })
        .eq("id", invitationId)
        .single();
    if (error) {
        throw new erroHandler_1.AppError(error.message, 500);
    }
    return data;
});
exports.updateInvitationStatus = updateInvitationStatus;
const validateTeamOwnerRole = (teamId) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { data: teamMembers, error } = yield supabase_1.default
            .getClient()
            .from("invitations")
            .select("*")
            .eq("team_id", teamId)
            .eq("role", "team_owner");
        if (error) {
            throw new erroHandler_1.AppError("Error fetching team members: " + error.message, 500);
        }
        if (teamMembers && teamMembers.length > 0) {
            throw new erroHandler_1.AppError(constants_1.MESSEGES.OWNER_EXISTS, 400);
        }
    }
    catch (err) {
        console.error(err);
        throw err;
    }
});
exports.validateTeamOwnerRole = validateTeamOwnerRole;
const updateTeamMemberRole = (team_id, member_id, new_role) => __awaiter(void 0, void 0, void 0, function* () {
    const { data: existingMember, error: fetchError } = yield supabase_1.default
        .getClient()
        .from("invitations")
        .select("*")
        .eq("team_id", team_id)
        .eq("is_team_member_active", true)
        .eq("id", member_id)
        .single();
    if (fetchError || !existingMember) {
        throw new erroHandler_1.AppError(constants_1.MESSEGES.TEAM_NOT_FOUND, 404);
    }
    const { data, error } = yield supabase_1.default
        .getClient()
        .from("invitations")
        .update({ role: new_role })
        .eq("team_id", team_id)
        .eq("id", member_id)
        .select("id, email, team_id, role, status, created_at")
        .single();
    if (error) {
        throw new erroHandler_1.AppError(error.message, 500);
    }
    return data;
});
exports.updateTeamMemberRole = updateTeamMemberRole;
const fetchAllTeams = (organizationId_1, pageNumber_1, limitNumber_1, search_1, ...args_1) => __awaiter(void 0, [organizationId_1, pageNumber_1, limitNumber_1, search_1, ...args_1], void 0, function* (organizationId, pageNumber, limitNumber, search, teamFilter = {}) {
    var _a;
    let query = supabase_1.default
        .getClient()
        .from("teams")
        .select("*", { count: "exact" })
        .eq("organization_id", organizationId)
        .eq("is_team_active", true)
        .order("created_at", { ascending: false });
    let teamIds = [];
    if (teamFilter.email) {
        const { data: invitations, error: invitationError } = yield supabase_1.default
            .getClient()
            .from("invitations")
            .select("team_id")
            .eq("email", teamFilter.email);
        if (invitationError) {
            throw new erroHandler_1.AppError(invitationError.message, 500);
        }
        teamIds = invitations.map((invitation) => invitation.team_id);
        if (teamIds.length === 0) {
            return { data: [], count: 0 };
        }
        query = query.in("id", teamIds);
    }
    if (search) {
        query = query.ilike("name", `%${search}%`);
    }
    const { data: allData, count, error } = yield query;
    if (error) {
        throw new erroHandler_1.AppError(error.message, 500);
    }
    const start = (pageNumber - 1) * limitNumber;
    const end = start + limitNumber;
    const paginatedData = (_a = allData === null || allData === void 0 ? void 0 : allData.slice(start, end)) !== null && _a !== void 0 ? _a : [];
    return { data: paginatedData, count: count !== null && count !== void 0 ? count : 0 };
});
exports.fetchAllTeams = fetchAllTeams;
const fetchAllTeamMembers = (team_id_1, pageNumber_1, limitNumber_1, search_1, ...args_1) => __awaiter(void 0, [team_id_1, pageNumber_1, limitNumber_1, search_1, ...args_1], void 0, function* (team_id, pageNumber, limitNumber, search, memberFilter = {}) {
    let query = supabase_1.default
        .getClient()
        .from("invitations")
        .select("id, email, team_id, role, status, created_at", { count: "exact" })
        .eq("team_id", team_id)
        .eq("is_team_member_active", true)
        .order("created_at", { ascending: false });
    if (search) {
        query = query.ilike("email", `%${search}%`);
    }
    if (Object.keys(memberFilter).length) {
        query = query.eq("email", memberFilter.email);
    }
    const { data: allData, count, error } = yield query;
    if (error) {
        throw new erroHandler_1.AppError(error.message, 500);
    }
    const start = (pageNumber - 1) * limitNumber;
    const end = start + limitNumber;
    const paginatedData = allData.slice(start, end);
    return { data: paginatedData, count };
});
exports.fetchAllTeamMembers = fetchAllTeamMembers;
function deactivateTeamMember(membership_id, userId) {
    return __awaiter(this, void 0, void 0, function* () {
        const { data: membershipData, error: fetchError } = yield supabase_1.default
            .getClient()
            .from("invitations")
            .select("*")
            .eq("id", membership_id === null || membership_id === void 0 ? void 0 : membership_id.id)
            .single();
        if (fetchError || !membershipData) {
            throw new erroHandler_1.AppError(constants_1.MESSEGES.TEAM_MEMBER_NOT_FOUND, 404);
        }
        const teamData = yield (0, exports.fetchTeamById)(membershipData.team_id);
        if (!teamData || userId !== (teamData === null || teamData === void 0 ? void 0 : teamData.data.owner_id)) {
            throw new erroHandler_1.AppError(constants_1.MESSEGES.PERMISSION_DENIED, 403);
        }
        const { data, error: deleteError } = yield supabase_1.default
            .getClient()
            .from("invitations")
            .delete()
            .eq("id", membership_id === null || membership_id === void 0 ? void 0 : membership_id.id)
            .single();
        if (deleteError) {
            throw new erroHandler_1.AppError(deleteError.message, 500);
        }
        const { data: deleteUserData, error: deleteUserError } = yield supabase_1.default
            .getClient()
            .from("users")
            .delete()
            .eq("email", membershipData.email)
            .single();
        if (deleteUserError) {
            throw new erroHandler_1.AppError(deleteUserError.message, 500);
        }
        return data;
    });
}
function deactivateTeam(team_id, userId) {
    return __awaiter(this, void 0, void 0, function* () {
        const { data: teamData, error: fetchTeamError } = yield supabase_1.default
            .getClient()
            .from("teams")
            .select("*")
            .eq("id", team_id)
            .single();
        if (fetchTeamError || !teamData) {
            throw new erroHandler_1.AppError(constants_1.MESSEGES.TEAM_NOT_FOUND, 404);
        }
        const { error: deleteTeamMembersError } = yield supabase_1.default
            .getClient()
            .from("invitations")
            .delete()
            .eq("team_id", team_id);
        if (deleteTeamMembersError) {
            throw new erroHandler_1.AppError(constants_1.MESSEGES.ERROR, 500);
        }
        const { error: deleteTeamError } = yield supabase_1.default
            .getClient()
            .from("teams")
            .delete()
            .eq("id", team_id);
        if (deleteTeamError) {
            throw new erroHandler_1.AppError(deleteTeamError.message, 500);
        }
        return {
            message: constants_1.MESSEGES.SUCCESS,
        };
    });
}
