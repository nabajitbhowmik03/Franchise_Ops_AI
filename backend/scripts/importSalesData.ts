import dotenv from "dotenv";
dotenv.config();

import fs from "fs";
import path from "path";
import csv from "csv-parser";
import { PrismaClient } from "../src/generated/prisma/client";

const prisma = new PrismaClient();

type CsvRow = {
  bill_id: string;
  customer_name: string;
  city: string;
  product_category: string;
  quantity: string;
  total_amount: string;
  payment_method: string;
  store_type: string;
  visit_date: string;
};

const csvPath = path.resolve(
  process.cwd(),
  "../dataset/Indian Retail Store.csv"
);

const rows: CsvRow[] = [];

// CSV date format: DD-MM-YYYY
function parseDate(dateString: string): Date {
  const [day, month, year] = dateString.trim().split("-");

  return new Date(
    Number(year),
    Number(month) - 1,
    Number(day)
  );
}

async function importData() {
  try {
    console.log("Reading CSV from:", csvPath);

    await new Promise<void>((resolve, reject) => {
      fs.createReadStream(csvPath)
        .pipe(csv())
        .on("data", (data: CsvRow) => {
          rows.push(data);
        })
        .on("end", resolve)
        .on("error", reject);
    });

    console.log(`Found ${rows.length} records`);

    for (const row of rows) {
      // Find or create outlet
      const outletName = `${row.city} ${row.store_type}`;

      let outlet = await prisma.outlet.findFirst({
        where: {
          name: outletName,
        },
      });

      if (!outlet) {
        outlet = await prisma.outlet.create({
          data: {
            name: outletName,
            location: row.city,
            region: row.city,
          },
        });

        console.log(`Created outlet: ${outletName}`);
      }

      // Create sales record
      await prisma.salesRecord.create({
        data: {
          product: row.product_category,
          category: row.product_category,
          quantity: Number(row.quantity),
          revenue: Number(row.total_amount),
          saleDate: parseDate(row.visit_date),
          storeType: row.store_type,
          outletId: outlet.id,
        },
      });
    }

    console.log("CSV data imported successfully!");
  } catch (error) {
    console.error("Import failed:", error);
  } finally {
    await prisma.$disconnect();
  }
}

importData();