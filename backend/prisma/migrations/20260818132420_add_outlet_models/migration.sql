-- CreateTable
CREATE TABLE "Outlet" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "location" TEXT NOT NULL,
    "region" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Outlet_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "OutletPerformance" (
    "id" SERIAL NOT NULL,
    "revenue" DOUBLE PRECISION NOT NULL,
    "profit" DOUBLE PRECISION NOT NULL,
    "orders" INTEGER NOT NULL,
    "growth" DOUBLE PRECISION NOT NULL,
    "customerRating" DOUBLE PRECISION NOT NULL,
    "staffPerformance" DOUBLE PRECISION NOT NULL,
    "inventoryScore" DOUBLE PRECISION NOT NULL,
    "outletId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "OutletPerformance_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "OutletPerformance" ADD CONSTRAINT "OutletPerformance_outletId_fkey" FOREIGN KEY ("outletId") REFERENCES "Outlet"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
