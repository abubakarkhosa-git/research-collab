
export const getCompanyByConditions = async (supabase:any,condition:any) => {
    const { data, error } = await supabase
        .from('company')
        .select('*')
        .match(condition)
        .single();

    if (error) throw new Error(error.message);
    return data;
};

export const getSubscriptionByConditions = async (supabase: any, model: string, condition: Object, removeFields = '') => {
  console.log(condition, 'condition');
  const { data, error } = await supabase
    .from(model)
    .select(removeFields ? `*` : `*`, { count: 'exact' })
    .match(condition)
    .single();

  if (error) {
    if (error.code === 'PGRST116') {
      return null;
    }
    console.log(error, 'error');
    throw new Error(error.message);
  }
  return data;
};

export const createSubscription = async (supabase:any,model:string, data:Object) => {
    const { data: subscriptionData, error } = await supabase
        .from(model)
        .insert(data).single();

    if (error) {
        throw new Error(error.message);
    }

    return subscriptionData;
};
export const updateCompanyStatus = async (supabase:any,model:string, companyId:string, status:Object) => {
    const { data, error } = await supabase
      .from(model) 
      .update({ status }) 
      .eq('id', companyId);
  
    if (error) {
      throw new Error(error.message);
    }
  
    return data;
  };
  export const updateSubscriptionStatus = async (supabase:any,model:string, subscriptionId:string, status:Object) => {
    const { data, error } = await supabase
      .from(model)
      .update({ status }) 
      .eq('id', subscriptionId); 
  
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