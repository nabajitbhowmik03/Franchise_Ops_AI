import dotenv from "dotenv";
dotenv.config();

import { PrismaClient } from "../src/generated/prisma/client";

const prisma = new PrismaClient();

async function cleanData() {
  try {
    // Delete all sales records
    const deletedSales = await prisma.salesRecord.deleteMany({});

    console.log(`Deleted ${deletedSales.count} sales records`);

    console.log("Sales data cleaned successfully!");
  } catch (error) {
    console.error("Cleanup failed:", error);
  } finally {
    await prisma.$disconnect();
  }
}

cleanData();