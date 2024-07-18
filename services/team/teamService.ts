import { SupabaseClient } from "@supabase/supabase-js";
import { AppError } from "../../utils/erroHandler";
import { MESSEGES } from "../../constants";
 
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
    
        if(response?.error?.code==="PGRST116"){
            return true
        }
       

    return response?.data?.name ? false :true;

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
        throw new Error(MESSEGES.TEAM_NOT_FOUND);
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
        throw new AppError(MESSEGES.ALREADY_TEAM_MEMBERS, 400);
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

    const { data, error, status } = await supabase
        .from("invitations")
        .select("*")
        .eq("reset_token", token?.token)
        .single();

    if (data?.reset_token === null) {
        throw new AppError(MESSEGES.USER_UNAUTHORIZED, 404);
    }

    if (!data) {
        throw new AppError(MESSEGES.USER_UNAUTHORIZED, 404);
    }
    return data;

};


export const updateTeamMemberRole = async (
    supabase: SupabaseClient,
    team_id: string,
    member_id: number,
    new_role: string
) => {

 
    
    const { data: existingMember, error: fetchError } = await supabase
        .from('invitations')
        .select('*')
        .eq('team_id', team_id)
        .eq('id', member_id)
        .single();


    if (fetchError || !existingMember) {
        throw new AppError(MESSEGES.TEAM_NOT_FOUND, 404);
    }

    const { data, error } = await supabase
        .from('invitations')
        .update({ role: new_role })
        .eq('team_id', team_id)
        .eq('id', member_id)
        .select('id, email, team_id, role, status, created_at')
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
        .update({ reset_token: null, status: 'active', accepted_at: new Date() })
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
    console.log('fetchAllTeams called with:', { pageNumber, limitNumber, search });

    let query = supabase
        .from('teams')
        .select('*', { count: 'exact' })
        .order('created_at', { ascending: false });

    if (search) {
        query = query.ilike('name', `%${search}%`);
    }

    const { data: allData, count, error } = await query;

    if (error) {
        console.error('Supabase query error:', error);
        throw new AppError(error.message, 500);
    }

    console.log('Fetched data:', allData); // Debugging line to verify fetched data

    if (!allData) {
        console.error('No data fetched');
        return { data: [], count: 0 };
    }

    const start = (pageNumber - 1) * limitNumber;
    const end = start + limitNumber;
    const paginatedData = allData.slice(start, end);

    console.log('Paginated data:', paginatedData); // Debugging line to verify pagination

    return { data: paginatedData, count };
};


export const fetchAllTeamMembers = async (supabase: any, team_id: string, pageNumber: number, limitNumber: number, search: string) => {

    let query = supabase
        .from('invitations')
        .select('id, email, team_id, role, status, created_at', { count: 'exact' })
        .eq('team_id', team_id)
        .order('created_at', { ascending: false });


    if (search) {
        query = query.ilike('email', `%${search}%`);
    }



    const { data: allData, count, error } = await query;

    if (error) {
        throw new AppError(error.message, 500);
    }


    // allData.sort((a: any, b: any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());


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
        throw new AppError(MESSEGES.TEAM_MEMBER_NOT_FOUND, 404);
    }

    const teamData = await fetchTeamById(supabase, membershipData.team_id);

    if (!teamData || userId !== teamData?.data.owner_id) {
        throw new AppError(
            MESSEGES.PERMISSION_DENIED
            , 403);
    }


    const { data, error: deleteError } = await supabase
        .from("invitations")
        .delete()
        .eq("id", membership_id?.id)
        .single();

    if (deleteError) {
        throw new AppError(deleteError.message, 500);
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
        throw new AppError(

            MESSEGES.TEAM_NOT_FOUND, 404);
    }


    const { error: deleteTeamMembersError } = await supabase
        .from("invitations")
        .delete()
        .eq("team_id", team_id);

    if (deleteTeamMembersError) {
        throw new AppError(MESSEGES.ERROR, 500);
    }

    const { error: deleteTeamError } = await supabase
        .from("teams")
        .delete()
        .eq("id", team_id);

    if (deleteTeamError) {
        throw new AppError(deleteTeamError.message, 500);
    }

    return {
        message:
            MESSEGES.SUCCESS

    };
}