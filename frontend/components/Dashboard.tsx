import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Activity,
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  BarChart3,
  Bell,
  Boxes,
  Brain,
  Building2,
  CheckCircle2,
  ChevronDown,
  CircleDollarSign,
  Clock3,
  Gauge,
  Layers3,
  Megaphone,
  PackageCheck,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  Store,
  Target,
  TrendingUp,
  Users,
  WalletCards,
  Zap,
} from "lucide-react";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Line,
  Pie,
  PieChart,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

/* =========================================================
   TYPES
========================================================= */

type Range = "7D" | "30D" | "90D";

type KPI = {
  label: string;
  value: string;
  trend: string;
  positive: boolean;
  icon: React.ElementType;
  spark: number[];
  note: string;
};

/* =========================================================
   DEMO DATA
   Frontend-only for presentation/demo.
========================================================= */

const salesTrend = [
  { day: "Mon", revenue: 42000, target: 40000, orders: 318 },
  { day: "Tue", revenue: 46500, target: 43000, orders: 342 },
  { day: "Wed", revenue: 43800, target: 44000, orders: 331 },
  { day: "Thu", revenue: 51200, target: 47000, orders: 381 },
  { day: "Fri", revenue: 54800, target: 50000, orders: 409 },
  { day: "Sat", revenue: 62100, target: 57000, orders: 462 },
  { day: "Sun", revenue: 58600, target: 56000, orders: 437 },
];

const regionalRevenue = [
  { region: "North", revenue: 128000, growth: 12, outlets: 18, score: 88 },
  { region: "South", revenue: 154000, growth: 18, outlets: 22, score: 94 },
  { region: "East", revenue: 97000, growth: 7, outlets: 14, score: 76 },
  { region: "West", revenue: 142000, growth: 15, outlets: 20, score: 91 },
  { region: "Central", revenue: 116000, growth: 10, outlets: 16, score: 84 },
];

const outletHealth = [
  { name: "Healthy", value: 62 },
  { name: "Watch", value: 24 },
  { name: "At Risk", value: 10 },
  { name: "Critical", value: 4 },
];

const inventoryTrend = [
  { category: "Beverages", healthy: 82, low: 13, over: 5 },
  { category: "Snacks", healthy: 74, low: 19, over: 7 },
  { category: "Meals", healthy: 68, low: 24, over: 8 },
  { category: "Desserts", healthy: 88, low: 9, over: 3 },
  { category: "Essentials", healthy: 79, low: 15, over: 6 },
];

const stockCover = [
  { sku: "Coffee", cover: 5.8, reorder: 3 },
  { sku: "Milk", cover: 2.4, reorder: 3 },
  { sku: "Sandwich", cover: 1.8, reorder: 2 },
  { sku: "Juice", cover: 6.2, reorder: 4 },
  { sku: "Dessert", cover: 3.1, reorder: 3 },
];

const staffTrend = [
  { day: "Mon", attendance: 94, productivity: 87 },
  { day: "Tue", attendance: 96, productivity: 91 },
  { day: "Wed", attendance: 92, productivity: 85 },
  { day: "Thu", attendance: 95, productivity: 93 },
  { day: "Fri", attendance: 97, productivity: 95 },
  { day: "Sat", attendance: 98, productivity: 96 },
  { day: "Sun", attendance: 96, productivity: 92 },
];

const shiftCoverage = [
  { shift: "Morning", scheduled: 96, actual: 94 },
  { shift: "Afternoon", scheduled: 92, actual: 89 },
  { shift: "Evening", scheduled: 98, actual: 96 },
];

const marketingTrend = [
  { channel: "Social", spend: 42000, revenue: 128000 },
  { channel: "Search", spend: 36000, revenue: 112000 },
  { channel: "Email", spend: 18000, revenue: 74000 },
  { channel: "Offers", spend: 29000, revenue: 93000 },
];

const campaignPerformance = [
  { name: "Summer Refresh", roi: 4.2, conversion: 7.8, spend: 24000 },
  { name: "Weekend Offer", roi: 3.8, conversion: 6.9, spend: 19000 },
  { name: "Loyalty Push", roi: 3.4, conversion: 6.2, spend: 16000 },
];

const auditTrend = [
  { month: "Apr", score: 84, issues: 19 },
  { month: "May", score: 87, issues: 16 },
  { month: "Jun", score: 89, issues: 13 },
  { month: "Jul", score: 91, issues: 11 },
  { month: "Aug", score: 93, issues: 8 },
];

const auditCategories = [
  { name: "Safety", value: 96 },
  { name: "Hygiene", value: 94 },
  { name: "Process", value: 91 },
  { name: "Cash", value: 89 },
];

const regionalRadar = [
  { metric: "Sales", North: 82, South: 94, East: 73, West: 88 },
  { metric: "Inventory", North: 86, South: 91, East: 70, West: 84 },
  { metric: "Staff", North: 90, South: 95, East: 78, West: 87 },
  { metric: "Audit", North: 88, South: 92, East: 76, West: 91 },
  { metric: "Marketing", North: 79, South: 90, East: 72, West: 85 },
];

const topOutlets = [
  { name: "Indiranagar Central", region: "South", revenue: "₹68.4K", health: 96, growth: 21 },
  { name: "Koramangala Hub", region: "South", revenue: "₹64.8K", health: 94, growth: 18 },
  { name: "MG Road Prime", region: "West", revenue: "₹61.2K", health: 92, growth: 16 },
  { name: "Park Street", region: "East", revenue: "₹58.7K", health: 90, growth: 13 },
  { name: "Connaught Place", region: "North", revenue: "₹56.3K", health: 89, growth: 11 },
];

const riskOutlets = [
  { name: "Salt Lake Outlet", region: "East", issue: "Low stock", score: 61 },
  { name: "Whitefield Express", region: "South", issue: "Staff coverage", score: 67 },
  { name: "Andheri Market", region: "West", issue: "Audit finding", score: 69 },
  { name: "Noida Sector 18", region: "North", issue: "Sales decline", score: 72 },
];

const alerts = [
  {
    severity: "critical",
    title: "Stockout risk detected",
    detail: "12 SKUs may fall below safety stock within 4 hours.",
    action: "Review inventory",
  },
  {
    severity: "warning",
    title: "Staff coverage below target",
    detail: "3 outlets are below the recommended shift coverage.",
    action: "Review roster",
  },
  {
    severity: "info",
    title: "Campaign opportunity",
    detail: "South conversion is 16% above network average.",
    action: "View campaign",
  },
  {
    severity: "warning",
    title: "Audit exception",
    detail: "2 high-priority compliance items need owner assignment.",
    action: "Open audit",
  },
];

const kpis: KPI[] = [
  {
    label: "Network Revenue",
    value: "₹5.82L",
    trend: "+14.8%",
    positive: true,
    icon: CircleDollarSign,
    spark: [38, 42, 39, 51, 54, 62, 59],
    note: "vs previous period",
  },
  {
    label: "Revenue vs Target",
    value: "108.4%",
    trend: "+8.4%",
    positive: true,
    icon: Target,
    spark: [72, 78, 81, 85, 91, 102, 108],
    note: "target achievement",
  },
  {
    label: "Outlet Health",
    value: "91/100",
    trend: "+3.2%",
    positive: true,
    icon: Gauge,
    spark: [82, 84, 85, 87, 88, 90, 91],
    note: "network health score",
  },
  {
    label: "Inventory Health",
    value: "86%",
    trend: "-2.1%",
    positive: false,
    icon: Boxes,
    spark: [91, 90, 89, 88, 87, 87, 86],
    note: "stock availability",
  },
  {
    label: "Workforce Coverage",
    value: "94%",
    trend: "+2.7%",
    positive: true,
    icon: Users,
    spark: [88, 90, 89, 92, 93, 94, 94],
    note: "shift coverage",
  },
  {
    label: "Audit Compliance",
    value: "93%",
    trend: "+4.6%",
    positive: true,
    icon: ShieldCheck,
    spark: [84, 87, 89, 91, 92, 92, 93],
    note: "compliance score",
  },
];

/* =========================================================
   HELPERS
========================================================= */

const formatINR = (value: number) =>
  `₹${value.toLocaleString("en-IN")}`;

const formatCompactINR = (value: number) =>
  value >= 100000
    ? `₹${(value / 100000).toFixed(1)}L`
    : `₹${(value / 1000).toFixed(0)}K`;

function Sparkline({ data }: { data: number[] }) {
  const points = data
    .map((v, i) => {
      const x = (i / (data.length - 1)) * 100;
      const min = Math.min(...data);
      const max = Math.max(...data);
      const y = 30 - ((v - min) / Math.max(1, max - min)) * 24;
      return `${x},${y}`;
    })
    .join(" ");

  return (
    <svg viewBox="0 0 100 32" className="w-full h-8 overflow-visible">
      <polyline
        points={points}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="text-blue-500"
      />
    </svg>
  );
}

function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2.5 shadow-2xl">
      <p className="text-[11px] font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
        {label}
      </p>
      {payload.map((item: any) => (
        <p
          key={item.dataKey}
          className="text-[10px] text-slate-500 dark:text-slate-400"
        >
          {item.name}:{" "}
          <span className="font-semibold text-slate-800 dark:text-white">
            {typeof item.value === "number" && item.value > 1000
              ? formatINR(item.value)
              : item.value}
          </span>
        </p>
      ))}
    </div>
  );
}

function Card({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-2xl border border-slate-200/80 dark:border-slate-700/60
      bg-white dark:bg-slate-900/80 shadow-sm hover:shadow-md transition-shadow ${className}`}
    >
      {children}
    </div>
  );
}

function SectionHeader({
  eyebrow,
  title,
  icon: Icon,
  right,
}: {
  eyebrow?: string;
  title: string;
  icon?: React.ElementType;
  right?: React.ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-4 mb-5">
      <div>
        {eyebrow && (
          <p className="text-[10px] uppercase tracking-[0.18em] font-bold text-blue-600 dark:text-blue-400 mb-1.5">
            {eyebrow}
          </p>
        )}
        <div className="flex items-center gap-2">
          {Icon && (
            <Icon
              size={17}
              className="text-slate-500 dark:text-slate-400"
            />
          )}
          <h2 className="text-[15px] font-bold text-slate-900 dark:text-white">
            {title}
          </h2>
        </div>
      </div>
      {right}
    </div>
  );
}

function ProgressBar({
  value,
  label,
  valueLabel,
}: {
  value: number;
  label: string;
  valueLabel?: string;
}) {
  return (
    <div>
      <div className="flex justify-between mb-1.5">
        <span className="text-[10px] text-slate-500 dark:text-slate-400">
          {label}
        </span>
        <span className="text-[10px] font-bold text-slate-700 dark:text-slate-200">
          {valueLabel ?? `${value}%`}
        </span>
      </div>
      <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${Math.min(value, 100)}%` }}
          transition={{ duration: 0.8 }}
          className="h-full rounded-full bg-gradient-to-r from-blue-500 to-indigo-500"
        />
      </div>
    </div>
  );
}

/* =========================================================
   DASHBOARD
========================================================= */

export default function Dashboard() {
  const [range, setRange] = useState<Range>("7D");
  const [region, setRegion] = useState("All Regions");
  const [refreshing, setRefreshing] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const totalRegionalRevenue = useMemo(
    () => regionalRevenue.reduce((sum, item) => sum + item.revenue, 0),
    []
  );

  const totalOrders = useMemo(
    () => salesTrend.reduce((sum, item) => sum + item.orders, 0),
    []
  );

  const avgOrderValue = Math.round(
    salesTrend.reduce((sum, item) => sum + item.revenue, 0) / totalOrders
  );

  const refreshDashboard = () => {
    setRefreshing(true);
    window.setTimeout(() => setRefreshing(false), 900);
  };

  return (
    <main className="w-full min-h-full bg-slate-50/40 dark:bg-slate-950/20 px-4 py-5 md:px-6 md:py-7 xl:px-8 2xl:px-10">
      <div className="max-w-[1800px] mx-auto space-y-6">

        {/* =====================================================
            HEADER / COMMAND BAR
        ====================================================== */}
        <section className="relative overflow-hidden rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
          <div className="absolute -top-32 -right-20 w-72 h-72 rounded-full bg-blue-500/10 blur-3xl pointer-events-none" />
          <div className="absolute -bottom-40 left-1/3 w-80 h-80 rounded-full bg-purple-500/10 blur-3xl pointer-events-none" />

          <div className="relative px-5 py-5 md:px-7 md:py-6">
            <div className="flex flex-col 2xl:flex-row 2xl:items-center 2xl:justify-between gap-5">
              <div className="flex items-start gap-3">
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/20 shrink-0">
                  <Activity size={21} />
                </div>

                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-[10px] uppercase tracking-[0.22em] font-bold text-blue-600 dark:text-blue-400">
                      Franchise Analyze
                    </p>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[9px] font-bold">
                      VISUAL MODE
                    </span>
                  </div>

                  <h1 className="mt-1 text-2xl md:text-3xl xl:text-[34px] leading-tight font-extrabold tracking-tight text-slate-900 dark:text-white">
                    Franchise Analytics Dashboard
                  </h1>

                  <p className="mt-1.5 text-xs md:text-sm text-slate-500 dark:text-slate-400">
                    One screen to understand network performance, risk and next actions.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <button
                    onClick={() => setSearchOpen((v) => !v)}
                    className="h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/60 text-slate-500 hover:text-blue-600 transition-colors flex items-center gap-2 text-xs"
                  >
                    <Search size={15} />
                    <span className="hidden md:inline">Quick search</span>
                  </button>

                  {searchOpen && (
                    <div className="absolute right-0 top-12 z-30 w-64 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-xl p-3">
                      <input
                        autoFocus
                        placeholder="Search outlet, region..."
                        className="w-full h-9 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 text-xs outline-none focus:ring-2 focus:ring-blue-500/20"
                      />
                    </div>
                  )}
                </div>

                <button className="h-10 w-10 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/60 text-slate-500 hover:text-blue-600 flex items-center justify-center">
                  <Bell size={16} />
                </button>

                <button
                  onClick={refreshDashboard}
                  className="h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/60 text-xs font-semibold text-slate-600 dark:text-slate-300 flex items-center gap-2 hover:border-blue-300 dark:hover:border-blue-700"
                >
                  <RefreshCw size={14} className={refreshing ? "animate-spin" : ""} />
                  Refresh
                </button>
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 p-1">
                  {(["7D", "30D", "90D"] as Range[]).map((item) => (
                    <button
                      key={item}
                      onClick={() => setRange(item)}
                      className={`px-4 py-1.5 rounded-lg text-[11px] font-bold transition-all ${
                        range === item
                          ? "bg-blue-600 text-white shadow-sm"
                          : "text-slate-500 hover:bg-white dark:hover:bg-slate-700"
                      }`}
                    >
                      {item}
                    </button>
                  ))}
                </div>

                <button
                  onClick={() =>
                    setRegion(
                      region === "All Regions" ? "Upper Regions" : "Lower Regions"
                    )
                  }
                  className="h-9 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-[11px] font-semibold text-slate-600 dark:text-slate-300 flex items-center gap-2"
                >
                  <Building2 size={14} />
                  {region}
                  <ChevronDown size={12} />
                </button>
              </div>

              <div className="flex items-center gap-3 text-[10px] text-slate-400">
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  Systems operational
                </span>
                <span>•</span>
                <span>Updated just now</span>
                <span>•</span>
                <span>India Network</span>
              </div>
            </div>
          </div>
        </section>

        {/* =====================================================
            KPI STRIP
        ====================================================== */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          {kpis.map((item, index) => {
            const Icon = item.icon;

            return (
              <motion.div
                key={item.label}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                whileHover={{ y: -4 }}
              >
                <Card className="p-5 h-full">
                  <div className="flex items-center justify-between">
                    <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-500/10 flex items-center justify-center">
                      <Icon size={17} className="text-blue-600 dark:text-blue-400" />
                    </div>

                    <span
                      className={`text-[10px] font-bold flex items-center gap-0.5 ${
                        item.positive
                          ? "text-emerald-600 dark:text-emerald-400"
                          : "text-rose-600 dark:text-rose-400"
                      }`}
                    >
                      {item.positive ? (
                        <ArrowUpRight size={11} />
                      ) : (
                        <ArrowDownRight size={11} />
                      )}
                      {item.trend}
                    </span>
                  </div>

                  <div className="mt-4">
                    <p className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white tabular-nums">
                      {item.value}
                    </p>
                    <p className="mt-1 text-[11px] font-semibold text-slate-700 dark:text-slate-200">
                      {item.label}
                    </p>
                    <p className="text-[10px] text-slate-400 mt-0.5">
                      {item.note}
                    </p>
                  </div>

                  <div className="mt-3">
                    <Sparkline data={item.spark} />
                  </div>
                </Card>
              </motion.div>
            );
          })}
        </section>

        {/* =====================================================
            SALES + REGIONAL
        ====================================================== */}
        <section className="grid grid-cols-1 xl:grid-cols-[1.7fr_1fr] gap-5">
          <Card className="p-5 md:p-6">
            <SectionHeader
              eyebrow="Executive sales view"
              title="Network Revenue & Target"
              icon={TrendingUp}
              right={
                <div className="flex items-center gap-4 text-[10px]">
                  <span className="flex items-center gap-1.5 text-slate-500">
                    <span className="w-2 h-2 rounded-full bg-blue-600" />
                    Revenue
                  </span>
                  <span className="flex items-center gap-1.5 text-slate-500">
                    <span className="w-2 h-2 rounded-full bg-slate-300" />
                    Target
                  </span>
                </div>
              }
            />

            <div className="h-[340px] md:h-[390px]">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={salesTrend} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="salesFillLarge" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopOpacity={0.28} />
                      <stop offset="100%" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>

                  <CartesianGrid
                    vertical={false}
                    strokeDasharray="4 4"
                    className="stroke-slate-100 dark:stroke-slate-800"
                  />
                  <XAxis
                    dataKey="day"
                    tick={{ fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => `₹${v / 1000}K`}
                  />
                  <Tooltip content={<CustomTooltip />} />

                  <Area
                    type="monotone"
                    dataKey="revenue"
                    name="Revenue"
                    stroke="#2563eb"
                    fill="url(#salesFillLarge)"
                    strokeWidth={3}
                  />
                  <Line
                    type="monotone"
                    dataKey="target"
                    name="Target"
                    stroke="#94a3b8"
                    strokeDasharray="6 5"
                    strokeWidth={2}
                    dot={false}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-4">
              <div className="rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-3.5">
                <p className="text-[10px] text-slate-400">Weekly revenue</p>
                <p className="mt-1 text-base font-extrabold text-slate-900 dark:text-white">₹3.59L</p>
              </div>
              <div className="rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-3.5">
                <p className="text-[10px] text-slate-400">Orders</p>
                <p className="mt-1 text-base font-extrabold text-slate-900 dark:text-white">{totalOrders.toLocaleString()}</p>
              </div>
              <div className="rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-3.5">
                <p className="text-[10px] text-slate-400">Average order value</p>
                <p className="mt-1 text-base font-extrabold text-slate-900 dark:text-white">₹{avgOrderValue}</p>
              </div>
              <div className="rounded-xl border border-emerald-100 dark:border-emerald-500/20 bg-emerald-50/70 dark:bg-emerald-500/10 p-3.5">
                <p className="text-[10px] text-emerald-600">Target achievement</p>
                <p className="mt-1 text-base font-extrabold text-emerald-700 dark:text-emerald-300">108.4%</p>
              </div>
            </div>
          </Card>

          <Card className="p-5 md:p-6">
            <SectionHeader
              eyebrow="Geographic performance"
              title="Regional Revenue"
              icon={Building2}
              right={
                <span className="text-[10px] font-bold text-slate-400">
                  {formatCompactINR(totalRegionalRevenue)}
                </span>
              }
            />

            <div className="h-[340px] md:h-[390px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={regionalRevenue}
                  layout="vertical"
                  margin={{ top: 5, right: 15, left: 0, bottom: 5 }}
                >
                  <CartesianGrid
                    horizontal={false}
                    strokeDasharray="4 4"
                    className="stroke-slate-100 dark:stroke-slate-800"
                  />
                  <XAxis
                    type="number"
                    tick={{ fontSize: 9 }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => `₹${v / 1000}K`}
                  />
                  <YAxis
                    type="category"
                    dataKey="region"
                    tick={{ fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                    width={55}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar
                    dataKey="revenue"
                    name="Revenue"
                    fill="#6366f1"
                    radius={[0, 7, 7, 0]}
                    barSize={24}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="space-y-2.5 mt-2">
              {regionalRevenue.slice(0, 4).map((item) => (
                <div key={item.region} className="flex items-center gap-3">
                  <span className="text-[10px] w-12 text-slate-500">{item.region}</span>
                  <div className="flex-1 h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-blue-500"
                      style={{ width: `${(item.revenue / 160000) * 100}%` }}
                    />
                  </div>
                  <span className="text-[10px] font-bold text-emerald-600">
                    +{item.growth}%
                  </span>
                </div>
              ))}
            </div>
          </Card>
        </section>

        {/* =====================================================
            OUTLET COMMAND VIEW
        ====================================================== */}
        <section className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-[0.9fr_1.2fr_1fr] gap-5">
          <Card className="p-5 md:p-6">
            <SectionHeader
              eyebrow="1 · Outlet performance"
              title="Network Health Distribution"
              icon={Gauge}
            />

            <div className="h-[260px] relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={outletHealth}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={76}
                    outerRadius={108}
                    paddingAngle={4}
                  >
                    {outletHealth.map((_, index) => (
                      <Cell
                        key={index}
                        fill={["#10b981", "#f59e0b", "#f97316", "#ef4444"][index]}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>

              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="text-center">
                  <p className="text-3xl font-extrabold text-slate-900 dark:text-white">91</p>
                  <p className="text-[10px] text-slate-400">Health score</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {outletHealth.map((item, index) => (
                <div
                  key={item.name}
                  className="flex items-center gap-2 rounded-xl bg-slate-50 dark:bg-slate-800/50 p-2.5"
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{
                      background:
                        ["#10b981", "#f59e0b", "#f97316", "#ef4444"][index],
                    }}
                  />
                  <span className="text-[10px] text-slate-500">{item.name}</span>
                  <span className="ml-auto text-[11px] font-bold text-slate-800 dark:text-slate-200">
                    {item.value}%
                  </span>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-5 md:p-6">
            <SectionHeader
              eyebrow="Leaderboard"
              title="Top Performing Outlets"
              icon={Store}
              right={
                <span className="text-[10px] text-slate-400">
                  Revenue + health
                </span>
              }
            />

            <div className="space-y-3">
              {topOutlets.map((outlet, index) => (
                <motion.div
                  key={outlet.name}
                  whileHover={{ x: 4 }}
                  className="flex items-center gap-3 rounded-xl border border-slate-100 dark:border-slate-800 p-3.5"
                >
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center text-[11px] font-extrabold ${
                      index === 0
                        ? "bg-amber-50 text-amber-600 dark:bg-amber-500/10"
                        : "bg-slate-100 text-slate-500 dark:bg-slate-800"
                    }`}
                  >
                    {index + 1}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">
                      {outlet.name}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-[10px] text-slate-400">{outlet.region}</span>
                      <span className="text-[10px] text-emerald-600 font-semibold">
                        +{outlet.growth}%
                      </span>
                    </div>
                  </div>

                  <div className="w-24">
                    <ProgressBar
                      label="Health"
                      value={outlet.health}
                      valueLabel={`${outlet.health}/100`}
                    />
                  </div>

                  <div className="text-right w-16">
                    <p className="text-xs font-extrabold text-slate-900 dark:text-white">
                      {outlet.revenue}
                    </p>
                    <p className="text-[9px] text-slate-400">revenue</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </Card>

          <Card className="p-5 md:p-6">
            <SectionHeader
              eyebrow="Risk monitoring"
              title="At-Risk Outlets"
              icon={AlertTriangle}
              right={
                <span className="px-2 py-1 rounded-lg bg-rose-50 dark:bg-rose-500/10 text-rose-600 text-[10px] font-bold">
                  4 critical
                </span>
              }
            />

            <div className="space-y-3">
              {riskOutlets.map((outlet) => (
                <div
                  key={outlet.name}
                  className="rounded-xl border border-slate-100 dark:border-slate-800 p-3.5"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                        {outlet.name}
                      </p>
                      <p className="text-[10px] text-slate-400 mt-0.5">
                        {outlet.region}
                      </p>
                    </div>

                    <span className="px-2 py-1 rounded-md bg-rose-50 dark:bg-rose-500/10 text-rose-600 text-[9px] font-bold">
                      {outlet.issue}
                    </span>
                  </div>

                  <div className="mt-3">
                    <ProgressBar
                      label="Outlet health"
                      value={outlet.score}
                      valueLabel={`${outlet.score}/100`}
                    />
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </section>

        {/* =====================================================
            REGIONAL RADAR + INVENTORY
        ====================================================== */}
        <section className="grid grid-cols-1 xl:grid-cols-[1fr_1.4fr] gap-5">
          <Card className="p-5 md:p-6">
            <SectionHeader
              eyebrow="Cross-functional view"
              title="Regional Performance Matrix"
              icon={Layers3}
              right={
                <span className="text-[10px] text-slate-400">
                  All Regions
                </span>
              }
            />

            <div className="h-[360px]">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={regionalRadar} outerRadius="72%">
                  <PolarGrid className="stroke-slate-200 dark:stroke-slate-700" />
                  <PolarAngleAxis dataKey="metric" tick={{ fontSize: 10 }} />
                  <PolarRadiusAxis
                    angle={30}
                    domain={[0, 100]}
                    tick={{ fontSize: 8 }}
                  />
                  <Radar
                    name="South"
                    dataKey="South"
                    stroke="#2563eb"
                    fill="#2563eb"
                    fillOpacity={0.12}
                  />

                  <Radar
                    name="West"
                    dataKey="West"
                    stroke="#8b5cf6"
                    fill="#8b5cf6"
                    fillOpacity={0.08}
                  />

                  <Radar
                    name="North"
                    dataKey="North"
                    stroke="#10b981"
                    fill="#10b981"
                    fillOpacity={0.06}
                  />

                  <Radar
                    name="East"
                    dataKey="East"
                    stroke="#f59e0b"
                    fill="#f59e0b"
                    fillOpacity={0.06}
                  />
                  <Tooltip />
                </RadarChart>
              </ResponsiveContainer>
            </div>

            <div className="grid grid-cols-2 gap-2 text-[10px]">
              <span className="flex items-center gap-2 text-slate-500">
                <span className="w-2 h-2 rounded-full bg-green-600" />
                North
              </span>
              <span className="flex items-center gap-2 text-slate-500">
                <span className="w-2 h-2 rounded-full bg-blue-600" />
                South
              </span>
              <span className="flex items-center gap-2 text-slate-500">
                <span className="w-2 h-2 rounded-full bg-yellow-600" />
                East
              </span>
              <span className="flex items-center gap-2 text-slate-500">
                <span className="w-2 h-2 rounded-full bg-purple-500" />
                West
              </span>
            </div>
          </Card>

          <Card className="p-5 md:p-6">
            <SectionHeader
              eyebrow="2 · Inventory intelligence"
              title="Stock Health & Cover"
              icon={PackageCheck}
              right={
                <div className="flex gap-2">
                  <span className="px-2 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 text-[9px] font-bold">
                    86% healthy
                  </span>
                  <span className="px-2 py-1 rounded-lg bg-amber-50 dark:bg-amber-500/10 text-amber-600 text-[9px] font-bold">
                    18 alerts
                  </span>
                </div>
              }
            />

            <div className="grid grid-cols-1 lg:grid-cols-[1.25fr_0.75fr] gap-5">
              <div className="h-[330px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={inventoryTrend} margin={{ left: -10, right: 10 }}>
                    <CartesianGrid
                      vertical={false}
                      strokeDasharray="4 4"
                      className="stroke-slate-100 dark:stroke-slate-800"
                    />
                    <XAxis
                      dataKey="category"
                      tick={{ fontSize: 9 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      domain={[0, 100]}
                      tick={{ fontSize: 9 }}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(v) => `${v}%`}
                    />
                    <Tooltip />
                    <Bar dataKey="healthy" name="Healthy" stackId="a" fill="#10b981" />
                    <Bar dataKey="low" name="Low" stackId="a" fill="#f59e0b" />
                    <Bar
                      dataKey="over"
                      name="Overstock"
                      stackId="a"
                      fill="#ef4444"
                      radius={[5, 5, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="space-y-3">
                <div className="rounded-xl bg-slate-50 dark:bg-slate-800/50 p-4">
                  <p className="text-[10px] text-slate-400">Average stock cover</p>
                  <p className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
                    4.5x
                  </p>
                  <p className="text-[10px] text-emerald-600 font-semibold mt-1">
                    +0.6x vs last period
                  </p>
                </div>

                {stockCover.slice(0, 4).map((item) => (
                  <div key={item.sku} className="flex items-center gap-3">
                    <div className="w-12 text-[10px] text-slate-500">
                      {item.sku}
                    </div>
                    <div className="flex-1">
                      <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            item.cover < item.reorder
                              ? "bg-rose-500"
                              : "bg-emerald-500"
                          }`}
                          style={{ width: `${Math.min(item.cover / 7, 1) * 100}%` }}
                        />
                      </div>
                    </div>
                    <span className="text-[10px] font-bold text-slate-700 dark:text-slate-200 w-7 text-right">
                      {item.cover}x
                    </span>
                  </div>
                ))}

                <div className="pt-2 text-[10px] text-slate-400 border-t border-slate-100 dark:border-slate-800">
                  6 predicted stockouts in next 24 hours
                </div>
              </div>
            </div>
          </Card>
        </section>

        {/* =====================================================
            WORKFORCE + MARKETING
        ====================================================== */}
        <section className="grid grid-cols-1 xl:grid-cols-2 gap-5">
          <Card className="p-5 md:p-6">
            <SectionHeader
              eyebrow="3 · Workforce intelligence"
              title="Attendance & Productivity"
              icon={Users}
              right={
                <span className="px-2 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 text-[10px] font-bold">
                  94% coverage
                </span>
              }
            />

            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={staffTrend}>
                  <CartesianGrid
                    vertical={false}
                    strokeDasharray="4 4"
                    className="stroke-slate-100 dark:stroke-slate-800"
                  />
                  <XAxis
                    dataKey="day"
                    tick={{ fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    domain={[70, 100]}
                    tick={{ fontSize: 9 }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => `${v}%`}
                  />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="attendance"
                    name="Attendance"
                    fill="#60a5fa"
                    fillOpacity={0.12}
                    stroke="#3b82f6"
                    strokeWidth={2.5}
                  />
                  <Line
                    type="monotone"
                    dataKey="productivity"
                    name="Productivity"
                    stroke="#8b5cf6"
                    strokeWidth={2.5}
                    dot={{ r: 3 }}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>

            <div className="grid grid-cols-3 gap-3 mt-3">
              {shiftCoverage.map((shift) => (
                <div
                  key={shift.shift}
                  className="rounded-xl bg-slate-50 dark:bg-slate-800/50 p-3"
                >
                  <p className="text-[10px] text-slate-400">{shift.shift}</p>
                  <p className="mt-1 text-sm font-extrabold text-slate-900 dark:text-white">
                    {shift.actual}%
                  </p>
                  <p className="text-[9px] text-slate-400">
                    target {shift.scheduled}%
                  </p>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-5 md:p-6">
            <SectionHeader
              eyebrow="4 · Marketing intelligence"
              title="Spend vs Revenue by Channel"
              icon={Megaphone}
              right={
                <span className="text-[10px] font-bold text-emerald-600">
                  3.26x blended ROAS
                </span>
              }
            />

            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={marketingTrend}>
                  <CartesianGrid
                    vertical={false}
                    strokeDasharray="4 4"
                    className="stroke-slate-100 dark:stroke-slate-800"
                  />
                  <XAxis
                    dataKey="channel"
                    tick={{ fontSize: 9 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 9 }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => `₹${v / 1000}K`}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar
                    dataKey="spend"
                    name="Spend"
                    fill="#94a3b8"
                    radius={[5, 5, 0, 0]}
                  />
                  <Bar
                    dataKey="revenue"
                    name="Revenue"
                    fill="#10b981"
                    radius={[5, 5, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="grid grid-cols-3 gap-3 mt-3">
              {campaignPerformance.map((campaign) => (
                <div
                  key={campaign.name}
                  className="rounded-xl border border-slate-100 dark:border-slate-800 p-3"
                >
                  <p className="text-[10px] font-bold text-slate-700 dark:text-slate-200 truncate">
                    {campaign.name}
                  </p>
                  <p className="text-lg font-extrabold text-emerald-600 mt-1">
                    {campaign.roi}x
                  </p>
                  <p className="text-[9px] text-slate-400">
                    {campaign.conversion}% conversion
                  </p>
                </div>
              ))}
            </div>
          </Card>
        </section>

        {/* =====================================================
            AUDIT + COMPLIANCE
        ====================================================== */}
        <section className="grid grid-cols-1 xl:grid-cols-[1.35fr_0.65fr] gap-5">
          <Card className="p-5 md:p-6">
            <SectionHeader
              eyebrow="5 · Audit & compliance"
              title="Compliance Score & Open Issues"
              icon={ShieldCheck}
              right={
                <span className="px-2 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 text-[10px] font-bold">
                  Excellent
                </span>
              }
            />

            <div className="h-[310px]">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={auditTrend}>
                  <CartesianGrid
                    vertical={false}
                    strokeDasharray="4 4"
                    className="stroke-slate-100 dark:stroke-slate-800"
                  />
                  <XAxis
                    dataKey="month"
                    tick={{ fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    yAxisId="left"
                    domain={[70, 100]}
                    tick={{ fontSize: 9 }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => `${v}%`}
                  />
                  <YAxis
                    yAxisId="right"
                    orientation="right"
                    tick={{ fontSize: 9 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip />
                  <Area
                    yAxisId="left"
                    type="monotone"
                    dataKey="score"
                    name="Compliance"
                    fill="#10b981"
                    fillOpacity={0.12}
                    stroke="#10b981"
                    strokeWidth={2.5}
                  />
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="issues"
                    name="Open issues"
                    stroke="#f59e0b"
                    strokeWidth={2.5}
                    dot={{ r: 3 }}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-3">
              {auditCategories.map((item) => (
                <div
                  key={item.name}
                  className="rounded-xl bg-slate-50 dark:bg-slate-800/50 p-3"
                >
                  <p className="text-[10px] text-slate-400">{item.name}</p>
                  <p className="mt-1 text-lg font-extrabold text-slate-900 dark:text-white">
                    {item.value}%
                  </p>
                  <div className="mt-2 h-1 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-emerald-500"
                      style={{ width: `${item.value}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-5 md:p-6">
            <SectionHeader
              eyebrow="Exception tracker"
              title="Pending Checks"
              icon={Clock3}
              right={
                <span className="text-[10px] font-bold text-amber-600">
                  8 open
                </span>
              }
            />

            <div className="space-y-3">
              {[
                ["Store A · Safety", "Today", "High"],
                ["Store B · Hygiene", "Today", "High"],
                ["Store C · Cash", "Tomorrow", "Medium"],
                ["Store D · Process", "Tomorrow", "Medium"],
                ["Store E · Safety", "Fri", "Low"],
              ].map(([name, date, priority]) => (
                <div
                  key={name}
                  className="flex items-center gap-3 rounded-xl border border-slate-100 dark:border-slate-800 p-3"
                >
                  <div
                    className={`w-2 h-2 rounded-full ${
                      priority === "High"
                        ? "bg-rose-500"
                        : priority === "Medium"
                        ? "bg-amber-500"
                        : "bg-blue-500"
                    }`}
                  />

                  <div className="flex-1">
                    <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                      {name}
                    </p>
                    <p className="text-[10px] text-slate-400 mt-0.5">
                      Due {date}
                    </p>
                  </div>

                  <span className="text-[9px] font-bold text-slate-500">
                    {priority}
                  </span>
                </div>
              ))}
            </div>

            <button className="w-full mt-4 h-10 rounded-xl border border-slate-200 dark:border-slate-700 text-[11px] font-bold text-slate-600 dark:text-slate-300 hover:border-blue-300 hover:text-blue-600">
              View compliance tracker
            </button>
          </Card>
        </section>

        {/* =====================================================
            AI COMMAND CENTER
        ====================================================== */}
        <section className="relative overflow-hidden rounded-3xl border border-blue-200/70 dark:border-blue-500/20 bg-gradient-to-br from-white via-blue-50/40 to-indigo-50/60 dark:from-slate-900 dark:via-blue-950/20 dark:to-indigo-950/20 shadow-sm">
          <div className="absolute -right-20 -top-20 w-72 h-72 rounded-full bg-blue-500/10 blur-3xl" />
          <div className="absolute -left-20 -bottom-24 w-72 h-72 rounded-full bg-purple-500/10 blur-3xl" />

          <div className="relative p-5 md:p-7">
            <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4 mb-6">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-blue-600 to-purple-600 text-white flex items-center justify-center shadow-lg shadow-blue-500/20">
                  <Brain size={21} />
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-[0.2em] font-bold text-blue-600 dark:text-blue-400">
                    7 · Intelligence engine
                  </p>
                  <h2 className="text-xl md:text-2xl font-extrabold text-slate-900 dark:text-white">
                    AI Decision Support Center
                  </h2>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                    Detect → explain → recommend → act
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/80 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 text-[10px] font-bold text-emerald-600">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  AI monitoring active
                </span>
                <span className="px-3 py-2 rounded-xl bg-white/80 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 text-[10px] text-slate-500">
                  4 signals detected
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-[1.2fr_0.8fr] gap-5">
              <div className="space-y-3">
                {alerts.map((alert, index) => {
                  const critical = alert.severity === "critical";
                  const warning = alert.severity === "warning";

                  return (
                    <motion.div
                      key={alert.title}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.08 }}
                      className={`rounded-2xl border p-4 ${
                        critical
                          ? "border-rose-200 bg-rose-50/80 dark:border-rose-500/20 dark:bg-rose-500/5"
                          : warning
                          ? "border-amber-200 bg-amber-50/80 dark:border-amber-500/20 dark:bg-amber-500/5"
                          : "border-blue-200 bg-blue-50/80 dark:border-blue-500/20 dark:bg-blue-500/5"
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div
                          className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                            critical
                              ? "bg-rose-100 text-rose-600 dark:bg-rose-500/10"
                              : warning
                              ? "bg-amber-100 text-amber-600 dark:bg-amber-500/10"
                              : "bg-blue-100 text-blue-600 dark:bg-blue-500/10"
                          }`}
                        >
                          {critical ? (
                            <AlertTriangle size={16} />
                          ) : warning ? (
                            <Clock3 size={16} />
                          ) : (
                            <Sparkles size={16} />
                          )}
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="text-xs font-bold text-slate-900 dark:text-white">
                              {alert.title}
                            </p>
                            <span
                              className={`text-[8px] uppercase tracking-wider font-extrabold px-1.5 py-0.5 rounded ${
                                critical
                                  ? "bg-rose-100 text-rose-600"
                                  : warning
                                  ? "bg-amber-100 text-amber-600"
                                  : "bg-blue-100 text-blue-600"
                              }`}
                            >
                              {alert.severity}
                            </span>
                          </div>
                          <p className="text-[10px] leading-5 text-slate-500 dark:text-slate-400 mt-1">
                            {alert.detail}
                          </p>
                        </div>

                        <button className="shrink-0 text-[10px] font-bold text-blue-600 dark:text-blue-400 hover:underline">
                          {alert.action}
                        </button>
                      </div>
                    </motion.div>
                  );
                })}
              </div>

              <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-900/70 p-5">
                <div className="flex items-center gap-2 mb-4">
                  <Zap size={16} className="text-blue-600" />
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    Recommended actions
                  </h3>
                </div>

                <div className="space-y-2.5">
                  {[
                    ["Transfer stock", "Move 240 units to 3 low-stock outlets", "High"],
                    ["Adjust roster", "Add 2 staff to Saturday evening shift", "Medium"],
                    ["Scale campaign", "Increase South social budget by 12%", "Medium"],
                    ["Close audit gaps", "Resolve 8 outstanding compliance items", "High"],
                  ].map(([title, detail, priority]) => (
                    <div
                      key={title}
                      className="flex items-center gap-3 rounded-xl border border-slate-100 dark:border-slate-800 p-3"
                    >
                      <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0">
                        <CheckCircle2
                          size={15}
                          className={
                            priority === "High"
                              ? "text-rose-500"
                              : "text-blue-500"
                          }
                        />
                      </div>

                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                          {title}
                        </p>
                        <p className="text-[10px] text-slate-400 mt-0.5 truncate">
                          {detail}
                        </p>
                      </div>

                      <span
                        className={`text-[8px] uppercase font-extrabold px-2 py-1 rounded-md ${
                          priority === "High"
                            ? "bg-rose-50 text-rose-600 dark:bg-rose-500/10"
                            : "bg-blue-50 text-blue-600 dark:bg-blue-500/10"
                        }`}
                      >
                        {priority}
                      </span>
                    </div>
                  ))}
                </div>

                <button className="w-full mt-4 h-11 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-[11px] font-bold shadow-lg shadow-blue-500/20 flex items-center justify-center gap-2 hover:from-blue-700 hover:to-indigo-700 transition-all">
                  <Sparkles size={14} />
                  Open AI Command Center
                </button>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="rounded-2xl bg-white/70 dark:bg-slate-900/60 border border-slate-200/70 dark:border-slate-700 p-4">
                <p className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">
                  Prediction
                </p>
                <p className="mt-1 text-sm font-extrabold text-slate-900 dark:text-white">
                  Sales forecast
                </p>
                <p className="text-xl font-extrabold text-emerald-600 mt-1">
                  +12%
                </p>
                <p className="text-[10px] text-slate-400">
                  expected next 7 days
                </p>
              </div>

              <div className="rounded-2xl bg-white/70 dark:bg-slate-900/60 border border-slate-200/70 dark:border-slate-700 p-4">
                <p className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">
                  Opportunity
                </p>
                <p className="mt-1 text-sm font-extrabold text-slate-900 dark:text-white">
                  South region
                </p>
                <p className="text-xl font-extrabold text-blue-600 mt-1">
                  +16%
                </p>
                <p className="text-[10px] text-slate-400">
                  conversion above average
                </p>
              </div>

              <div className="rounded-2xl bg-white/70 dark:bg-slate-900/60 border border-slate-200/70 dark:border-slate-700 p-4">
                <p className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">
                  Priority
                </p>
                <p className="mt-1 text-sm font-extrabold text-slate-900 dark:text-white">
                  Inventory
                </p>
                <p className="text-xl font-extrabold text-rose-600 mt-1">
                  6 SKUs
                </p>
                <p className="text-[10px] text-slate-400">
                  predicted stockout risk
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* =====================================================
            FOOTER
        ====================================================== */}
        <footer className="flex flex-col md:flex-row md:items-center md:justify-between gap-2 px-1 pb-4">
          <div className="flex items-center gap-2 text-[10px] text-slate-400">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            All core systems operational
            <span>•</span>
            Frontend demo data
          </div>

          <div className="flex flex-wrap items-center gap-3 text-[10px] text-slate-400">
            <span>Region: {region}</span>
            <span>Period: {range}</span>
            <span>Last refresh: just now</span>
          </div>
        </footer>
      </div>
    </main>
  );
}