import Joi from "joi";

export const createOrganizationSchema = Joi.object({
    name: Joi.string().min(3).max(255).required(),
    description: Joi.string().max(1500).optional().allow(""),
    phone: Joi.string().max(20).optional().allow(""),
    email: Joi.string().email().optional().allow(""),

});