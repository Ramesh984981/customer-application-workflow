import { NextRequest } from "next/server";
import { requireAuth } from "@/server/auth/session";
import { prisma } from "@/server/db";
import { jsonSuccess, handleApiError } from "@/server/api-helper";

export async function GET(req: NextRequest) {
  try {
    const user = await requireAuth();
    const { searchParams } = new URL(req.url);
    const teamId = searchParams.get("teamId");

    const where: any = {};
    if (teamId) {
      where.teamId = teamId;
    } else if (user.role === "MANAGER" && user.teamId) {
      // Manager sees their own team members by default
      where.teamId = user.teamId;
    }

    const users = await prisma.user.findMany({
      where,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        teamId: true,
        team: { select: { id: true, name: true } },
        _count: {
          select: {
            assignedApplications: true,
            assignedWorkItems: true,
          },
        },
      },
      orderBy: { name: "asc" },
    });

    const teams = await prisma.team.findMany({
      orderBy: { name: "asc" },
    });

    return jsonSuccess({ users, teams });
  } catch (err) {
    return handleApiError(err);
  }
}
