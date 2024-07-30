


export const getSubscriptionByConditions = async (supabase: any, model: string, condition: Object, removeFields = '') => {

  const { data, error } = await supabase
    .from(model)
    .select(removeFields ? `*` : `*`, { count: 'exact' })
    .match(condition)
    .order('billingCycleEndDate', { ascending: false })
    .limit(1)

  if (error) {
    if (error.code === 'PGRST116') {
      return null;
    }
    if (data.length === 0) {
      return {
        has_used_free_plan:false,
        subscriptionPlan: null,
        subscriptionStartDate: null,
        subscriptionEndDate: null,
      };
    }
    console.log(error, 'error');
    throw new Error(error.message);
  }
  return data[0];
};

export const createSubscription = async (supabase:any,model:string, data:Object) => {
    const { data: subscriptionData, error } = await supabase
        .from(model)
        .insert(data)
        .select('*')  
        .single();

    if (error) {
        throw new Error(error.message);
    }

    return subscriptionData;
};

  export const updateSubscriptionStatus = async (supabase:any,model:string, subscriptionId:string, dataUpdated:Object) => {
    const { data, error } = await supabase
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
  export const updateCompany = async (supabase:any,companyId:string, data:Object) => {
    const { data: updatedCompany, error } = await supabase
        .from('company')
        .update(data)
        .eq('id', companyId)
        .single();

    if (error) throw new Error(error.message);
    return updatedCompany;
};