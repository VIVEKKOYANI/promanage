import mongoose from "mongoose";

import Team from "../models/Team.js";
import User from "../models/User.js";
import {AppError} from "../utils/AppError.js";

import type { CreateTeamInput } from "../validators/team.validator.js";

/**
 * Create Team Service
 *
 * Creates a team inside the authenticated
 * admin's organization.
 */
export const createTeam = async (
  organizationId: string,
  input: CreateTeamInput
) => {
  if (!mongoose.Types.ObjectId.isValid(organizationId)) {
    throw new AppError("Invalid organization ID", 400);
  }

  const organizationObjectId =
    new mongoose.Types.ObjectId(organizationId);

  const teamLead = await User.findOne({
    _id: input.teamLead,
    organizationId: organizationObjectId,
    role: "manager",
    isActive: true
  }).select("_id");

  if (!teamLead) {
    throw new AppError(
      "Team Lead must be an active manager in your organization",
      400
    );
  }

  const memberIds = input.members.filter(
    (id) => id !== input.teamLead
  );

  const uniqueMemberIds = [...new Set(memberIds)];

  if (uniqueMemberIds.length > 0) {
    const validMembers = await User.countDocuments({
      _id: { $in: uniqueMemberIds },
      organizationId: organizationObjectId,
      role: "employee",
      isActive: true
    });

    if (validMembers !== uniqueMemberIds.length) {
      throw new AppError(
        "One or more members are invalid or inactive",
        400
      );
    }
  }

  const team = await Team.create({
    name: input.name,
    description: input.description,
    organizationId: organizationObjectId,
    teamLead: teamLead._id,
    members: uniqueMemberIds
  });

  return {
    id: team._id.toString(),
    name: team.name,
    description: team.description,
    organizationId: team.organizationId.toString(),
    teamLead: team.teamLead?.toString(),
    members: team.members.map((member) => member.toString())
  };
};