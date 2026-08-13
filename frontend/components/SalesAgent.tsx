"use client";

import {
  ArrowDownRight,
  ArrowUpRight,
  ShoppingCart,
  IndianRupee,
  Users,
  Target,
  TrendingUp,
  CalendarDays,
  Sparkles,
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

const salesData = [
  { month: "Jan", sales: 720000, orders: 840 },
  { month: "Feb", sales: 810000, orders: 920 },
  { month: "Mar", sales: 780000, orders: 890 },
  { month: "Apr", sales: 940000, orders: 1040 },
  { month: "May", sales: 1020000, orders: 1160 },
  { month: "Jun", sales: 1140000, orders: 1280 },
];

const outletSales = [
  { name: "Koramangala", sales: 245000, orders: 280 },
  { name: "Indiranagar", sales: 218000, orders: 251 },
  { name: "Anna Nagar", sales: 196000, orders: 228 },
  { name: "Connaught Place", sales: 181000, orders: 205 },
  { name: "Salt Lake", sales: 164000, orders: 188 },
];

const channelData = [
  { name: "Walk-in", value: 42 },
  { name: "Online", value: 31 },
  { name: "Delivery", value: 18 },
  { name: "Other", value: 9 },
];

const colors = ["#3b82f6", "#8b5cf6", "#06b6d4", "#f59e0b"];

const currency = (value: number) =>
  "₹" + value.toLocaleString("en-IN");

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
      bg-white/70 dark:bg-slate-900/60 backdrop-blur-xl
      shadow-sm ${className}`}
    >
      {children}
    </div>
  );
}

export default function SalesAgent() {
  const totalSales = 5610000;
  const totalOrders = 6530;
  const avgOrderValue = Math.round(totalSales / totalOrders);
  const target = 6200000;
  const targetPercentage = Math.round((totalSales / target) * 100);

  return (
    <div className="space-y-6">

      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">
            Sales Intelligence
          </p>

          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Sales Agent
          </h1>

          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Monitor sales performance, orders and revenue across all outlets.
          </p>
        </div>

        <button className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white text-sm font-medium shadow-md">
          <CalendarDays size={16} />
          This Month
        </button>
      </div>

      {/* KPI CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-500/10 flex items-center justify-center">
              <IndianRupee className="text-blue-600" size={20} />
            </div>

            <span className="text-xs text-emerald-500 flex items-center gap-1">
              <ArrowUpRight size={13} />
              15.2%
            </span>
          </div>

          <p className="text-xs text-slate-500 mt-4">
            Total Sales
          </p>

          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
            {currency(totalSales)}
          </h2>
        </Card>

        <Card className="p-5">
          <div className="w-10 h-10 rounded-xl bg-purple-50 dark:bg-purple-500/10 flex items-center justify-center">
            <ShoppingCart className="text-purple-600" size={20} />
          </div>

          <p className="text-xs text-slate-500 mt-4">
            Total Orders
          </p>

          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
            {totalOrders.toLocaleString("en-IN")}
          </h2>

          <p className="text-xs text-emerald-500 mt-1">
            +11.8% vs last month
          </p>
        </Card>

        <Card className="p-5">
          <div className="w-10 h-10 rounded-xl bg-cyan-50 dark:bg-cyan-500/10 flex items-center justify-center">
            <Target className="text-cyan-600" size={20} />
          </div>

          <p className="text-xs text-slate-500 mt-4">
            Average Order Value
          </p>

          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
            {currency(avgOrderValue)}
          </h2>

          <p className="text-xs text-emerald-500 mt-1">
            +6.4% improvement
          </p>
        </Card>

        <Card className="p-5">
          <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-500/10 flex items-center justify-center">
            <TrendingUp className="text-amber-600" size={20} />
          </div>

          <p className="text-xs text-slate-500 mt-4">
            Sales Target
          </p>

          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
            {targetPercentage}%
          </h2>

          <div className="mt-2 h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full"
              style={{ width: `${Math.min(targetPercentage, 100)}%` }}
            />
          </div>
        </Card>
      </div>

      {/* SALES TREND + CHANNEL */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">

        <Card className="p-5 xl:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-semibold text-slate-900 dark:text-white">
                Sales Trend
              </h2>

              <p className="text-xs text-slate-400">
                Monthly revenue performance
              </p>
            </div>

            <TrendingUp size={18} className="text-emerald-500" />
          </div>

          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={salesData}>
              <defs>
                <linearGradient id="salesGradient" x1="0" y1="0" x2="0" y2="1">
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

              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip
                formatter={(value) =>
                  currency(Number(value ?? 0))
                }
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
        </Card>

        <Card className="p-5">
          <h2 className="font-semibold text-slate-900 dark:text-white">
            Sales Channels
          </h2>

          <p className="text-xs text-slate-400 mb-3">
            Where your sales come from
          </p>

          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie
                data={channelData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={85}
                label
              >
                {channelData.map((_, index) => (
                  <Cell
                    key={index}
                    fill={colors[index]}
                  />
                ))}
              </Pie>

              <Tooltip />
            </PieChart>
          </ResponsiveContainer>

          <div className="space-y-2">
            {channelData.map((channel, index) => (
              <div
                key={channel.name}
                className="flex items-center justify-between text-xs"
              >
                <span className="flex items-center gap-2 text-slate-500">
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{
                      backgroundColor: colors[index],
                    }}
                  />
                  {channel.name}
                </span>

                <span className="font-medium text-slate-700 dark:text-slate-200">
                  {channel.value}%
                </span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* OUTLET SALES */}
      <Card className="p-5">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="font-semibold text-slate-900 dark:text-white">
              Outlet Sales Performance
            </h2>

            <p className="text-xs text-slate-400">
              Top performing outlets
            </p>
          </div>

          <button className="text-xs text-blue-600 font-medium">
            View All
          </button>
        </div>

        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={outletSales}>
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="#e2e8f0"
            />

            <XAxis dataKey="name" />
            <YAxis />

            <Tooltip
              formatter={(value) =>
                currency(Number(value ?? 0))
              }
            />

            <Bar
              dataKey="sales"
              fill="#8b5cf6"
              radius={[6, 6, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </Card>

      {/* AI INSIGHTS */}
      <Card className="p-5">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center">
            <Sparkles size={17} className="text-white" />
          </div>

          <div>
            <h2 className="font-semibold text-slate-900 dark:text-white">
              AI Sales Insights
            </h2>

            <p className="text-xs text-slate-400">
              Automatically generated recommendations
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">

          <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-500/10">
            <ArrowUpRight className="text-emerald-500 mb-2" size={18} />

            <p className="text-sm font-medium text-slate-800 dark:text-white">
              Sales are growing
            </p>

            <p className="text-xs text-slate-500 mt-1">
              Revenue increased 15.2% compared with the previous month.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-blue-50 dark:bg-blue-500/10">
            <Users className="text-blue-500 mb-2" size={18} />

            <p className="text-sm font-medium text-slate-800 dark:text-white">
              Improve repeat customers
            </p>

            <p className="text-xs text-slate-500 mt-1">
              Loyalty campaigns can increase repeat purchases.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-500/10">
            <ArrowDownRight className="text-amber-500 mb-2" size={18} />

            <p className="text-sm font-medium text-slate-800 dark:text-white">
              Watch low-performing outlets
            </p>

            <p className="text-xs text-slate-500 mt-1">
              Review outlets with declining orders and revenue.
            </p>
          </div>

        </div>
      </Card>

    </div>
  );
}