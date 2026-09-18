import "dotenv/config";

import { PrismaClient } from "../src/generated/prisma/client";
import fs from "fs";
import path from "path";
import csv from "csv-parser";

const prisma = new PrismaClient();

interface SalesRow {
  bill_id: string;
  customer_name: string;
  city: string;
  product_id?: string;
  product_name?: string;
  product_category: string;
  quantity: string;
  unit_price?: string;
  discount?: string;
  total_amount: string;
  payment_method: string;
  store_type: string;
  visit_date: string;
}

/* ==========================================
   HELPERS
========================================== */

const parseDate = (dateString: string): Date => {
  if (!dateString) return new Date();

  const parts = dateString.trim().split(/[-/]/);

  if (parts.length !== 3) return new Date();

  const day = Number(parts[0]);
  const month = Number(parts[1]) - 1;
  const year = Number(parts[2]);

  const date = new Date(year, month, day);

  return isNaN(date.getTime()) ? new Date() : date;
};

const toNumber = (value?: string): number => {
  if (!value) return 0;

  return (
    Number(
      String(value).replace(/[^0-9.-]+/g, "")
    ) || 0
  );
};

/* ==========================================
   CITY → REGION MAPPING
========================================== */

const getOutletGroup = (city: string): string => {
  const northCities = [
    "Delhi",
    "Lucknow",
    "Patna",
    "Jaipur",
    "Kanpur",
    "Udaipur",
    "Noida",
    "Agra",
    "Gurgaon",
    "Jodhpur",
    "Rewa",
    "Chandigarh",
    "Faridabad",
    "Meerut",
    "Amritsar",
    "Kota",
    "Prayagraj",
    "Hisar",
    "Rohtak",
    "Panipat",
    "Ludhiana",
    "Panchkula",
    "Dehradun",
    "Gorakhpur",
  ];

  const westCities = [
    "Mumbai",
    "Ahmedabad",
    "Pune",
    "Indore",
    "Bhopal",
    "Nagpur",
    "Nashik",
    "Solapur",
    "Kolhapur",
    "Surat",
    "Rajkot",
    "Satara",
    "Sangli",
  ];

  const southCities = [
    "Hyderabad",
    "Chennai",
    "Kochi",
    "Trivandrum",
    "Bengaluru",
    "Mangalore",
  ];

  const eastCities = [
    "Kolkata",
    "Siliguri",
  ];

  if (northCities.includes(city)) return "North";
  if (westCities.includes(city)) return "West";
  if (southCities.includes(city)) return "South";
  if (eastCities.includes(city)) return "East";

  return "Central";
};

/* ==========================================
   OUTLET INFORMATION
========================================== */

const outletInfo: Record<
  string,
  {
    name: string;
    location: string;
    region: string;
  }
> = {
  North: {
    name: "North Region Outlet",
    location: "Delhi",
    region: "North",
  },

  West: {
    name: "West Region Outlet",
    location: "Mumbai",
    region: "West",
  },

  South: {
    name: "South Region Outlet",
    location: "Bengaluru",
    region: "South",
  },

  East: {
    name: "East Region Outlet",
    location: "Kolkata",
    region: "East",
  },

  Central: {
    name: "Central Region Outlet",
    location: "Bhopal",
    region: "Central",
  },
};

const categoryProductMap: Record<string, string> = {
  Grocery: "Retail Grocery Product",
  Electronics: "Electronic Product",
  Clothing: "Fashion Product",
  Stationery: "Stationery Product",
};

const suppliers: Record<string, string> = {
  Grocery: "FreshMart Supplies",
  Electronics: "TechSource India",
  Clothing: "FashionHub Suppliers",
  Stationery: "OfficeStock India",
};

/* ==========================================
   MAIN FUNCTION
========================================== */

async function main() {
  console.log("\n🚀 Starting master database seed...\n");

  /* ==========================================
     READ CSV
  ========================================== */

  const csvPath = path.resolve(
    process.cwd(),
    "../dataset/Indian Retail Store.csv"
  );

  console.log("📂 Reading CSV from:");
  console.log(csvPath);

  if (!fs.existsSync(csvPath)) {
    throw new Error(
      `CSV file not found: ${csvPath}`
    );
  }

  const salesRows: SalesRow[] = [];

  await new Promise<void>((resolve, reject) => {
    fs.createReadStream(csvPath)
      .pipe(csv())
      .on("data", (row) => {
        salesRows.push(row as SalesRow);
      })
      .on("end", resolve)
      .on("error", reject);
  });

  console.log(
    `✅ Found ${salesRows.length} sales records\n`
  );

  if (salesRows.length === 0) {
    throw new Error("CSV contains no sales records");
  }

  /* ==========================================
     CLEAR OLD DATA
  ========================================== */

  console.log("🗑️ Clearing old database data...");

  await prisma.intelligenceRisk.deleteMany();
  await prisma.intelligenceOpportunity.deleteMany();
  await prisma.intelligenceRecommendation.deleteMany();
  await prisma.intelligenceAnalysis.deleteMany();

  await prisma.inventoryAnalysis.deleteMany();
  await prisma.staffAnalysis.deleteMany();
  await prisma.salesAnalysis.deleteMany();
  await prisma.marketingAnalysis.deleteMany();
  await prisma.auditAnalysis.deleteMany();

  await prisma.auditRecord.deleteMany();
  await prisma.marketingCampaign.deleteMany();
  await prisma.staff.deleteMany();
  await prisma.inventoryItem.deleteMany();
  await prisma.outletPerformance.deleteMany();
  await prisma.salesRecord.deleteMany();
  await prisma.outlet.deleteMany();

  console.log("✅ Old data removed\n");

  /* ==========================================
     CREATE 5 REGIONAL OUTLETS
  ========================================== */

  console.log("🏪 Creating regional outlets...");

  const outletMap = new Map<string, number>();

  const regions = [
    "North",
    "West",
    "South",
    "East",
    "Central",
  ];

  for (const region of regions) {
    const info = outletInfo[region];

    const outlet = await prisma.outlet.create({
      data: {
        name: info.name,
        location: info.location,
        region: info.region,
      },
    });

    outletMap.set(region, outlet.id);
  }

  console.log(
    `✅ Created ${outletMap.size} regional outlets\n`
  );

  /* ==========================================
     IMPORT REAL SALES DATA
  ========================================== */

  console.log("💰 Importing real sales data...");

  let salesCount = 0;

  for (const row of salesRows) {
    const city = row.city?.trim();

    if (!city) continue;

    const region = getOutletGroup(city);

    const outletId = outletMap.get(region);

    if (!outletId) continue;

    const category =
      row.product_category?.trim() || "Unknown";

    const product =
      row.product_name?.trim() ||
      categoryProductMap[category] ||
      `${category} Product`;

    await prisma.salesRecord.create({
      data: {
        billId: toNumber(row.bill_id),

        customerName:
          row.customer_name?.trim() || null,

        city:
          row.city?.trim() || null,

        product,

        category,

        quantity: Math.max(
          toNumber(row.quantity),
          1
        ),

        revenue: Math.max(
          toNumber(row.total_amount),
          0
        ),

        paymentMethod:
          row.payment_method?.trim() || null,

        discount: toNumber(row.discount),

        saleDate: parseDate(row.visit_date),

        storeType:
          row.store_type?.trim() || "Unknown",

        outletId,
      },
    });

    salesCount++;
  }

  console.log(
    `✅ Imported ${salesCount} real sales records\n`
  );

  /* ==========================================
     CREATE 25 INVENTORY RECORDS
     5 ITEMS PER OUTLET
  ========================================== */

  console.log("📦 Creating inventory data...");

  const inventoryTemplates = [
    {
      name: "Grocery Essentials",
      category: "Grocery",
    },
    {
      name: "Premium Electronics",
      category: "Electronics",
    },
    {
      name: "Fashion Collection",
      category: "Clothing",
    },
    {
      name: "Office Stationery",
      category: "Stationery",
    },
    {
      name: "Seasonal Products",
      category: "Grocery",
    },
  ];

  let inventoryCount = 0;

  for (const [region, outletId] of outletMap) {
    for (
      let i = 0;
      i < inventoryTemplates.length;
      i++
    ) {
      const item = inventoryTemplates[i];

      const currentStock =
        40 + ((outletId * 17 + i * 23) % 180);

      const reorderLevel =
        35 + ((i * 10) % 30);

      const maxStock =
        currentStock + 100 + i * 20;

      const categorySales =
        await prisma.salesRecord.aggregate({
          where: {
            outletId,
            category: item.category,
          },
          _sum: {
            revenue: true,
            quantity: true,
          },
        });

      const totalRevenue =
        categorySales._sum.revenue || 0;

      const totalQuantity =
        categorySales._sum.quantity || 0;

      const calculatedPrice =
        totalQuantity > 0
          ? totalRevenue / totalQuantity
          : 1000 + i * 500;

      await prisma.inventoryItem.create({
        data: {
          name: `${item.name} - ${region}`,

          sku: `${region
            .substring(0, 2)
            .toUpperCase()}-${item.category
            .substring(0, 3)
            .toUpperCase()}-${i + 1}`,

          category: item.category,

          currentStock,

          reorderLevel,

          maxStock,

          unitPrice: Number(
            calculatedPrice.toFixed(2)
          ),

          supplier:
            suppliers[item.category] ||
            "General Supplier",

          outletId,
        },
      });

      inventoryCount++;
    }
  }

  console.log(
    `✅ Created ${inventoryCount} inventory records\n`
  );

  /* ==========================================
     CREATE 75 STAFF RECORDS
     15 STAFF PER OUTLET
  ========================================== */

  console.log("👥 Creating staff records...");

  const staffTemplates = [
    {
      role: "Outlet Manager",
      department: "Management",
    },
    {
      role: "Assistant Manager",
      department: "Management",
    },
    {
      role: "Sales Executive",
      department: "Sales",
    },
    {
      role: "Sales Executive",
      department: "Sales",
    },
    {
      role: "Cashier",
      department: "Finance",
    },
    {
      role: "Cashier",
      department: "Finance",
    },
    {
      role: "Inventory Manager",
      department: "Inventory",
    },
    {
      role: "Inventory Associate",
      department: "Inventory",
    },
    {
      role: "Customer Service Executive",
      department: "Customer Service",
    },
    {
      role: "Customer Service Executive",
      department: "Customer Service",
    },
    {
      role: "Marketing Executive",
      department: "Marketing",
    },
    {
      role: "Store Associate",
      department: "Operations",
    },
    {
      role: "Store Associate",
      department: "Operations",
    },
    {
      role: "Security Officer",
      department: "Security",
    },
    {
      role: "Cleaning Staff",
      department: "Operations",
    },
  ];

  let staffCount = 0;

  for (const [region, outletId] of outletMap) {
    for (
      let i = 0;
      i < staffTemplates.length;
      i++
    ) {
      const roleData = staffTemplates[i];

      await prisma.staff.create({
        data: {
          name: `${region} ${roleData.role} ${i + 1}`,

          role: roleData.role,

          department:
            roleData.department,

          performance:
            60 +
            ((outletId * 7 + i * 5) % 36),

          attendance:
            70 +
            ((outletId * 4 + i * 3) % 30),

          overtimeHours:
            (outletId + i * 2) % 18,

          status:
            i === 13 && outletId % 2 === 0
              ? "On Leave"
              : "Active",

          outletId,
        },
      });

      staffCount++;
    }
  }

  console.log(
    `✅ Created ${staffCount} staff records\n`
  );

  /* ==========================================
     CREATE 20 MARKETING CAMPAIGNS
     4 PER OUTLET
  ========================================== */

  console.log("📢 Creating marketing campaigns...");

  const campaignTypes = [
    "Digital Awareness Campaign",
    "Festival Promotion",
    "Customer Retention Campaign",
    "Local Growth Campaign",
  ];

  let marketingCount = 0;

  for (const [region, outletId] of outletMap) {
    const outletSales =
      await prisma.salesRecord.aggregate({
        where: { outletId },

        _sum: {
          revenue: true,
        },
      });

    const outletRevenue =
      outletSales._sum.revenue || 0;

    for (
      let i = 0;
      i < campaignTypes.length;
      i++
    ) {
      const baseRevenue =
        outletRevenue > 0
          ? outletRevenue
          : 50000;

      const campaignRevenue =
        baseRevenue *
        (0.08 + i * 0.04);

      const campaignCost =
        Math.max(
          campaignRevenue *
            (0.18 + i * 0.03),
          500
        );

      await prisma.marketingCampaign.create({
        data: {
          name: `${region} ${campaignTypes[i]}`,

          revenue: Number(
            campaignRevenue.toFixed(2)
          ),

          cost: Number(
            campaignCost.toFixed(2)
          ),

          ctr: Number(
            (
              2 +
              ((outletId * 3 + i * 2) % 35) / 10
            ).toFixed(2)
          ),

          conversion: Number(
            (
              1 +
              ((outletId * 2 + i) % 30) / 10
            ).toFixed(2)
          ),

          engagement:
            40 +
            ((outletId * 7 + i * 9) % 55),

          outletId,
        },
      });

      marketingCount++;
    }
  }

  console.log(
    `✅ Created ${marketingCount} marketing campaigns\n`
  );

  /* ==========================================
     CREATE 25 AUDIT RECORDS
     5 PER OUTLET
  ========================================== */

  console.log("🔍 Creating audit records...");

  const auditTemplates = [
    "Financial",
    "Inventory",
    "Operations",
    "Staff Compliance",
    "Customer Service",
  ];

  let auditCount = 0;

  for (const [, outletId] of outletMap) {
    for (
      let i = 0;
      i < auditTemplates.length;
      i++
    ) {
      const score =
        62 +
        ((outletId * 11 + i * 7) % 35);

      let severity = "Low";
      let status = "Compliant";
      let issue =
        "No major compliance issue found";

      if (score < 70) {
        severity = "High";
        status = "Needs Attention";
        issue =
          "Immediate operational improvement required";
      } else if (score < 80) {
        severity = "Medium";
        status = "Review Required";
        issue =
          "Performance improvement recommended";
      } else if (score < 90) {
        severity = "Low";
        status = "Minor Observation";
        issue =
          "Minor process improvement opportunity";
      }

      await prisma.auditRecord.create({
        data: {
          category: auditTemplates[i],

          issue,

          severity,

          status,

          score,

          outletId,
        },
      });

      auditCount++;
    }
  }

  console.log(
    `✅ Created ${auditCount} audit records\n`
  );

  /* ==========================================
     CREATE OUTLET PERFORMANCE
     1 PER OUTLET
  ========================================== */

  console.log(
    "📊 Creating outlet performance records..."
  );

  let performanceCount = 0;

  for (const [, outletId] of outletMap) {
    const sales =
      await prisma.salesRecord.aggregate({
        where: { outletId },

        _sum: {
          revenue: true,
        },
      });

    const revenue =
      sales._sum.revenue || 0;

    const orders =
      await prisma.salesRecord.count({
        where: { outletId },
      });

    const staff =
      await prisma.staff.aggregate({
        where: { outletId },

        _avg: {
          performance: true,
        },
      });

    const inventory =
      await prisma.inventoryItem.findMany({
        where: { outletId },
      });

    const healthyInventory =
      inventory.filter(
        (item) =>
          item.currentStock >
            item.reorderLevel &&
          item.currentStock <
            item.maxStock
      ).length;

    const inventoryScore =
      inventory.length > 0
        ? (healthyInventory / inventory.length) *
          100
        : 0;

    await prisma.outletPerformance.create({
      data: {
        revenue,

        profit: Number(
          (revenue * 0.18).toFixed(2)
        ),

        orders,

        growth:
          -5 + ((outletId * 9) % 21),

        customerRating: Number(
          (
            3.5 +
            ((outletId * 3) % 15) / 10
          ).toFixed(1)
        ),

        staffPerformance:
          staff._avg.performance || 0,

        inventoryScore: Number(
          inventoryScore.toFixed(2)
        ),

        outletId,
      },
    });

    performanceCount++;
  }

  console.log(
    `✅ Created ${performanceCount} outlet performance records\n`
  );

  /* ==========================================`
     FINAL RESULT
  ========================================== */

  console.log("\n=================================");
  console.log("🎉 DATABASE SEED COMPLETED");
  console.log("=================================");

  console.log(`🏪 Outlets: ${outletMap.size}`);
  console.log(`💰 Sales: ${salesCount}`);
  console.log(`📦 Inventory: ${inventoryCount}`);
  console.log(`👥 Staff: ${staffCount}`);
  console.log(`📢 Marketing: ${marketingCount}`);
  console.log(`🔍 Audit: ${auditCount}`);
  console.log(
    `📊 Outlet Performance: ${performanceCount}`
  );

  console.log("\n✅ All tables are connected.");
  console.log(
    "✅ Sales data comes from your real CSV."
  );
  console.log(
    "✅ Other operational data is generated logically."
  );
}

/* ==========================================
   RUN
========================================== */

main()
  .catch((error) => {
    console.error("\n❌ Seed error:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });