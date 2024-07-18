import { SupabaseClient } from "@supabase/supabase-js";
import { AppError } from "../../utils/erroHandler";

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
