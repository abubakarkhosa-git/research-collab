import { NextFunction, Request, Response } from "express";
import { SupabaseClient } from "@supabase/supabase-js";
import Joi from "joi";
import { AppError, handleError } from "../../utils/erroHandler";
import { MESSEGES } from "../../constants/index";
import { nanoid } from "nanoid";

import {
  createTeam,
  updateTeam,
  fetchTeamById,
  sendInvitation,
  verifyInvitation,
  updateInvitationStatus,
  fetchAllTeams,
  fetchAllTeamMembers,
  deactivateTeamMember,
  deactivateTeam,
  isTeamNameUnique,
  getTeamMembership,
} from "../../services/team/teamService";

import {
  createTeamSchema,
  updateTeamSchema,
  sendInvitationSchema,
  verifyInvitationSchema,
  getAllTeamMembersSchema,
  getAllTeamSchema,
} from "../../services/team/teamValidation";
import { sendVerificationEmail } from "../../utils/email";

class TeamController {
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

  async createTeam(req: any, res: Response) {
    try {
      this.validate(createTeamSchema, req.body);

      const { name, description } = req.body;
      const user = req.user;

      const { data: existingTeam, error: checkError } = await this.supabase
        .from("teams")
        .select("*")
        .eq("name", name)
        .single();

      console.log(existingTeam);

      if (checkError && checkError.code !== "PGRST116") {
        throw new AppError(checkError.message, 500);
      }

      if (existingTeam) {
        throw new AppError("Team name must be unique", 400);
      }

      if (!user) {
        throw new AppError("User not authenticated", 401);
      }

      const isUnique = await isTeamNameUnique(this.supabase, name);

      if (isUnique === name) {
        throw new AppError("This team name is already registered. Try using a different name.", 400);
      }
      const data = await createTeam(this.supabase, name, description, user.id);

      return res.status(201).json({
        isSuccess: true,
        message: MESSEGES.TEAM_CREATED,
        team: data,
      });
    } catch (error) {
      console.error("Error creating team:", error);
      const { statusCode, message } = handleError(error);
      return res.status(statusCode).json({ isSuccess: false, message });
    }
  }

  async updateTeam(req: any, res: Response) {
    try {
      this.validate(updateTeamSchema, req.body);

      const { name, description, team_id } = req.body;

      const response: any = await fetchTeamById(this.supabase, team_id);

      if (response?.name === name) {
        throw new AppError("This team name is already registered. Try using a different name.", 400);
      }
      const data = await updateTeam(this.supabase, team_id, name, description);

      return res.status(200).json({
        isSuccess: true,
        message: MESSEGES.TEAM_UPDATED,
        team: data,
      });
    } catch (error) {
      console.error("Error updating team:", error);
      const { statusCode, message } = handleError(error);
      return res.status(statusCode).json({ isSuccess: false, message });
    }
  }

  async sendInvitation(req: Request, res: Response,next:NextFunction) {
    try {

      this.validate(sendInvitationSchema, req.body);

      const { team_id, email, role } = req.body;

      // await fetchTeamById(this.supabase, team_id);

      const resetToken = nanoid(100);

      const tokenExpiry = new Date(Date.now() + 3600 * 1000);
      
     let result= await sendVerificationEmail(email, resetToken, 'accountVerification', next);

    //  return res.send(result)

      await sendInvitation(this.supabase, team_id, email, resetToken, tokenExpiry, role);

      const membershipData = await getTeamMembership(this.supabase, team_id, email);
      return res.status(201).json({
        isSuccess: true,
        message: "Invitation sent successfully.",
        membership: membershipData,
      });
    } catch (error) {
      console.error("Error sending invitation:", error);
      const { statusCode, message } = handleError(error);
      return res.status(statusCode).json({ isSuccess: false, message });
    }
  }

 

  async verifyInvitation(req: Request, res: Response) {
    try {
      this.validate(verifyInvitationSchema, req.params);

      const token: any = req.params;

      const invitationData = await verifyInvitation(this.supabase, token);

      if (invitationData.token_expiry < new Date()) {
        throw new AppError("Invalid or expired token.", 400);
      }

       await updateInvitationStatus(this.supabase, invitationData.id);

      return res.status(200).json({
        isSuccess: true,
        message: "Token verified successfully. Invitation accepted.",
      });
    } catch (error) {
      console.error("Error verifying invitation:", error);
      const { statusCode, message } = handleError(error);
      return res.status(statusCode).json({ isSuccess: false, message });
    }
  }

  async getAllTeamMembers(req: Request, res: Response) {
    try {
       
        this.validate(getAllTeamMembersSchema, { ...req.query });

       
        const { team_id, pageNo = 1, limit = 10, search = '' }: any = req.query;
        const pageNumber = parseInt(pageNo as string, 10);
        const limitNumber = parseInt(limit as string, 10);

    
        if (pageNumber < 1 || limitNumber < 1) {
            throw new AppError("Page and limit must be positive integers.", 400);
        }

      
        const { data, count, error }:any = await fetchAllTeamMembers(this.supabase, team_id, pageNumber, limitNumber, search);
        if (error) {
            throw new AppError(error.message, 500);
        }

     
        return res.status(200).json({
            isSuccess: true,
            message: "Team members retrieved successfully.",
            members: data,
            totalMembers: count,
            totalPages: Math.ceil(count / limitNumber),
            currentPage: pageNumber,
        });
    } catch (error) {
        console.error("Error retrieving team members:", error);
        const { statusCode, message } = handleError(error);
        return res.status(statusCode).json({ isSuccess: false, message });
    }
}
  
  async getAllTeams(req: Request, res: Response) {
    try {
       
        this.validate(getAllTeamSchema, { ...req.query });

        const { pageNo = '1', limit = '10', search = '' }: any = req.query;
        const pageNumber = parseInt(pageNo, 10);
        const limitNumber = parseInt(limit, 10);

       
        if (pageNumber < 1 || limitNumber < 1) {
            throw new AppError("Page and limit must be positive integers.", 400);
        }

        const { data, count } = await fetchAllTeams(this.supabase, pageNumber, limitNumber, search);

       
        return res.status(200).json({
            isSuccess: true,
            message: "All teams retrieved successfully.",
            teams: data,
            totalTeams: count,
            totalPages: Math.ceil(count / limitNumber),
            currentPage: pageNumber,
        });
    } catch (error) {
        console.error("Error retrieving all teams:", error);
        const { statusCode, message } = handleError(error);
        return res.status(statusCode).json({ isSuccess: false, message });
    }
}
  

  async deactivateTeamMember(req: any, res: Response) {
    try {

      const membership_id: any = req.params

      if (!membership_id) {
        throw new AppError("Membership ID is required but was not provided", 401);
      }

      const user = req.user;

      if (!user) {
        throw new AppError("User not authenticated", 401);
      }
      const data = await deactivateTeamMember(this.supabase, membership_id, user.id);

      return res.status(200).json({
        isSuccess: true,
        message: "Team member deactivated successfully.",
        membership: data,
      });
    } catch (error) {
      console.error("Error deactivating team member:", error);
      const { statusCode, message } = handleError(error);
      return res.status(statusCode).json({ isSuccess: false, message });
    }
  }

  async deactivateTeam(req: any, res: Response) {
    try {
      const team_id = req.params?.id;
      const user = req.user;

      if (!user) {
        throw new AppError("User not authenticated", 401);
      }
      const data = await deactivateTeam(this.supabase, team_id, user.id);

      return res.status(200).json({
        isSuccess: true,
        message: "Team deactivated successfully.",
        members: data,
      });
    } catch (error) {
      console.error("Error deactivating team:", error);
      const { statusCode, message } = handleError(error);
      return res.status(statusCode).json({ isSuccess: false, message });
    }
  }
}

export default TeamController;
