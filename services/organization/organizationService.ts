import { SupabaseClient } from "@supabase/supabase-js";
import { AppError } from "../../utils/erroHandler";

interface Organization {
  name: string;
  description?: string;
  phone?: string;
  email: string;
  userId: string;
}


export const getUserById = async (supabase: SupabaseClient, userId: string) => {
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('id', userId)
    .single();

    if (error && error.code === 'PGRST116') {
      throw new AppError('User not found', 404);
    }

  return data;
};

export const updateUserSubscription = async (supabase: SupabaseClient, userId: string, updateData: any) => {
  const { data, error } = await supabase
    .from('Subscriptions')
    .update(updateData)
    .eq('user_id', userId)
    .select();

  if (error) {
    throw new AppError(error.message, 500);
  }
  return data;
};

export const setUserSubscriptionTime = async (subscriptionPlan: string) => {
  const now = new Date();
  let endDate = new Date(now);

  if (subscriptionPlan === 'free') {
    endDate.setDate(now.getDate() + 14); 
  } else if (subscriptionPlan === '6 month') {
    endDate.setMonth(now.getMonth() + 6); 
  } else if (subscriptionPlan === '1 year') {
    endDate.setFullYear(now.getFullYear() + 1); 
  } else {
    throw new Error('Invalid subscription plan');
  }
  return {
    billingCycleStartDate: now.toISOString(),
    billingCycleEndDate: endDate.toISOString(),
  };
};
export const updateUserInUsersTable = async (supabase: SupabaseClient, userId: string, updateData: any) => {
  const { data, error } = await supabase
    .from('users')  
    .update(updateData)
    .eq('id', userId)
    .select();

  if (error) {
    throw new AppError(error.message, 500);
  }

  return data;
};

export const getCurrentUserSubscription = async (supabase: SupabaseClient, userId: string) => {
  const { data, error } = await supabase
    .from('Subscriptions')
    .select('*')
    .eq('user_id', userId)
    .single();  
    if (error && error.code === 'PGRST116') {
      throw new AppError('This user Dont Subscribe any plan', 404);
    }
  if (error) {
    throw new AppError(error.message, 500);
  }

  return data;
};

export const getSubscriptionLimits = (subscriptionPlan) => {
  switch (subscriptionPlan) {
    case 'free':
      return { numberOfUploads: 10, numberOfAILimits: 5 };
    case '6 month':
      return { numberOfUploads: 100, numberOfAILimits: 50 };
    case '1 year':
      return { numberOfUploads: 200, numberOfAILimits: 100 };
    default:
      throw new Error('Invalid subscription plan');
  }
};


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


export async function deleteOrganizationService(supabase: SupabaseClient, organizationId: string) {

  const { data: teams, error: teamError } = await supabase
    .from('teams')
    .select('id')
    .eq('organization_id', organizationId);


  if (teamError) {
    throw new Error(`Error fetching teams: ${teamError.message}`);
  }

  if (teams && teams.length > 0) {
    const teamIds = teams.map(team => team.id);

    const { error: teamMembersError } = await supabase
      .from('invitations')
      .delete()
      .in('team_id', teamIds);

    if (teamMembersError) {
      throw new Error(`Error deleting team members: ${teamMembersError.message}`);
    }


    const { error: teamsError } = await supabase
      .from('teams')
      .delete()
      .in('id', teamIds);

    if (teamsError) {
      throw new Error(`Error deleting teams: ${teamsError.message}`);
    }
  }


  const { error: organizationError } = await supabase
    .from('organizations')
    .delete()
    .eq('id', organizationId);

  if (organizationError) {
    throw new Error(`Error deleting organization: ${organizationError.message}`);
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
