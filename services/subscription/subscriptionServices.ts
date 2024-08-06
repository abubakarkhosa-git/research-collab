
import supabase from "../db/supabase";


export const getSubscriptionByConditions = async ( model: string, condition: Object, removeFields = '') => {

  const { data, error } = await supabase.getClient()
    .from(model)
    .select(removeFields ? `*` : `*`, { count: 'exact' })
    .match(condition)
    .order('billingCycleEndDate', { ascending: false })
    .limit(1)

  if (error) {
    if (error.code === 'PGRST116') {
      return null;
    }
    // if (data.length === 0) {
    //   return {
    //     has_used_free_plan:false,
    //     subscriptionPlan: null,
    //     subscriptionStartDate: null,
    //     subscriptionEndDate: null,
    //   };
    // }
    console.log(error, 'error');
    throw new Error(error.message);
  }
  return data[0];
};

export const createSubscription = async (model:string, data:Object) => {
    const { data: subscriptionData, error } = await supabase.getClient()
        .from(model)
        .insert(data)
        .select('*')  
        .single();

    if (error) {
        throw new Error(error.message);
    }

    return subscriptionData;
};

  export const updateSubscriptionStatus = async (model:string, subscriptionId:string, dataUpdated:Object) => {
    const { data, error } = await supabase.getClient()
      .from(model)
      .update( dataUpdated ) 
      .select('*')
      .eq('id', subscriptionId)
      .single(); 
  
    if (error) {
      throw new Error(error.message);
    }
  
    return data; 
  };
