import { NextFunction, Request, Response } from "express";
import { SupabaseClient } from "@supabase/supabase-js";
import { AppError, handleError } from "../../utils/erroHandler";
import { createOrganizationSchema, updateOrganizationSchema } from "../../services/organization/organizationValidation";
import { createOrganizationService, deleteOrganizationService, getAllOrganization, getOrganizationService, isOrganizationExists, isOrganizationNameUnique, isUpdateOrganizationNameUnique, updateOrganizationService,  } from "../../services/organization/organizationService";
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
      if(user.account_type==="member")
      {
         
      }
      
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
  
  async deleteOrganization(req: any, res: Response) {
    try {
      const { organizationId } = req.params;
      
      const userId = req.user?.id;
    
      

      const organization = await getOrganizationService(this.supabase, "id", organizationId);
      if (!organization) {
        throw new AppError(MESSEGES.ORGANIZATION_NOT_FOUND, 404);
      }
      if (organization.owner_id !== userId) {
        throw new AppError(MESSEGES.NOT_ORGANIZATION_OWNER, 403);
      }

     const respone= await deleteOrganizationService(this.supabase, organizationId);

      return res.status(200).json({
        isSuccess: true,
        message: MESSEGES.ORGANIZATION_DELETED, 
      });
    } catch (error) {
      const { statusCode, message } = handleError(error);
      return res.status(statusCode).json({ isSuccess: false, message });
    }
  }

  async updateOrganization(req: any, res: Response) {
    try {
      this.validate(updateOrganizationSchema, req.body);

      const {organizationId , name, description } = req.body;
      const userId = req.user?.id;

      if(!organizationId){
        throw new AppError(MESSEGES.ORGANIZATION_NOT_FOUND, 404);
      }
      const organization = await getOrganizationService(this.supabase, "id", organizationId);
      if (organization.owner_id !== userId) {
        throw new AppError(MESSEGES.NOT_ORGANIZATION_OWNER, 403);
      }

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
