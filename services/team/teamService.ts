import { SupabaseClient } from "@supabase/supabase-js";
import { AppError } from "../../utils/erroHandler";
import { log } from "console";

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

        const response: any = await supabase
            .from('teams')
            .select('*')
            .eq('name', name)
            .single()
        return response?.data?.name;
   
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

    if (!data) {
        throw new Error("The Team You are Trying to find does not Exist");
    }

    if (error) {
        throw new AppError(error.message, 500);
    }

    return data;
};

export const fetchTeamById = async (
    supabase: SupabaseClient,
    team_id: string
) => {
    return await supabase
        .from("teams")
        .select("*")
        .eq("id", team_id)
        .single()
};

export const createInviteUser = async (
    supabase: SupabaseClient,
    team_id: string,
    email: string,
    resetToken: string,
    tokenExpiry: Date,
    role: string
) => {
    const { data: existingMemberships, error: checkError } = await supabase
        .from("invitations")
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
                role: role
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

        if (data?.reset_token === null) {
            throw new AppError('Unauthorized authentication', 404);
        }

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


export const updateTeamMemberRole = async (
    supabase: SupabaseClient,
    team_id: string,
    email: string,
    new_role: string
  ) => {
    // Check if the team member exists
    const { data: existingMember, error: fetchError } = await supabase
      .from('invitations')
      .select('*')
      .eq('team_id', team_id)
      .eq('email', email)
      .single();
  
    if (fetchError || !existingMember) {
      throw new AppError('Team member not found.', 404);
    }
  
    // Update the team member's role
    const { data, error } = await supabase
      .from('invitations')
      .update({ role: new_role })
      .eq('team_id', team_id)
      .eq('email', email)
      .single();
  
    if (error) {
      throw new AppError(error.message, 500);
    }
  
    return data;
  };

export const updateInvitationStatus = async (
    supabase: SupabaseClient,
    invitationId: string
) => {
    const { data, error } = await supabase
        .from("invitations")
        .update({ is_team_member_active: true, reset_token: null, status: 'active', accepted_at: new Date() })
        .eq("id", invitationId)
        .single();

    if (error) {
        throw new AppError(error.message, 500);
    }

    return data;
};

export async function getTeamMembership(supabase: SupabaseClient, team_id: string, email: string) {
    const { data, error } = await supabase
        .from("invitations")
        .select("*")
        .eq("email", email)
        .eq("team_id", team_id)
        .single();

    if (error) {
        throw new AppError(error.message, 500);
    }

    return data;
}


export const fetchAllTeams = async (supabase: any, pageNumber: number, limitNumber: number, search: string) => {
   
    
    let query = supabase
        .from('teams')
        .select('*', { count: 'exact' });
 
    if (search) {
        query = query.ilike('name', `%${search}%`);
    }
 
    const { data: allData, count, error } = await query;

    if (error) {
        throw new AppError(error.message, 500);
    }

    allData.sort((a: any, b: any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

   
    const start = (pageNumber - 1) * limitNumber;
    const end = start + limitNumber;
    const paginatedData = allData.slice(start, end);

    return { data: paginatedData, count };
};


export const fetchAllTeamMembers = async (supabase: any, team_id: string, pageNumber: number, limitNumber: number, search: string) => {

    let query = supabase
        .from('invitations')
        .select('id, email, team_id, role, status, created_at, is_team_member_active', { count: 'exact' })
        .eq('team_id', team_id);

        
    if (search) {
        query = query.ilike('email', `%${search}%`);
    }

    
    
    const { data: allData, count, error } = await query;

    if (error) {
        throw new AppError(error.message, 500);
    }

    
    allData.sort((a: any, b: any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());


    const start = (pageNumber - 1) * limitNumber;
    const end = start + limitNumber;
    const paginatedData = allData.slice(start, end);

    return { data: paginatedData, count };
};

export async function deactivateTeamMember(supabase: SupabaseClient, membership_id: any, userId: string) {
    const { data: membershipData, error: fetchError } = await supabase
        .from("invitations")
        .select("*")
        .eq("id", membership_id?.id)
        .single();

    if (fetchError || !membershipData) {
        throw new AppError("This team have not specifice member found with this id.", 404);
    }

    if (!membershipData?.is_team_member_active) {
        throw new AppError("Team member is already Disabled.", 404);
    }
    const teamData = await fetchTeamById(supabase, membershipData.team_id);

    if (!teamData || userId !== teamData?.data.owner_id) {
        throw new AppError("Permission denied. Only the team owner can deactivate team members.", 403);
    }

    const { data, error: updateError } = await supabase
        .from("invitations")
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

  
    if (!teamData.is_team_active) {
        throw new AppError("Team is already deleted.", 404);
    }

   
    const { error: deleteTeamMembersError } = await supabase
        .from("invitations")
        .delete()
        .eq("team_id", team_id);

    if (deleteTeamMembersError) {
        throw new AppError("Error deleting team members.", 500);
    }

    const { error: deleteTeamError } = await supabase
        .from("teams")
        .delete()
        .eq("id", team_id);

    if (deleteTeamError) {
        throw new AppError(deleteTeamError.message, 500);
    }

    return {
        message: "Team and all associated members deleted successfully."
    };
}