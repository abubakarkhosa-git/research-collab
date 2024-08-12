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
exports.createOrganizationService = void 0;
exports.getOrganizationService = getOrganizationService;
exports.getAllOrganization = getAllOrganization;
exports.isOrganizationExists = isOrganizationExists;
exports.isOrganizationNameUnique = isOrganizationNameUnique;
exports.isUpdateOrganizationNameUnique = isUpdateOrganizationNameUnique;
exports.deleteOrganizationService = deleteOrganizationService;
exports.updateOrganizationService = updateOrganizationService;
exports.getAllNotificationById = getAllNotificationById;
exports.getOrganizationsForMember = getOrganizationsForMember;
const erroHandler_1 = require("../../utils/erroHandler");
const supabase_1 = __importDefault(require("../db/supabase"));
const createOrganizationService = (organization) => __awaiter(void 0, void 0, void 0, function* () {
    const { data, error } = yield supabase_1.default.getClient()
        .from('organizations')
        .insert([
        {
            name: organization.name,
            description: organization.description,
            phone: organization.phone,
            email: organization.email,
            owner_id: organization.userId,
        }
    ])
        .select();
    if (error) {
        throw new erroHandler_1.AppError(error.message, 500);
    }
    return data;
});
exports.createOrganizationService = createOrganizationService;
function getOrganizationService(column, value) {
    return __awaiter(this, void 0, void 0, function* () {
        const { data, error } = yield supabase_1.default.getClient()
            .from('organizations')
            .select('*')
            .eq(column, value)
            .single();
        if (error)
            return null;
        return data;
    });
}
function getAllOrganization(column, value) {
    return __awaiter(this, void 0, void 0, function* () {
        const { data, error } = yield supabase_1.default.getClient()
            .from('organizations')
            .select('*')
            .eq(column, value);
        if (error)
            return null;
        return data;
    });
}
function isOrganizationExists(userId) {
    return __awaiter(this, void 0, void 0, function* () {
        const { data, error } = yield supabase_1.default.getClient()
            .from('organizations')
            .select('*')
            .eq('owner_id', userId)
            .single();
        if (error)
            return false;
        return !!data;
    });
}
function isOrganizationNameUnique(name) {
    return __awaiter(this, void 0, void 0, function* () {
        const { data, error } = yield supabase_1.default.getClient()
            .from('organizations')
            .select('*')
            .eq('name', name)
            .single();
        if (error && error.code === 'PGRST116') {
            return true;
        }
        return !data;
    });
}
function isUpdateOrganizationNameUnique(name, organizationId) {
    return __awaiter(this, void 0, void 0, function* () {
        let query = supabase_1.default.getClient()
            .from('organizations')
            .select('id')
            .eq('name', name);
        if (organizationId) {
            query = query.neq('id', organizationId);
        }
        const { data, error } = yield query;
        if (error) {
            throw new erroHandler_1.AppError(error.message, 400);
        }
        return data.length === 0;
    });
}
function deleteOrganizationService(organizationId) {
    return __awaiter(this, void 0, void 0, function* () {
        const { data: teams, error: teamError } = yield supabase_1.default.getClient()
            .from('teams')
            .select('id')
            .eq('organization_id', organizationId);
        if (teamError) {
            throw new Error(`Error fetching teams: ${teamError.message}`);
        }
        if (teams && teams.length > 0) {
            const teamIds = teams.map(team => team.id);
            const { error: teamMembersError } = yield supabase_1.default.getClient()
                .from('invitations')
                .delete()
                .in('team_id', teamIds);
            if (teamMembersError) {
                throw new Error(`Error deleting team members: ${teamMembersError.message}`);
            }
            const { error: teamsError } = yield supabase_1.default.getClient()
                .from('teams')
                .delete()
                .in('id', teamIds);
            if (teamsError) {
                throw new Error(`Error deleting teams: ${teamsError.message}`);
            }
        }
        const { error: organizationError } = yield supabase_1.default.getClient()
            .from('organizations')
            .delete()
            .eq('id', organizationId);
        if (organizationError) {
            throw new Error(`Error deleting organization: ${organizationError.message}`);
        }
    });
}
function updateOrganizationService(organizationId, updates) {
    return __awaiter(this, void 0, void 0, function* () {
        const { data, error } = yield supabase_1.default.getClient()
            .from('organizations')
            .update(updates)
            .eq('id', organizationId)
            .select();
        if (error) {
            throw new erroHandler_1.AppError(error.message, 400);
        }
        return data;
    });
}
function getAllNotificationById(owner_email, pageNumber, limitNumber) {
    return __awaiter(this, void 0, void 0, function* () {
        let query = supabase_1.default.getClient()
            .from('notification')
            .select('*', { count: 'exact' })
            .eq('owner_email', owner_email)
            .order('created_at', { ascending: false });
        const { data: allData, count, error } = yield query;
        if (error) {
            throw new erroHandler_1.AppError(error.message, 500);
        }
        const start = (pageNumber - 1) * limitNumber;
        const end = start + limitNumber;
        const paginatedData = allData.slice(start, end);
        return { data: paginatedData, count };
    });
}
function getOrganizationsForMember(memberId) {
    return __awaiter(this, void 0, void 0, function* () {
        const { data: memberTeams, error: memberTeamsError } = yield supabase_1.default.getClient()
            .from('invitations')
            .select('team_id')
            .eq('memberId', memberId);
        if (memberTeamsError) {
            console.error('Error fetching member teams:', memberTeamsError);
            return null;
        }
        const teamIds = memberTeams.map((team) => team.team_id);
        if (teamIds.length === 0) {
            return [];
        }
        const { data: teams, error: teamsError } = yield supabase_1.default.getClient()
            .from('teams')
            .select('organization_id')
            .in('id', teamIds);
        if (teamsError) {
            console.error('Error fetching teams:', teamsError);
            return null;
        }
        const organizationIds = teams.map((team) => team.organization_id);
        if (organizationIds.length === 0) {
            return [];
        }
        const { data: organizations, error: organizationsError } = yield supabase_1.default.getClient()
            .from('organizations')
            .select('*')
            .in('id', organizationIds);
        if (organizationsError) {
            console.error('Error fetching organizations:', organizationsError);
            return null;
        }
        return organizations;
    });
}
