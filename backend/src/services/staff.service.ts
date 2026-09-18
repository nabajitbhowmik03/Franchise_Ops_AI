import { PrismaClient } from "../generated/prisma/client";
import { analyzeStaff } from "../agents/staffAgent";

import {
  StaffMember,
  StaffAnalysis,
} from "../types/staff.types";

const prisma = new PrismaClient();


// ============================================================
// GET STAFF ANALYSIS
// ============================================================

export const getStaffAnalysis =
  async (): Promise<StaffAnalysis[]> => {

    const staffMembers =
      await prisma.staff.findMany({
        include: {
          outlet: {
            select: {
              id: true,
              name: true,
              region: true,
            },
          },
        },

        orderBy: {
          id: "asc",
        },
      });


    const analyses: StaffAnalysis[] = [];


    for (const staff of staffMembers) {

      const staffData: StaffMember = {

        id: staff.id,

        name: staff.name,

        role: staff.role,

        department: staff.department,

        // Real outlet information
        outletId: staff.outlet.id,

        outletName: staff.outlet.name,

        region: staff.outlet.region,

        attendance: staff.attendance,

        performance: staff.performance,

        overtimeHours:
          staff.overtimeHours,

        status:
          staff.status as
            | "Active"
            | "On Leave"
            | "Absent",
      };


      const analysis =
        await analyzeStaff(
          staffData
        );


      analyses.push(
        analysis
      );
    }


    return analyses;
  };