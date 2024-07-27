import { SupabaseClient } from "@supabase/supabase-js";
import { AppError } from "../../utils/erroHandler";
import { MESSEGES } from "../../constants";

interface Organization {
  name: string;
  description?: string;
  phone?: string;
  email: string;
  userId: string;
}



export const createOrganizationService = async (supabase: SupabaseClient, organization: Organization) => {
  const { data, error } = await supabase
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
    throw new AppError(error.message, 500);
  }

  return data;
};




export async function getOrganizationService(supabase: SupabaseClient, column: string, value: string) {
  
  const { data, error } = await supabase
    .from('organizations')
    .select('*')
    .eq(column, value)
    .single();
    
  if (error) return null;
  return data;
}

export async function getAllOrganization(supabase: SupabaseClient, column: string, value: string) {
  
  const { data, error } = await supabase
    .from('organizations')
    .select('*')
    .eq(column, value);
    
  if (error) return null;
  return data;
}

export async function isOrganizationExists(supabase: SupabaseClient, userId: string) {
  const { data, error } = await supabase
    .from('organizations')
    .select('*')
    .eq('owner_id', userId)
    .single();

  if (error) return false;
  return !!data;
}

export async function isOrganizationNameUnique(supabase: SupabaseClient, name: string): Promise<boolean> {
  const { data, error } = await supabase
    .from('organizations')
    .select('*')
    .eq('name', name)
    .single();

  if (error && error.code === 'PGRST116') {

    return true;
  }

  return !data;
}

export async function isUpdateOrganizationNameUnique(supabase: SupabaseClient, name: string, organizationId?: string) {
  let query = supabase
    .from('organizations')
    .select('id')
    .eq('name', name);

  if (organizationId) {
    query = query.neq('id', organizationId);
  }

  const { data, error } = await query;
  if (error) {
    throw new AppError(error.message, 400);
  }

  return data.length === 0;
}


// export async function deleteOrganizationService(supabase: SupabaseClient, organizationId: string) {

//   const { data: teams, error: teamError } = await supabase
//     .from('teams')
//     .select('id')
//     .eq('organization_id', organizationId);


//   if (teamError) {
//     throw new Error(`Error fetching teams: ${teamError.message}`);
//   }

//   if (teams && teams.length > 0) {
//     const teamIds = teams.map(team => team.id);

//     const { error: teamMembersError } = await supabase
//       .from('invitations')
//       .delete()
//       .in('team_id', teamIds);

//     if (teamMembersError) {
//       throw new Error(`Error deleting team members: ${teamMembersError.message}`);
//     }


//     const { error: teamsError } = await supabase
//       .from('teams')
//       .delete()
//       .in('id', teamIds);

//     if (teamsError) {
//       throw new Error(`Error deleting teams: ${teamsError.message}`);
//     }
//   }


//   const { error: organizationError } = await supabase
//     .from('organizations')
//     .delete()
//     .eq('id', organizationId);

//   if (organizationError) {
//     throw new Error(`Error deleting organization: ${organizationError.message}`);
//   }
// }

export async function deleteOrganizationService(supabase: SupabaseClient, organizationId: string) {
  try {

      const { data: teams, error: teamError } = await supabase
          .from('teams')
          .select('id')
          .eq('organization_id', organizationId);

      if (teamError) {
          throw new AppError(`Error fetching teams: ${teamError.message}`, 500);
      }

      if (teams && teams.length > 0) {
          const teamIds = teams.map(team => team.id);

        
          const { error: teamMembersError } = await supabase
              .from('invitations')
              .update({ is_team_member_active: false })
              .in('team_id', teamIds);

          if (teamMembersError) {
              throw new AppError(`Error updating team members: ${teamMembersError.message}`, 500);
          }

          const { error: teamsError } = await supabase
              .from('teams')
              .update({ is_team_active: false })
              .in('id', teamIds);

          if (teamsError) {
              throw new AppError(`Error updating teams: ${teamsError.message}`, 500);
          }
      }

      const { data:organization, error: organizationError } = await supabase
          .from('organizations')
          .update({ is_active: false }) 
          .eq('id', organizationId);

      if (organizationError) {
          throw new AppError(`Error updating organization: ${organizationError.message}`, 500);
      }

      if(organization===null){
          throw new AppError(MESSEGES.ORGANIZATION_ALREADY_DELETED, 500);
      }
      return { message: MESSEGES.ORGANIZATION_DELETED }; 
  } catch (error) {
      if (error instanceof AppError) {
          throw error; 
      } else {
          throw new AppError(error.message, 500); 
      }
  }
}
export async function updateOrganizationService(supabase: SupabaseClient, organizationId: string, updates: any) {
  const { data, error } = await supabase
    .from('organizations')
    .update(updates)
    .eq('id', organizationId)
    .select();

  if (error) {
    throw new AppError(error.message, 400);
  }

  return data;
}
