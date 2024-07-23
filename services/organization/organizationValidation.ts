import Joi from "joi";


export const validateSubscriptionPlan = (data) => {
    const Schema = Joi.object({
      userId: Joi.string().required(),
      subscriptionPlan: Joi.string().valid("free", "6 month", "1 year"),
    })
  
    const result = Schema.validate(data)
    return {
      error: result?.error,
      msg: result?.error?.details[0]?.message,
    }
  }

export const createOrganizationSchema = Joi.object({
    name: Joi.string().min(3).max(100).required(),
    description: Joi.string().max(1500).optional().allow(""),
    phone: Joi.string().max(20).optional().allow(""),
    email: Joi.string().email().optional().allow(""),

});
export const updateOrganizationSchema = Joi.object({
    organizationId:Joi.number().required(),
    name: Joi.string().min(3).max(30).required(),
    description: Joi.string().max(500).optional().allow(""),
    phone: Joi.string().min(10).max(15).optional().allow(""),
    email: Joi.string().email().optional().allow(""),
  });