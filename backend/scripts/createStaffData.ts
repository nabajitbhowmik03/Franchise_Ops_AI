import dotenv from "dotenv";
dotenv.config();

import { PrismaClient } from "../src/generated/prisma/client";

const prisma = new PrismaClient();

async function createStaffData() {
  try {
    // Get all outlets
    const outlets = await prisma.outlet.findMany();

    console.log(`Found ${outlets.length} outlets`);

    for (const outlet of outlets) {
      await prisma.staff.create({
        data: {
          name: `Staff Member ${outlet.id}`,
          role: "Sales Associate",
          department: "Sales",

          // Temporary values for now
          performance: 70,
          attendance: 85,
          overtimeHours: 10,
          status: "Active",

          outletId: outlet.id,
        },
      });
    }

    console.log("Staff data created successfully!");
  } catch (error) {
    console.error("Failed to create staff data:", error);
  } finally {
    await prisma.$disconnect();
  }
}

createStaffData();