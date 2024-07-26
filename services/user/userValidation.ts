import Joi from "joi";

export const signUpSchema = Joi.object({
  firstName: Joi.string().min(3).max(30).required().label('First Name'),
  lastName: Joi.string().min(3).max(30).required().label('Last Name'),
  email: Joi.string().email().required().label('Email'),
  password: Joi.string().min(8).max(30).required().label('Password'),
});

export const signInSchema = Joi.object({
  email: Joi.string().email().required().label('Email'),
  password: Joi.string().min(8).max(30).required().label('Password'),
});

export const subscriptionPlanSchema = Joi.object({
  userId: Joi.string().required().label('User ID'),
  subscriptionPlan: Joi.string().valid("free", "monthly", "yearly").required().label('Subscription Plan'),
});

export const forgotPasswordSchema = Joi.object({
  email: Joi.string().email().required().label('Email'),
});

export const resetPasswordSchema = Joi.object({
  newPassword: Joi.string().min(6).required().label('New Password'),
});

export const changePasswordSchema = Joi.object({
  newPassword: Joi.string().min(8).max(30).required(),
password: Joi.string().min(8).max(30).required(),
});



export const ResendEmailSchema = Joi.object({
  email: Joi.string().email().required().label('Email'),
});