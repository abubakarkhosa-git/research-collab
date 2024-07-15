import { SupabaseClient } from "@supabase/supabase-js";
import { AppError } from "../../utils/erroHandler";

export const createTeam = async (
    supabase: SupabaseClient,
    name: string,
    description: string,
    userId: string
) => {
    const { data, error } = await supabase
        .from("teams")
        .insert({
            name,
            description,
            owner_id: userId,
            created_at: new Date(),
            updated_at: new Date(),
        })
        .select()
        .single();

    if (error) {
        throw new AppError(error.message, 500);
    }

    return data;
};

export async function isTeamNameUnique(supabase: SupabaseClient, name: string): Promise<boolean> {
    try {
        const response: any = await supabase
            .from('teams')
            .select('*')
            .eq('name', name)
            .single()
        return response?.data?.name;
    } catch (error) {
        console.error("Error checking team name uniqueness:", error);
        throw new Error("Error checking team name uniqueness");
    }
}

export const updateTeam = async (
    supabase: SupabaseClient,
    team_id: string,
    name: string,
    description: string
) => {
    const { data, error } = await supabase
        .from("teams")
        .update({ name, description, updated_at: new Date() })
        .eq("id", team_id)
        .select()
        .single();

    if (error) {
        throw new AppError(error.message, 500);
    }

    return data;
};

export const fetchTeamById = async (
    supabase: SupabaseClient,
    team_id: string
) => {
    try {
        const { data } = await supabase
            .from("teams")
            .select("*")
            .eq("id", team_id)
            .single()
        return data;
    } catch (error) {
        throw new Error("Error checking team name uniqueness");
    }
};

export const sendInvitation = async (
    supabase: SupabaseClient,
    team_id: string,
    email: string,
    resetToken: string,
    tokenExpiry: Date,
    role:string
) => {
    if (!["team_owner", "team_member"].includes(role)) {
        throw new AppError("Invalid role specified.", 400);
    }

    const { data: existingMemberships, error: checkError } = await supabase
        .from("team_memberships")
        .select("*")
        .eq("team_id", team_id)
        .eq("email", email);

    if (checkError) {
        throw new AppError(checkError.message, 500);
    }

    if (existingMemberships.length > 0) {
        throw new AppError("User is already a member of this team.", 400);
    }

    const { data, error } = await supabase
        .from("invitations")
        .insert([
            {
                team_id,
                email,
                status: "pending",
                invited_at: new Date(),
                reset_token: resetToken,
                token_expiry: tokenExpiry,
                role:role
            },
        ])
        .single();

    if (error) {
        throw new AppError(error.message, 500);
    }

    return data;
};

export const verifyInvitation = async (
    supabase: SupabaseClient,
    token: any
) => {
    try {
        const { data, error, status } = await supabase
            .from("invitations")
            .select("*")
            .eq("reset_token", token?.token)
            .single();
        if (error) {
            if (status === 404) {
                throw new AppError('Invitation not found.', 404);
            } else {
                throw new AppError(`Database error: ${error.message}`, 500);
            }
        }

        if (!data) {
            throw new AppError('No invitation data returned.', 404);
        }

        return data;

    } catch (err) {
        console.error('Error verifying invitation:', err);
        throw new AppError(`Error verifying invitation: ${err.message}`, err.statusCode || 500);
    }
};

export const updateInvitationStatus = async (
    supabase: SupabaseClient,
    invitationId: string
) => {
    const { data, error } = await supabase
        .from("invitations")
        .update({ status: "active", accepted_at: new Date() })
        .eq("id", invitationId)
        .single();

    if (error) {
        throw new AppError(error.message, 500);
    }

    return data;
};

export async function createTeamMembership(supabase: SupabaseClient, team_id: string, email: string, role: string) {

    if (!["team_owner", "team_member"].includes(role)) {
        throw new AppError("Invalid role specified.", 400);
    }

    const { data: existingMemberships, error: checkError } = await supabase
        .from("team_memberships")
        .select("*")
        .eq("team_id", team_id)
        .eq("email", email);

    if (checkError) {
        throw new AppError(checkError.message, 500);
    }

    if (existingMemberships.length > 0) {
        throw new AppError("User is already a member of this team.", 400);
    }

    const { data, error: insertError } = await supabase
        .from("team_memberships")
        .insert({
            team_id,
            email,
            role,
            is_team_member_active: "true",
            invited_at: new Date(),
        })
        .single();

    if (insertError) {
        throw new AppError(insertError.message, 500);
    }

    return data;
}

export const fetchAllTeams = async (supabase: SupabaseClient, page: number, limit: number) => {
    const from = (page - 1) * limit;
    const to = page * limit - 1;

    const { data, error, count } = await supabase
        .from('teams')
        .select('*', { count: 'exact' })
        .filter('is_team_active', 'eq', true)
        .range(from, to);

    if (error) throw error;

    return { data, count };
}

export const fetchAllTeamMembers = async (supabase: SupabaseClient, team_id: string, page: number, limit: number) => {
    const from = (page - 1) * limit;
    const to = page * limit - 1;

    const { data, error, count } = await supabase
        .from('team_memberships')
        .select('*', { count: 'exact' })
        .eq('team_id', team_id)
        .eq('is_team_member_active', true)
        .range(from, to);

    return { data, count, error };
}

export async function deactivateTeamMember(supabase: SupabaseClient, membership_id: any, userId: string) {
    const { data: membershipData, error: fetchError } = await supabase
        .from("team_memberships")
        .select("*")
        .eq("id", membership_id?.id)
        .single();
    if (fetchError || !membershipData) {
        throw new AppError("This team have not specifice member found with this id.", 404);
    }

    const teamData = await fetchTeamById(supabase, membershipData.team_id);

    if (!teamData || userId !== teamData.owner_id) {
        throw new AppError("Permission denied. Only the team owner can deactivate team members.", 403);
    }
    const { data, error: updateError } = await supabase
        .from("team_memberships")
        .update({ is_team_member_active: "false" })
        .eq("id", membership_id?.id)
        .single();

    if (updateError) {
        throw new AppError(updateError.message, 500);
    }

    return data;
}

export async function deactivateTeam(supabase: SupabaseClient, team_id: string, userId: string) {
    const { data: teamData, error: fetchTeamError } = await supabase
        .from("teams")
        .select("*")
        .eq("id", team_id)
        .single();

    if (fetchTeamError || !teamData) {
        throw new AppError("Team not found.", 404);
    }

    const { data, error: updateError } = await supabase
        .from("teams")
        .update({ is_team_active: "false" })
        .eq("id ", team_id);

    if (updateError) {
        throw new AppError(updateError.message, 500);
    }

    return data;
}