import { NextFunction, Request, Response } from "express";
import { SupabaseClient } from "@supabase/supabase-js";
import { AppError, handleError } from "../../utils/erroHandler";
import { createOrganizationSchema, updateOrganizationSchema, validateSubscriptionPlan } from "../../services/organization/organizationValidation";
import { createOrganizationService, deleteOrganizationService, getAllOrganization, getOrganizationService, getUserById, isOrganizationExists, isOrganizationNameUnique, isUpdateOrganizationNameUnique, setUserSubscriptionTime, updateOrganizationService, updateUserSubscription } from "../../services/organization/organizationService";
import { MESSEGES } from "../../constants/index";
import Joi from "joi";

class OrganizationController {
  private supabase: SupabaseClient;

  constructor(supabase: SupabaseClient) {
    this.supabase = supabase;
  }

  private validate(schema: Joi.ObjectSchema, data: any) {
    const { error } = schema.validate(data);
    if (error) {
      throw new AppError(error.details[0].message, 400);
    }
  }


  async updateUserSubscriptionPlan(req: Request, res: Response, next: NextFunction) {
    try {
      const { userId, subscriptionPlan } = req.body;

     
      const validationResult = validateSubscriptionPlan(req.body);
      if (validationResult?.error) {
        return next(new AppError(validationResult.error.message, 400));
      }
            const user = await getUserById(this.supabase, userId);   
      if (!user) {
        throw new AppError(MESSEGES.USER_DOES_NOT_EXIST, 400);
      }

      if (subscriptionPlan === 'free' && user.subscription_plan === 'free') {
        throw new AppError(MESSEGES.USER_SUBSCRIPTION_PLAN, 400);
      }
      const userSubscriptionTime = await setUserSubscriptionTime(subscriptionPlan);

    
      const updatedUser = await updateUserSubscription(this.supabase, userId, {
        subscription_plan: subscriptionPlan,
        is_user_plan_active: true,
        subscription_start: userSubscriptionTime.subscriptionDate,
      subscription_end: userSubscriptionTime.expirySubscriptionDate,
      });

      return res.status(200).send({
        isSuccess: true,
        message: MESSEGES.SUBSCRIPTION_PLAN_SUCCESSFULL,
        data: {
          userSubscriptionTime,
          updatedUser,
        },
      });
    } catch (error) {
      const { statusCode, message } = handleError(error);
      return res.status(statusCode).json({ isSuccess: false, message });
    }
  }

  async createOrganization(req: any, res: Response) {
    try {
      this.validate(createOrganizationSchema, req.body);

      const { name, description, phone, email } = req.body;
      const user = req.user;

      if (!user) {
        throw new AppError(MESSEGES.USER_UNAUTHORIZED, 401);
      }
    
      const userHasOrganization = await isOrganizationExists(this.supabase, user.id);
      
      if (userHasOrganization) {
        throw new AppError(MESSEGES.ORGANIZATION_ALREADY_EXISTS, 400);
      }

      const isUniqueName = await isOrganizationNameUnique(this.supabase, name);
      if (!isUniqueName) {
        throw new AppError(MESSEGES.ALREADY_ORGANIZATION_NAME, 400);
      }

      const data = await createOrganizationService(this.supabase, {
        name,
        description,
        phone,
        email,
        userId: user.id,
      });

      return res.status(201).json({
        isSuccess: true,
        message: MESSEGES.ORGANIZATION_CREATED,
        organization: data,
      });
    } catch (error) {
      const { statusCode, message } = handleError(error);
      return res.status(statusCode).json({ isSuccess: false, message });
    }
  }

  async  getOrganization(req: any, res: Response) {
    try {
  
      const user = req.user;
  
      if (!user) {
        throw new AppError(MESSEGES.USER_UNAUTHORIZED, 401);
      }
  
      const userId = user.id;
      
      const organizations = await getAllOrganization(this.supabase, "owner_id", userId);
  
      return res.status(200).json({
        isSuccess: true,
        organizations,
      });
    } catch (error) {
      const { statusCode, message } = handleError(error);
      return res.status(statusCode).json({ isSuccess: false, message });
    }
  }
  
  async deleteOrganization(req: Request, res: Response) {
    try {
      const { organizationId } = req.params;

      const organization = await getOrganizationService(this.supabase, "id", organizationId);
      if (!organization) {
        throw new AppError(MESSEGES.ORGANIZATION_NOT_FOUND, 404);
      }

      await deleteOrganizationService(this.supabase, organizationId);

      return res.status(200).json({
        isSuccess: true,
        message: MESSEGES.ORGANIZATION_DELETED,
      });
    } catch (error) {
      const { statusCode, message } = handleError(error);
      return res.status(statusCode).json({ isSuccess: false, message });
    }
  }

  async updateOrganization(req: Request, res: Response) {
    try {
      this.validate(updateOrganizationSchema, req.body);

      const {organizationId , name, description } = req.body;

      if(!organizationId){
        throw new AppError(MESSEGES.ORGANIZATION_NOT_FOUND, 404);
      }
      const organization = await getOrganizationService(this.supabase, "id", organizationId);

      if (!organization) {
        throw new AppError(MESSEGES.ORGANIZATION_NOT_FOUND, 404);
      }

      const isUniqueName = await isUpdateOrganizationNameUnique(this.supabase, name, organizationId);
      if (!isUniqueName) {
        throw new AppError(MESSEGES.ALREADY_ORGANIZATION_NAME, 400);
      }

      const updatedOrganization = await updateOrganizationService(this.supabase, organizationId, {
        name,
        description
      });

      return res.status(200).json({
        isSuccess: true,
        message: MESSEGES.ORGANIZATION_UPDATED,
        organization: updatedOrganization,
      });
    } catch (error) {
      const { statusCode, message } = handleError(error);
      return res.status(statusCode).json({ isSuccess: false, message });
    }
  }


}


export default OrganizationController;
