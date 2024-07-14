import { NextFunction, Request, Response } from "express";
import { SupabaseClient } from "@supabase/supabase-js";

import { AppError, handleError } from "../../utils/erroHandler";
import { MESSEGES } from "../../constants/index";
import { nanoid } from "nanoid";

class TeamController {
  private supabase: SupabaseClient;

  constructor(supabase: SupabaseClient) {
    this.supabase = supabase;
  }

  async createTeam(req: any, res: Response) {
    try {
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

      if (!name || !description) {
        throw new AppError(MESSEGES.REQUIRED_FIELDS, 400);
      }

      const { data, error } = await this.supabase
        .from("teams")
        .insert({
          name,
          description,
          owner_id: user.id,
          created_at: new Date(),
          updated_at: new Date(),
        })
        .select()
        .single();

      if (error) {
        throw new AppError(error.message, 500);
      }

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

  async updateTeam(req: Request, res: Response) {
    try {
      const { team_id, name, description } = req.body;

      const user = req.user;

      if (!user) {
        throw new AppError("User not authenticated", 401);
      }

      if (!team_id || !name || !description) {
        throw new AppError(MESSEGES.REQUIRED_FIELDS, 400);
      }

      // Check if a team with the same name already exists, excluding the current team
      const { data: existingTeam, error: checkError } = await this.supabase
        .from("teams")
        .select("id")
        .eq("name", name)
        .neq("id", team_id) // Exclude the current team
        .single();

      if (checkError && checkError.code !== "PGRST116") {
        throw new AppError(checkError.message, 500);
      }

      if (existingTeam) {
        throw new AppError(
          "Team name already exists. Choose another one.",
          400
        );
      }

      // Check if the team exists and retrieve its details
      const { data: teamData, error: teamError } = await this.supabase
        .from("teams")
        .select("id, owner_id")
        .eq("id", team_id)
        .single();

      if (teamError) {
        throw new AppError("Team not found.", 500);
      }

      if (!teamData) {
        throw new AppError("Team not found.", 404);
      }

      if (user.id !== teamData.owner_id) {
        throw new AppError(
          "Permission denied. Only the team owner can update the team details.",
          403
        );
      }

      // Update the team details
      const { data, error } = await this.supabase
        .from("teams")
        .update({ name, description, updated_at: new Date() })
        .eq("id", team_id)
        .select()
        .single();

      if (error) {
        throw new AppError(error.message, 500);
      }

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

  async sendInvitation(req: Request, res: Response, next: NextFunction) {
    try {
      const { team_id, email } = req.body;

      if (!team_id || !email) {
        throw new AppError(MESSEGES.REQUIRED_FIELDS, 400);
      }
      const { data: teamData, error: teamError } = await this.supabase
        .from("teams")
        .select("id")
        .eq("id", team_id);

      if (teamError) {
        throw new AppError("Invalid team ID. Team does not exist.", 500);
      }

      if (!teamData || teamData.length === 0) {
        throw new AppError("Invalid team ID. Team does not exist.", 400);
      }
      const resetToken = nanoid(100);
      const tokenExpiry = new Date(Date.now() + 3600 * 1000); // Token valid for 1 hour

      const { data: invitationData, error: invitationError } =
        await this.supabase
          .from("invitations")
          .insert([
            {
              team_id,
              email,
              status: "pending",
              invited_at: new Date(),
              reset_token: resetToken,
              token_expiry: tokenExpiry,
            },
          ])
          .select()
          .single();

      if (invitationError) {
        throw new AppError(invitationError.message, 500);
      }

      // Mock email service to "send" email
      // await sendMockEmail(email, resetToken, tokenExpiry);

      return res.status(201).json({
        isSuccess: true,
        message: "Invitation sent successfully.",
        invitation: invitationData,
      });
    } catch (error) {
      const { statusCode, message } = handleError(error);
      return res.status(statusCode).json({ isSuccess: false, message });
    }
  }

  async verifyInvitation(req: Request, res: Response, next: NextFunction) {
    try {
      const { token } = req.params;

      if (!token) {
        throw new AppError(MESSEGES.REQUIRED_FIELDS, 400);
      }

      const { data: invitationData, error: invitationError } =
        await this.supabase
          .from("invitations")
          .select("*")
          .eq("reset_token", token)
          .single();

      if (invitationError) {
        throw new AppError(invitationError.message, 500);
      }

      if (!invitationData || invitationData.token_expiry < new Date()) {
        throw new AppError("Invalid or expired token.", 400);
      }

      const { data: updatedData, error: updateError } = await this.supabase
        .from("invitations")
        .update({ status: "active", accepted_at: new Date() })
        .eq("id", invitationData.id)
        .single();

      if (updateError) {
        throw new AppError(updateError.message, 500);
      }

      return res.status(200).json({
        isSuccess: true,
        message: "Token verified successfully. Invitation accepted.",
      });
    } catch (error) {
      const { statusCode, message } = handleError(error);
      return res.status(statusCode).json({ isSuccess: false, message });
    }
  }

  async createTeamMembership(req: Request, res: Response, next: NextFunction) {
    try {
      const { team_id, role } = req.body;

      if (!team_id) {
        throw new AppError(MESSEGES.REQUIRED_FIELDS, 400);
      }

      const { data: teamData, error: teamError } = await this.supabase
        .from("teams")
        .select("id")
        .eq("id", team_id);

      if (teamError) {
        throw new AppError(teamError.message, 500);
      }

      if (!teamData || teamData.length === 0) {
        throw new AppError("Invalid team ID. Team does not exist.", 400);
      }

      const { data: teamMmberData, error } = await this.supabase
        .from("team_memberships")
        .insert([{ team_id, role: role || "member" }])
        .select()
        .single();

      if (error) {
        throw new AppError(error.message, 500);
      }

      return res.status(201).json({
        isSuccess: true,
        message: MESSEGES.TEAM_MEMBERSHIP_CREATED,
        membership: teamMmberData,
      });
    } catch (error) {
      const { statusCode, message } = handleError(error);
      return res.status(statusCode).json({ isSuccess: false, message });
    }
  }

  async getAllTeamMembers(req: any, res: Response, next: NextFunction) {
    try {
      const { team_id } = req.params;

      const user = req.user;

      if (!user) {
        throw new AppError("User not authenticated", 401);
      }

      if (!team_id) {
        throw new AppError(MESSEGES.REQUIRED_FIELDS, 400);
      }

      const { data: teamData, error: teamError } = await this.supabase
        .from("teams")
        .select("id, owner_id")
        .eq("id", team_id)
        .single();

      if (teamError) {
        throw new AppError("Team not found.", 500);
      }
      if (!teamData) {
        throw new AppError("Team not found.", 404);
      }

      if (user.id !== teamData.owner_id) {
        throw new AppError(
          "Permission denied. Only the team owner can view team members.",
          403
        );
      }

      const { data: teamMembers, error } = await this.supabase
        .from("team_memberships")
        .select("*")
        .eq("team_id", team_id);

      if (error) {
        throw new AppError(error.message, 500);
      }

      if (!teamMembers || teamMembers.length === 0) {
        return res.status(404).json({
          isSuccess: false,
          message: "No team members found for the given team ID.",
        });
      }

      return res.status(200).json({
        isSuccess: true,
        message: "Team members retrieved successfully.",
        members: teamMembers,
      });
    } catch (error) {
      const { statusCode, message } = handleError(error);
      return res.status(statusCode).json({ isSuccess: false, message });
    }
  }

  async getAllTeams(req: Request, res: Response) {
    try {
      const { data: teams, error } = await this.supabase
        .from("teams")
        .select("*");

      if (error) {
        throw new AppError(error.message, 500);
      }

      if (!teams || teams.length === 0) {
        return res.status(404).json({
          isSuccess: false,
          message: "No teams found.",
        });
      }

      return res.status(200).json({
        isSuccess: true,
        message: "Teams retrieved successfully.",
        teams,
      });
    } catch (error) {
      console.error("Error retrieving teams:", error);
      const { statusCode, message } = handleError(error);
      return res.status(statusCode).json({ isSuccess: false, message });
    }
  }

  // async deactivateTeamMember(req: any, res: Response, next: NextFunction) {
  //   try {
  //     const { membership_id } = req.body;

  //     const user:any= req.user;

  //     if (!user) {
  //       throw new AppError("User not authenticated", 401);
  //     }

  //     if (!membership_id) {
  //       throw new AppError(MESSEGES.REQUIRED_FIELDS, 400);
  //     }

  //     const { data: membershipData, error: membershipError } =
  //       await this.supabase
  //         .from("team_memberships")
  //         .select("team_id")
  //         .eq("id", membership_id)
  //         .single();

  //     if (membershipError) {
  //       throw new AppError(membershipError.message, 500);
  //     }

  //     if (!membershipData) {
  //       throw new AppError("Membership not found.", 404);
  //     }

  //     const { data: teamData, error: teamError } = await this.supabase
  //       .from("teams")
  //       .select("id, owner_id")
  //       .eq("id", membershipData.team_id)
  //       .single();

  //     if (teamError) {
  //       throw new AppError(teamError.message, 500);
  //     }

  //     if (!teamData) {
  //       throw new AppError("Team not found.", 404);
  //     }

  //     if (user.id !== teamData.owner_id) {
  //       throw new AppError(
  //         "Permission denied. Only the team owner can deactivate members.",
  //         403
  //       );
  //     }

  //     const { data, error } = await this.supabase
  //       .from("team_memberships")
  //       .update({ is_active: false, updated_at: new Date() })
  //       .eq("id", membership_id)
  //       .single();

  //     if (error) {
  //       throw new AppError(error.message, 500);
  //     }

  //     if (!data) {
  //       throw new AppError("Membership not found or already deactivated.", 404);
  //     }

  //     return res.status(200).json({
  //       isSuccess: true,
  //       message: "Team membership deactivated successfully.",
  //       membership: data,
  //     });
  //   } catch (error) {
  //     console.error("Error deactivating team member:", error);
  //     const { statusCode, message } = handleError(error);
  //     return res.status(statusCode).json({ isSuccess: false, message });
  //   }
  // }
}

export default TeamController;
