"use client";

import { useEffect, useMemo, useState } from "react";

import {
  ArrowDownRight,
  ShoppingCart,
  IndianRupee,
  Users,
  Target,
  TrendingUp,
  CalendarDays,
  Sparkles,
  AlertTriangle,
  Trophy,
  Activity,
  RefreshCw,
  AlertCircle,
  MapPin,
  BrainCircuit,
  Lightbulb,
  ShieldAlert,
  CheckCircle2,
  Building2,
  ArrowRight,
  CircleAlert,
  TrendingDown,
} from "lucide-react";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from "recharts";

import {
  getSalesAnalysis,
  SalesAnalysis,
  SalesRecord,
  OutletSales,
  SalesChannel,
  SalesPeriod,
  SalesInsight,
} from "@/services/salesApi";


/* =========================================
   CONSTANTS
========================================= */

const colors = [
  "#3b82f6",
  "#8b5cf6",
  "#06b6d4",
  "#f59e0b",
  "#10b981",
  "#f43f5e",
];

const currency = (value: number) =>
  "₹" + Math.round(value || 0).toLocaleString("en-IN");


/* =========================================
   CARD COMPONENT
========================================= */

function Card({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-2xl border border-slate-200/70 dark:border-slate-700/60
      bg-white dark:bg-slate-900 shadow-sm ${className}`}
    >
      {children}
    </div>
  );
}


/* =========================================
   PRIORITY BADGE
========================================= */

function PriorityBadge({
  priority,
}: {
  priority: string;
}) {
  const styles =
    priority === "high"
      ? "bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-400"
      : priority === "medium"
      ? "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400"
      : "bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-400";

  return (
    <span
      className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide ${styles}`}
    >
      {priority} Priority
    </span>
  );
}


/* =========================================
   INSIGHT TYPE BADGE
========================================= */

function InsightTypeBadge({
  type,
}: {
  type: string;
}) {
  const styles =
    type === "critical"
      ? "bg-rose-500"
      : type === "warning"
      ? "bg-amber-500"
      : type === "success"
      ? "bg-emerald-500"
      : "bg-blue-500";

  return (
    <span
      className={`w-2.5 h-2.5 rounded-full ${styles}`}
    />
  );
}


/* =========================================
   EMPTY CHART COMPONENT
========================================= */

function EmptyChart({
  message,
}: {
  message: string;
}) {
  return (
    <div className="h-[280px] flex flex-col items-center justify-center text-center">

      <Activity
        size={32}
        className="text-slate-300 dark:text-slate-700 mb-3"
      />

      <p className="text-sm font-medium text-slate-500">
        No Data Available
      </p>

      <p className="text-xs text-slate-400 mt-1">
        {message}
      </p>

    </div>
  );
}


/* =========================================
   MAIN COMPONENT
========================================= */

export default function SalesAgent() {

  const [period, setPeriod] =
    useState<SalesPeriod>("All Data");

  const [analysis, setAnalysis] =
    useState<SalesAnalysis | null>(null);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");


  /* =========================================
     LOAD SALES DATA
  ========================================= */

  const loadSalesData = async (
    selectedPeriod: SalesPeriod = period
  ) => {

    try {

      setLoading(true);
      setError("");

      const data =
        await getSalesAnalysis(selectedPeriod);

      setAnalysis(data);

    } catch (err) {

      console.error(
        "Failed to load sales data:",
        err
      );

      setError(
        "Failed to load sales data. Please check the backend server."
      );

    } finally {

      setLoading(false);

    }
  };


  /* =========================================
     LOAD WHEN PERIOD CHANGES
  ========================================= */

  useEffect(() => {

    loadSalesData(period);

  }, [period]);


  /* =========================================
     REAL API DATA
  ========================================= */

  const salesData: SalesRecord[] =
    analysis?.salesTrend || [];

  const outletSales: OutletSales[] =
    analysis?.outletRanking || [];

  const channelData: SalesChannel[] =
    analysis?.channels || [];

  const alerts =
    analysis?.alerts || [];

  const insights: SalesInsight[] =
    analysis?.insights || [];

  const executiveSummary =
    analysis?.executiveSummary;


  /* =========================================
     KPI DATA
  ========================================= */

  const totalSales =
    analysis?.kpis.totalSales || 0;

  const totalOrders =
    analysis?.kpis.totalOrders || 0;

  const avgOrderValue =
    analysis?.kpis.averageOrderValue || 0;

  const target =
    analysis?.kpis.target || 0;

  const targetPercentage =
    analysis?.kpis.targetPercentage || 0;

  const topOutlet =
    analysis?.topOutlet || null;

  const lowOutlet =
    analysis?.lowOutlet || null;


  /* =========================================
     OUTLET SORTING
  ========================================= */

  const sortedOutlets = useMemo(() => {

    return [...outletSales].sort(
      (a, b) => b.sales - a.sales
    );

  }, [outletSales]);


  /* =========================================
     LOADING UI
  ========================================= */

  if (loading) {

    return (
      <div className="space-y-6">

        <div className="flex items-center gap-3">

          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-blue-600 to-violet-600 flex items-center justify-center">

            <TrendingUp
              size={21}
              className="text-white"
            />

          </div>

          <div>

            <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
              AI Sales Intelligence
            </p>

            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
              Sales Agent
            </h1>

          </div>

        </div>

        <Card className="p-14">

          <div className="flex flex-col items-center justify-center gap-4">

            <div className="w-11 h-11 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />

            <div className="text-center">

              <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                Analyzing Sales Intelligence
              </p>

              <p className="text-xs text-slate-400 mt-1">
                Processing revenue, outlets and AI insights...
              </p>

            </div>

          </div>

        </Card>

      </div>
    );
  }


  /* =========================================
     ERROR UI
  ========================================= */

  if (error) {

    return (
      <div className="space-y-6">

        <Card className="p-10">

          <div className="flex flex-col items-center text-center gap-4">

            <AlertCircle
              size={42}
              className="text-rose-500"
            />

            <div>

              <h2 className="font-semibold text-slate-900 dark:text-white">
                Unable to Load Sales Intelligence
              </h2>

              <p className="text-sm text-slate-500 mt-2">
                {error}
              </p>

            </div>

            <button
              onClick={() => loadSalesData(period)}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium text-white
              bg-gradient-to-r from-blue-600 to-violet-600 hover:opacity-90"
            >

              <RefreshCw size={16} />

              Try Again

            </button>

          </div>

        </Card>

      </div>
    );
  }


  /* =========================================
     MAIN UI
  ========================================= */

  return (

    <div className="space-y-6 pb-8">


      {/* =====================================
         HEADER
      ===================================== */}

      <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-5">

        <div>

          <div className="flex items-center gap-3">

            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-600 flex items-center justify-center shadow-lg shadow-blue-500/20">

              <BrainCircuit
                size={23}
                className="text-white"
              />

            </div>

            <div>

              <div className="flex items-center gap-2">

                <p className="text-xs font-bold uppercase tracking-widest text-blue-600 dark:text-blue-400">
                  AI Sales Intelligence
                </p>

                <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-500/10 text-[10px] font-semibold text-emerald-600">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  Live Data
                </span>

              </div>

              <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
                Sales Performance Agent
              </h1>

            </div>

          </div>

          <p className="text-sm text-slate-500 dark:text-slate-400 mt-3 max-w-2xl">
            AI-powered revenue intelligence for outlet performance,
            sales risks, growth opportunities and management decisions.
          </p>

        </div>


        {/* PERIOD FILTER */}

        <div className="flex items-center gap-3">

          <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">

            <CalendarDays
              size={17}
              className="text-slate-400"
            />

            <select
              value={period}
              onChange={(e) =>
                setPeriod(
                  e.target.value as SalesPeriod
                )
              }
              className="bg-transparent text-sm font-medium text-slate-700 dark:text-slate-200 outline-none cursor-pointer"
            >

              <option value="All Data">
                All Data
              </option>

              <option value="This Month">
                This Month
              </option>

              <option value="Last Month">
                Last Month
              </option>

              <option value="This Year">
                This Year
              </option>

            </select>

          </div>


          <button
            onClick={() => loadSalesData(period)}
            className="w-10 h-10 rounded-xl border border-slate-200 dark:border-slate-700
            flex items-center justify-center bg-white dark:bg-slate-900
            hover:bg-slate-50 dark:hover:bg-slate-800 transition"
            title="Refresh Data"
          >

            <RefreshCw
              size={17}
              className="text-slate-500"
            />

          </button>

        </div>

      </div>


      {/* =====================================
         KPI CARDS
      ===================================== */}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">


        {/* TOTAL REVENUE */}

        <Card className="p-5">

          <div className="flex items-center justify-between">

            <div className="w-11 h-11 rounded-xl bg-blue-50 dark:bg-blue-500/10 flex items-center justify-center">

              <IndianRupee
                size={21}
                className="text-blue-600"
              />

            </div>

            <span className="text-[10px] font-bold uppercase tracking-wide text-blue-600">
              Revenue
            </span>

          </div>

          <p className="text-xs text-slate-500 mt-5">
            Total Sales Revenue
          </p>

          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
            {currency(totalSales)}
          </h2>

          <p className="text-xs text-slate-400 mt-2">
            Based on selected period
          </p>

        </Card>


        {/* TOTAL ORDERS */}

        <Card className="p-5">

          <div className="flex items-center justify-between">

            <div className="w-11 h-11 rounded-xl bg-violet-50 dark:bg-violet-500/10 flex items-center justify-center">

              <ShoppingCart
                size={20}
                className="text-violet-600"
              />

            </div>

            <span className="text-[10px] font-bold uppercase tracking-wide text-violet-600">
              Transactions
            </span>

          </div>

          <p className="text-xs text-slate-500 mt-5">
            Total Orders
          </p>

          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
            {totalOrders.toLocaleString("en-IN")}
          </h2>

          <p className="text-xs text-slate-400 mt-2">
            Recorded sales transactions
          </p>

        </Card>


        {/* AOV */}

        <Card className="p-5">

          <div className="flex items-center justify-between">

            <div className="w-11 h-11 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 flex items-center justify-center">

              <Target
                size={20}
                className="text-emerald-600"
              />

            </div>

            <span className="text-[10px] font-bold uppercase tracking-wide text-emerald-600">
              Efficiency
            </span>

          </div>

          <p className="text-xs text-slate-500 mt-5">
            Average Order Value
          </p>

          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
            {currency(avgOrderValue)}
          </h2>

          <p className="text-xs text-slate-400 mt-2">
            Revenue generated per order
          </p>

        </Card>


        {/* TARGET */}

        <Card className="p-5">

          <div className="flex items-center justify-between">

            <div className="w-11 h-11 rounded-xl bg-amber-50 dark:bg-amber-500/10 flex items-center justify-center">

              <Activity
                size={20}
                className="text-amber-600"
              />

            </div>

            <span className="text-[10px] font-bold uppercase tracking-wide text-amber-600">
              Target
            </span>

          </div>

          <div className="flex items-end justify-between mt-5">

            <div>

              <p className="text-xs text-slate-500">
                Target Achievement
              </p>

              <h2 className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
                {targetPercentage}%
              </h2>

            </div>

            <p className="text-[10px] text-slate-400">
              {currency(target)}
            </p>

          </div>

          <div className="mt-3 h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">

            <div
              className={`h-full rounded-full ${
                targetPercentage >= 100
                  ? "bg-emerald-500"
                  : targetPercentage >= 80
                  ? "bg-amber-500"
                  : "bg-rose-500"
              }`}
              style={{
                width: `${Math.min(
                  targetPercentage,
                  100
                )}%`,
              }}
            />

          </div>

          <p className="text-xs text-slate-400 mt-2">
            Current performance against target
          </p>

        </Card>

      </div>


      {/* =====================================
         EXECUTIVE AI SUMMARY
      ===================================== */}

      {executiveSummary && (

        <Card className="overflow-hidden">

          <div className="p-5 border-b border-slate-100 dark:border-slate-800 bg-gradient-to-r from-blue-50/80 via-indigo-50/40 to-violet-50/60 dark:from-blue-500/5 dark:via-indigo-500/5 dark:to-violet-500/5">

            <div className="flex items-center gap-3">

              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-violet-600 flex items-center justify-center">

                <BrainCircuit
                  size={20}
                  className="text-white"
                />

              </div>

              <div>

                <p className="text-xs font-bold uppercase tracking-widest text-blue-600">
                  Management Intelligence
                </p>

                <h2 className="font-bold text-slate-900 dark:text-white">
                  AI Executive Sales Summary
                </h2>

              </div>

            </div>

          </div>


          <div className="p-5 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4">


            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50">

              <Activity
                size={17}
                className="text-blue-500 mb-2"
              />

              <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">
                Overall Performance
              </p>

              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mt-2">
                {executiveSummary.overallPerformance}
              </p>

            </div>


            <div className="p-4 rounded-xl bg-emerald-50/60 dark:bg-emerald-500/5">

              <Trophy
                size={17}
                className="text-emerald-500 mb-2"
              />

              <p className="text-[10px] font-bold uppercase tracking-wide text-emerald-600">
                Key Finding
              </p>

              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mt-2">
                {executiveSummary.keyFinding}
              </p>

            </div>


            <div className="p-4 rounded-xl bg-rose-50/60 dark:bg-rose-500/5">

              <ShieldAlert
                size={17}
                className="text-rose-500 mb-2"
              />

              <p className="text-[10px] font-bold uppercase tracking-wide text-rose-600">
                Biggest Risk
              </p>

              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mt-2">
                {executiveSummary.biggestRisk}
              </p>

            </div>


            <div className="p-4 rounded-xl bg-amber-50/60 dark:bg-amber-500/5">

              <Lightbulb
                size={17}
                className="text-amber-500 mb-2"
              />

              <p className="text-[10px] font-bold uppercase tracking-wide text-amber-600">
                Opportunity
              </p>

              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mt-2">
                {executiveSummary.biggestOpportunity}
              </p>

            </div>


            <div className="p-4 rounded-xl bg-violet-50/60 dark:bg-violet-500/5">

              <Target
                size={17}
                className="text-violet-500 mb-2"
              />

              <p className="text-[10px] font-bold uppercase tracking-wide text-violet-600">
                Management Action
              </p>

              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mt-2">
                {executiveSummary.managementRecommendation}
              </p>

            </div>

          </div>

        </Card>

      )}


      {/* =====================================
         SALES TREND + CHANNEL
      ===================================== */}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">


        {/* SALES TREND */}

        <Card className="p-5 xl:col-span-2">

          <div className="flex items-center justify-between mb-5">

            <div>

              <h2 className="font-semibold text-slate-900 dark:text-white">
                Revenue Trend Analysis
              </h2>

              <p className="text-xs text-slate-400 mt-1">
                Monthly revenue and transaction performance
              </p>

            </div>

            <div className="w-9 h-9 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 flex items-center justify-center">

              <TrendingUp
                size={18}
                className="text-emerald-500"
              />

            </div>

          </div>


          {salesData.length > 0 ? (

            <ResponsiveContainer
              width="100%"
              height={280}
            >

              <AreaChart data={salesData}>

                <defs>

                  <linearGradient
                    id="salesGradient"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >

                    <stop
                      offset="0%"
                      stopColor="#3b82f6"
                      stopOpacity={0.35}
                    />

                    <stop
                      offset="100%"
                      stopColor="#3b82f6"
                      stopOpacity={0}
                    />

                  </linearGradient>

                </defs>


                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#e2e8f0"
                />


                <XAxis
                  dataKey="month"
                  tick={{
                    fontSize: 11,
                    fill: "#94a3b8",
                  }}
                  axisLine={false}
                  tickLine={false}
                />


                <YAxis
                  tick={{
                    fontSize: 11,
                    fill: "#94a3b8",
                  }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(value) =>
                    `₹${Math.round(value / 1000)}K`
                  }
                />


                <Tooltip
                  formatter={(value) => [
                    currency(Number(value)),
                    "Revenue",
                  ]}
                  contentStyle={{
                    borderRadius: "12px",
                    border: "1px solid #e2e8f0",
                  }}
                />


                <Area
                  type="monotone"
                  dataKey="sales"
                  stroke="#3b82f6"
                  strokeWidth={3}
                  fill="url(#salesGradient)"
                />

              </AreaChart>

            </ResponsiveContainer>

          ) : (

            <EmptyChart
              message="No sales trend data available for this period."
            />

          )}

        </Card>


        {/* CHANNEL */}

        <Card className="p-5">

          <div className="flex items-center justify-between mb-4">

            <div>

              <h2 className="font-semibold text-slate-900 dark:text-white">
                Sales Channels
              </h2>

              <p className="text-xs text-slate-400 mt-1">
                Revenue distribution
              </p>

            </div>

            <Users
              size={18}
              className="text-violet-500"
            />

          </div>


          {channelData.length > 0 ? (

            <>

              <ResponsiveContainer
                width="100%"
                height={210}
              >

                <PieChart>

                  <Pie
                    data={channelData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={75}
                    innerRadius={48}
                  >

                    {channelData.map(
                      (_, index) => (

                        <Cell
                          key={index}
                          fill={
                            colors[
                              index % colors.length
                            ]
                          }
                        />

                      )
                    )}

                  </Pie>

                  <Tooltip />

                </PieChart>

              </ResponsiveContainer>


              <div className="space-y-2.5 mt-2">

                {channelData.map(
                  (channel, index) => (

                    <div
                      key={channel.name}
                      className="flex items-center justify-between text-xs"
                    >

                      <div className="flex items-center gap-2">

                        <span
                          className="w-2.5 h-2.5 rounded-full"
                          style={{
                            backgroundColor:
                              colors[
                                index % colors.length
                              ],
                          }}
                        />

                        <span className="text-slate-600 dark:text-slate-300">
                          {channel.name}
                        </span>

                      </div>

                      <span className="font-bold text-slate-800 dark:text-white">
                        {channel.value}%
                      </span>

                    </div>

                  )
                )}

              </div>

            </>

          ) : (

            <EmptyChart
              message="No channel data available."
            />

          )}

        </Card>

      </div>


      {/* =====================================
         OUTLET PERFORMANCE CHART
      ===================================== */}

      <Card className="p-5">

        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-5">

          <div>

            <h2 className="font-semibold text-slate-900 dark:text-white">
              City & Outlet Revenue Performance
            </h2>

            <p className="text-xs text-slate-400 mt-1">
              Compare sales performance across franchise locations
            </p>

          </div>

          <div className="flex items-center gap-2 text-xs text-slate-500">

            <Building2 size={15} />

            {sortedOutlets.length} Active Locations

          </div>

        </div>


        {sortedOutlets.length > 0 ? (

          <ResponsiveContainer
            width="100%"
            height={340}
          >

            <BarChart data={sortedOutlets}>

              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#e2e8f0"
              />


              <XAxis
                dataKey="name"
                tick={{
                  fontSize: 10,
                  fill: "#94a3b8",
                }}
                axisLine={false}
                tickLine={false}
              />


              <YAxis
                tick={{
                  fontSize: 11,
                  fill: "#94a3b8",
                }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(value) =>
                  `₹${Math.round(value / 1000)}K`
                }
              />


              <Tooltip
                formatter={(value) => [
                  currency(Number(value)),
                  "Revenue",
                ]}
              />


              <Bar
                dataKey="sales"
                fill="#8b5cf6"
                radius={[8, 8, 0, 0]}
              />

            </BarChart>

          </ResponsiveContainer>

        ) : (

          <EmptyChart
            message="No outlet performance data available."
          />

        )}

      </Card>


      {/* =====================================
         OUTLET RANKING TABLE
      ===================================== */}

      <Card className="overflow-hidden">

        <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">

          <div>

            <h2 className="font-semibold text-slate-900 dark:text-white">
              Outlet Performance Ranking
            </h2>

            <p className="text-xs text-slate-400 mt-1">
              City-wise revenue, orders and performance status
            </p>

          </div>

          <Trophy
            size={19}
            className="text-amber-500"
          />

        </div>


        <div className="overflow-x-auto">

          <table className="w-full text-sm">

            <thead className="bg-slate-50 dark:bg-slate-800/50">

              <tr>

                <th className="text-left px-5 py-3 text-[10px] uppercase tracking-wider text-slate-400">
                  Rank
                </th>

                <th className="text-left px-5 py-3 text-[10px] uppercase tracking-wider text-slate-400">
                  Outlet
                </th>

                <th className="text-left px-5 py-3 text-[10px] uppercase tracking-wider text-slate-400">
                  City / Region
                </th>

                <th className="text-right px-5 py-3 text-[10px] uppercase tracking-wider text-slate-400">
                  Revenue
                </th>

                <th className="text-right px-5 py-3 text-[10px] uppercase tracking-wider text-slate-400">
                  Orders
                </th>

                <th className="text-right px-5 py-3 text-[10px] uppercase tracking-wider text-slate-400">
                  AOV
                </th>

                <th className="text-center px-5 py-3 text-[10px] uppercase tracking-wider text-slate-400">
                  Status
                </th>

              </tr>

            </thead>


            <tbody>

              {sortedOutlets.map(
                (outlet, index) => (

                  <tr
                    key={`${outlet.name}-${index}`}
                    className="border-t border-slate-100 dark:border-slate-800"
                  >

                    <td className="px-5 py-4">

                      <span
                        className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold ${
                          index === 0
                            ? "bg-amber-100 text-amber-700"
                            : index === 1
                            ? "bg-slate-200 text-slate-600"
                            : index === 2
                            ? "bg-orange-100 text-orange-700"
                            : "bg-slate-100 text-slate-500 dark:bg-slate-800"
                        }`}
                      >
                        {index + 1}
                      </span>

                    </td>


                    <td className="px-5 py-4">

                      <p className="font-semibold text-slate-800 dark:text-white">
                        {outlet.name}
                      </p>

                    </td>


                    <td className="px-5 py-4">

                      <div className="flex items-center gap-2">

                        <MapPin
                          size={14}
                          className="text-slate-400"
                        />

                        <div>

                          <p className="text-xs font-medium text-slate-700 dark:text-slate-300">
                            {outlet.city || "Unknown"}
                          </p>

                          <p className="text-[10px] text-slate-400">
                            {outlet.region || "No region"}
                          </p>

                        </div>

                      </div>

                    </td>


                    <td className="px-5 py-4 text-right font-semibold text-slate-800 dark:text-white">

                      {currency(outlet.sales)}

                    </td>


                    <td className="px-5 py-4 text-right text-slate-600 dark:text-slate-300">

                      {outlet.orders}

                    </td>


                    <td className="px-5 py-4 text-right text-slate-600 dark:text-slate-300">

                      {currency(
                        outlet.averageOrderValue ||
                        outlet.sales / Math.max(outlet.orders, 1)
                      )}

                    </td>


                    <td className="px-5 py-4 text-center">

                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${
                          outlet.performance === "high"
                            ? "bg-emerald-100 text-emerald-700"
                            : outlet.performance === "low"
                            ? "bg-rose-100 text-rose-700"
                            : "bg-amber-100 text-amber-700"
                        }`}
                      >

                        {outlet.performance || "medium"}

                      </span>

                    </td>

                  </tr>

                )
              )}

            </tbody>

          </table>

        </div>

      </Card>


      {/* =====================================
         TOP + LOW OUTLET
      ===================================== */}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">


        {/* TOP */}

        <Card className="p-5 border-emerald-100 dark:border-emerald-500/20">

          <div className="flex items-center justify-between">

            <div className="flex items-center gap-3">

              <div className="w-11 h-11 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 flex items-center justify-center">

                <Trophy
                  size={21}
                  className="text-emerald-600"
                />

              </div>

              <div>

                <p className="text-xs text-slate-500">
                  Best Performing Location
                </p>

                <h2 className="font-bold text-slate-900 dark:text-white">
                  {topOutlet?.name || "No Data"}
                </h2>

              </div>

            </div>

            <TrendingUp
              className="text-emerald-500"
              size={22}
            />

          </div>


          <div className="grid grid-cols-3 gap-4 mt-6">

            <div>

              <p className="text-[10px] uppercase text-slate-400">
                City
              </p>

              <p className="text-sm font-semibold text-slate-700 dark:text-white mt-1">
                {topOutlet?.city || "-"}
              </p>

            </div>

            <div>

              <p className="text-[10px] uppercase text-slate-400">
                Revenue
              </p>

              <p className="text-sm font-bold text-emerald-600 mt-1">
                {currency(topOutlet?.sales || 0)}
              </p>

            </div>

            <div>

              <p className="text-[10px] uppercase text-slate-400">
                Orders
              </p>

              <p className="text-sm font-semibold text-slate-700 dark:text-white mt-1">
                {topOutlet?.orders || 0}
              </p>

            </div>

          </div>

        </Card>


        {/* LOW */}

        <Card className="p-5 border-rose-100 dark:border-rose-500/20">

          <div className="flex items-center justify-between">

            <div className="flex items-center gap-3">

              <div className="w-11 h-11 rounded-xl bg-rose-50 dark:bg-rose-500/10 flex items-center justify-center">

                <TrendingDown
                  size={21}
                  className="text-rose-600"
                />

              </div>

              <div>

                <p className="text-xs text-slate-500">
                  Location Requiring Attention
                </p>

                <h2 className="font-bold text-slate-900 dark:text-white">
                  {lowOutlet?.name || "No Data"}
                </h2>

              </div>

            </div>

            <CircleAlert
              className="text-rose-500"
              size={22}
            />

          </div>


          <div className="grid grid-cols-3 gap-4 mt-6">

            <div>

              <p className="text-[10px] uppercase text-slate-400">
                City
              </p>

              <p className="text-sm font-semibold text-slate-700 dark:text-white mt-1">
                {lowOutlet?.city || "-"}
              </p>

            </div>

            <div>

              <p className="text-[10px] uppercase text-slate-400">
                Revenue
              </p>

              <p className="text-sm font-bold text-rose-600 mt-1">
                {currency(lowOutlet?.sales || 0)}
              </p>

            </div>

            <div>

              <p className="text-[10px] uppercase text-slate-400">
                Orders
              </p>

              <p className="text-sm font-semibold text-slate-700 dark:text-white mt-1">
                {lowOutlet?.orders || 0}
              </p>

            </div>

          </div>

        </Card>

      </div>


      {/* =====================================
         SALES ALERTS
      ===================================== */}

      {alerts.length > 0 && (

        <Card className="p-5">

          <div className="flex items-center gap-2 mb-5">

            <AlertTriangle
              size={19}
              className="text-amber-500"
            />

            <div>

              <h2 className="font-semibold text-slate-900 dark:text-white">
                Automated Sales Alerts
              </h2>

              <p className="text-xs text-slate-400">
                Rule-based risk detection from live data
              </p>

            </div>

          </div>


          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

            {alerts.map(
              (alert, index) => (

                <div
                  key={index}
                  className={`p-4 rounded-xl border ${
                    alert.type === "critical"
                      ? "border-rose-200 bg-rose-50 dark:bg-rose-500/10"
                      : alert.type === "warning"
                      ? "border-amber-200 bg-amber-50 dark:bg-amber-500/10"
                      : "border-blue-200 bg-blue-50 dark:bg-blue-500/10"
                  }`}
                >

                  <div className="flex items-start gap-3">

                    <AlertTriangle
                      size={17}
                      className={
                        alert.type === "critical"
                          ? "text-rose-500"
                          : alert.type === "warning"
                          ? "text-amber-500"
                          : "text-blue-500"
                      }
                    />

                    <div>

                      <p className="text-sm font-semibold text-slate-900 dark:text-white">
                        {alert.title}
                      </p>

                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                        {alert.message}
                      </p>

                    </div>

                  </div>

                </div>

              )
            )}

          </div>

        </Card>

      )}


      {/* =====================================
         AI INTELLIGENCE CENTER
      ===================================== */}

      <Card className="overflow-hidden">

        <div className="p-5 md:p-6 bg-gradient-to-r from-slate-900 via-blue-950 to-violet-950">

          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">

            <div className="flex items-center gap-4">

              <div className="w-12 h-12 rounded-2xl bg-white/10 border border-white/15 flex items-center justify-center">

                <BrainCircuit
                  size={24}
                  className="text-blue-300"
                />

              </div>

              <div>

                <div className="flex items-center gap-2">

                  <p className="text-xs font-bold uppercase tracking-widest text-blue-300">
                    Artificial Intelligence
                  </p>

                  <span className="px-2 py-0.5 rounded-full bg-emerald-400/15 text-[10px] font-bold text-emerald-300">
                    AI ANALYSIS
                  </span>

                </div>

                <h2 className="text-lg font-bold text-white mt-1">
                  Sales Intelligence Center
                </h2>

                <p className="text-xs text-slate-300 mt-1">
                  AI identifies specific business issues, risks and recommended actions.
                </p>

              </div>

            </div>


            <div className="text-left md:text-right">

              <p className="text-2xl font-bold text-white">
                {insights.length}
              </p>

              <p className="text-[10px] uppercase tracking-wider text-slate-400">
                Intelligence Findings
              </p>

            </div>

          </div>

        </div>


        {/* INSIGHTS */}

        <div className="p-5 md:p-6 space-y-5">

          {insights.length === 0 ? (

            <div className="py-12 text-center">

              <BrainCircuit
                size={34}
                className="mx-auto text-slate-300 dark:text-slate-700"
              />

              <p className="text-sm font-medium text-slate-500 mt-3">
                No AI insights available
              </p>

            </div>

          ) : (

            insights.map(
              (insight, index) => (

                <div
                  key={insight.id || index}
                  className="rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden"
                >


                  {/* INSIGHT HEADER */}

                  <div className="p-4 md:p-5 border-b border-slate-100 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/30">

                    <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">

                      <div className="flex items-start gap-3">

                        <div
                          className={`mt-1 w-10 h-10 rounded-xl flex items-center justify-center ${
                            insight.type === "critical"
                              ? "bg-rose-100 dark:bg-rose-500/10"
                              : insight.type === "warning"
                              ? "bg-amber-100 dark:bg-amber-500/10"
                              : insight.type === "success"
                              ? "bg-emerald-100 dark:bg-emerald-500/10"
                              : "bg-blue-100 dark:bg-blue-500/10"
                          }`}
                        >

                          {insight.type === "critical" ? (
                            <ShieldAlert
                              size={19}
                              className="text-rose-500"
                            />
                          ) : insight.type === "warning" ? (
                            <AlertTriangle
                              size={19}
                              className="text-amber-500"
                            />
                          ) : insight.type === "success" ? (
                            <CheckCircle2
                              size={19}
                              className="text-emerald-500"
                            />
                          ) : (
                            <Lightbulb
                              size={19}
                              className="text-blue-500"
                            />
                          )}

                        </div>


                        <div>

                          <div className="flex items-center gap-2 mb-1">

                            <InsightTypeBadge
                              type={insight.type}
                            />

                            <span className="text-[10px] uppercase tracking-widest font-bold text-slate-400">
                              {insight.category}
                            </span>

                          </div>

                          <h3 className="font-bold text-slate-900 dark:text-white">
                            {insight.title}
                          </h3>

                          <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-slate-500">

                            <span className="flex items-center gap-1">

                              <MapPin size={13} />

                              {insight.city}

                            </span>

                            <span className="flex items-center gap-1">

                              <Building2 size={13} />

                              {insight.outlet}

                            </span>

                          </div>

                        </div>

                      </div>


                      <PriorityBadge
                        priority={insight.priority}
                      />

                    </div>

                  </div>


                  {/* INSIGHT DETAILS */}

                  <div className="p-5 grid grid-cols-1 lg:grid-cols-2 gap-4">


                    {/* ISSUE */}

                    <div className="p-4 rounded-xl border border-rose-100 bg-rose-50/50 dark:border-rose-500/10 dark:bg-rose-500/5">

                      <div className="flex items-center gap-2 mb-2">

                        <CircleAlert
                          size={16}
                          className="text-rose-500"
                        />

                        <p className="text-xs font-bold uppercase tracking-wide text-rose-600">
                          Issue Detected
                        </p>

                      </div>

                      <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                        {insight.issue}
                      </p>

                    </div>


                    {/* ROOT CAUSE */}

                    <div className="p-4 rounded-xl border border-amber-100 bg-amber-50/50 dark:border-amber-500/10 dark:bg-amber-500/5">

                      <div className="flex items-center gap-2 mb-2">

                        <BrainCircuit
                          size={16}
                          className="text-amber-500"
                        />

                        <p className="text-xs font-bold uppercase tracking-wide text-amber-600">
                          Root Cause Analysis
                        </p>

                      </div>

                      <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                        {insight.rootCause}
                      </p>

                    </div>


                    {/* BUSINESS IMPACT */}

                    <div className="p-4 rounded-xl border border-violet-100 bg-violet-50/50 dark:border-violet-500/10 dark:bg-violet-500/5">

                      <div className="flex items-center gap-2 mb-2">

                        <TrendingDown
                          size={16}
                          className="text-violet-500"
                        />

                        <p className="text-xs font-bold uppercase tracking-wide text-violet-600">
                          Business Impact
                        </p>

                      </div>

                      <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                        {insight.businessImpact}
                      </p>

                    </div>


                    {/* EXPECTED IMPACT */}

                    <div className="p-4 rounded-xl border border-emerald-100 bg-emerald-50/50 dark:border-emerald-500/10 dark:bg-emerald-500/5">

                      <div className="flex items-center gap-2 mb-2">

                        <TrendingUp
                          size={16}
                          className="text-emerald-500"
                        />

                        <p className="text-xs font-bold uppercase tracking-wide text-emerald-600">
                          Expected Outcome
                        </p>

                      </div>

                      <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                        {insight.expectedImpact}
                      </p>

                    </div>

                  </div>


                  {/* RECOMMENDATION */}

                  <div className="px-5 pb-5">

                    <div className="p-4 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 text-white">

                      <div className="flex gap-3">

                        <div className="w-9 h-9 shrink-0 rounded-lg bg-white/15 flex items-center justify-center">

                          <Target size={17} />

                        </div>

                        <div>

                          <p className="text-xs font-bold uppercase tracking-wide text-blue-100">
                            Recommended Management Action
                          </p>

                          <p className="text-xs leading-relaxed mt-2 text-white/90">
                            {insight.recommendation}
                          </p>

                        </div>

                      </div>

                    </div>

                  </div>

                </div>

              )
            )

          )}

        </div>

      </Card>


      {/* =====================================
         MANAGEMENT FOOTER
      ===================================== */}

      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 px-5 py-4 rounded-2xl border border-blue-100 dark:border-blue-500/10 bg-blue-50/60 dark:bg-blue-500/5">

        <div className="flex items-center gap-3">

          <div className="w-9 h-9 rounded-lg bg-blue-100 dark:bg-blue-500/10 flex items-center justify-center">

            <BrainCircuit
              size={18}
              className="text-blue-600"
            />

          </div>

          <div>

            <p className="text-xs font-semibold text-slate-800 dark:text-white">
              AI-Powered Decision Support
            </p>

            <p className="text-[11px] text-slate-500 mt-0.5">
              Analysis combines real PostgreSQL sales data, rule-based intelligence and Gemini AI insights.
            </p>

          </div>

        </div>

        <div className="flex items-center gap-2 text-xs font-medium text-blue-600">

          Review Intelligence

          <ArrowRight size={15} />

        </div>

      </div>

    </div>
  );
}