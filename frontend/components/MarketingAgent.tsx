"use client";

import { useMemo, useState } from "react";

import {
  AlertCircle,
  AlertTriangle,
  ArrowUpDown,
  BarChart3,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  FileText,
  Gift,
  IndianRupee,
  Lightbulb,
  Megaphone,
  MousePointerClick,
  Search,
  Share2,
  ShieldAlert,
  Sparkles,
  Tag,
  Target,
  TrendingUp,
  Users,
  UserCheck,
  Wallet,
  X,
  Zap,
} from "lucide-react";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

/* =====================================================
   TYPES
===================================================== */

type CampaignStatus =
  | "Running"
  | "Completed"
  | "Paused"
  | "Draft";

type Campaign = {
  id: string;
  name: string;
  type: string;
  region: string;
  outlet: string;
  manager: string;
  budget: number;
  spent: number;
  revenue: number;
  roi: number;
  ctr: number;
  conversion: number;
  status: CampaignStatus;
};

type AlertSeverity =
  | "Critical"
  | "High"
  | "Medium"
  | "Low";

type MarketingAlert = {
  id: number;
  severity: AlertSeverity;
  title: string;
  message: string;
  time: string;
  action: string;
};

type Recommendation = {
  id: number;
  priority: "Critical" | "High" | "Medium";
  confidence: string;
  title: string;
  description: string;
  estRevenue: string;
  expectedRoi: string;
  actionText: string;
};

type MarketingAgentProps = {
  embedded?: boolean;
  dark?: boolean;
  setDark?: (value: boolean) => void;
};

/* =====================================================
   DEMO DATA
   Later replace with Backend API
===================================================== */

const campaigns: Campaign[] = [
  {
    id: "CMP-001",
    name: "Summer Mega Sale",
    type: "Discount",
    region: "South",
    outlet: "Koramangala",
    manager: "Rahul Sharma",
    budget: 500000,
    spent: 420000,
    revenue: 1850000,
    roi: 340,
    ctr: 8.4,
    conversion: 6.2,
    status: "Running",
  },
  {
    id: "CMP-002",
    name: "Weekend Combo Offer",
    type: "Promotion",
    region: "West",
    outlet: "Indiranagar",
    manager: "Priya Singh",
    budget: 350000,
    spent: 280000,
    revenue: 980000,
    roi: 250,
    ctr: 7.1,
    conversion: 5.4,
    status: "Running",
  },
  {
    id: "CMP-003",
    name: "Festival Special",
    type: "Festival",
    region: "North",
    outlet: "Connaught Place",
    manager: "Amit Das",
    budget: 700000,
    spent: 650000,
    revenue: 2400000,
    roi: 269,
    ctr: 9.2,
    conversion: 7.8,
    status: "Completed",
  },
  {
    id: "CMP-004",
    name: "Online Flash Sale",
    type: "Digital",
    region: "East",
    outlet: "Salt Lake",
    manager: "Sneha Roy",
    budget: 400000,
    spent: 360000,
    revenue: 720000,
    roi: 100,
    ctr: 4.8,
    conversion: 3.1,
    status: "Paused",
  },
  {
    id: "CMP-005",
    name: "Student Special",
    type: "Discount",
    region: "South",
    outlet: "Anna Nagar",
    manager: "Arjun Kumar",
    budget: 250000,
    spent: 190000,
    revenue: 850000,
    roi: 347,
    ctr: 8.8,
    conversion: 6.8,
    status: "Running",
  },
  {
    id: "CMP-006",
    name: "New Product Launch",
    type: "Awareness",
    region: "West",
    outlet: "Mumbai Central",
    manager: "Neha Kapoor",
    budget: 600000,
    spent: 180000,
    revenue: 320000,
    roi: 78,
    ctr: 3.9,
    conversion: 2.4,
    status: "Draft",
  },
];

const monthlyData = [
  { month: "Jan", revenue: 42, spend: 12 },
  { month: "Feb", revenue: 51, spend: 15 },
  { month: "Mar", revenue: 48, spend: 14 },
  { month: "Apr", revenue: 65, spend: 18 },
  { month: "May", revenue: 79, spend: 21 },
  { month: "Jun", revenue: 98, spend: 24 },
];

const customerSegments = [
  { name: "Loyal", value: 35 },
  { name: "Regular", value: 28 },
  { name: "New", value: 22 },
  { name: "At Risk", value: 15 },
];

const ageData = [
  { group: "18-24", percentage: 28 },
  { group: "25-34", percentage: 42 },
  { group: "35-44", percentage: 18 },
  { group: "45-54", percentage: 8 },
  { group: "55+", percentage: 4 },
];

const budgetDepartments = [
  { name: "Digital Ads", budget: 900000, spent: 780000 },
  { name: "Social Media", budget: 600000, spent: 510000 },
  { name: "Promotions", budget: 500000, spent: 420000 },
  { name: "Events", budget: 400000, spent: 280000 },
];

const socialData = {
  instagram: {
    audience: "128K",
    reach: "1.8M",
    engagement: "8.4%",
    posts: 42,
  },
  facebook: {
    audience: "96K",
    reach: "1.2M",
    engagement: "6.8%",
    posts: 31,
  },
  linkedin: {
    audience: "42K",
    reach: "620K",
    engagement: "5.9%",
    posts: 18,
  },
  twitter: {
    audience: "58K",
    reach: "780K",
    engagement: "4.6%",
    posts: 26,
  },
  youtube: {
    audience: "84K",
    reach: "2.1M",
    engagement: "9.1%",
    posts: 12,
  },
};

const promotions = [
  {
    id: 1,
    type: "Flash Sale",
    title: "Weekend Combo Offer",
    discount: "Flat 25% OFF",
    code: "WEEKEND25",
    validTill: "31 Aug",
  },
  {
    id: 2,
    type: "Festival",
    title: "Festival Special",
    discount: "Buy 1 Get 1",
    code: "FESTBOGO",
    validTill: "05 Sep",
  },
  {
    id: 3,
    type: "Student",
    title: "Student Discount",
    discount: "15% OFF",
    code: "STUDENT15",
    validTill: "30 Sep",
  },
];

const initialAlerts: MarketingAlert[] = [
  {
    id: 1,
    severity: "Critical",
    title: "Budget Overspend Risk",
    message:
      "Summer Mega Sale has used 84% of its allocated budget.",
    time: "10 min ago",
    action: "Review Budget",
  },
  {
    id: 2,
    severity: "High",
    title: "Conversion Rate Drop",
    message:
      "Online Flash Sale conversion rate dropped below expected level.",
    time: "35 min ago",
    action: "Investigate",
  },
  {
    id: 3,
    severity: "Medium",
    title: "Engagement Decrease",
    message:
      "Facebook engagement is below the monthly benchmark.",
    time: "1 hour ago",
    action: "View Analytics",
  },
];

const recommendations: Recommendation[] = [
  {
    id: 1,
    priority: "High",
    confidence: "94%",
    title: "Increase Digital Budget",
    description:
      "Digital campaigns are generating stronger ROI than offline campaigns.",
    estRevenue: "+₹4.2L",
    expectedRoi: "+32%",
    actionText: "Increase Budget",
  },
  {
    id: 2,
    priority: "Critical",
    confidence: "97%",
    title: "Optimize Online Flash Sale",
    description:
      "Low conversion indicates weak targeting or promotion effectiveness.",
    estRevenue: "+₹2.8L",
    expectedRoi: "+41%",
    actionText: "Optimize Campaign",
  },
  {
    id: 3,
    priority: "Medium",
    confidence: "89%",
    title: "Target Loyal Customers",
    description:
      "Personalized offers can increase repeat purchases and engagement.",
    estRevenue: "+₹1.9L",
    expectedRoi: "+24%",
    actionText: "Create Campaign",
  },
];

const COLORS = [
  "#6366f1",
  "#ec4899",
  "#10b981",
  "#f59e0b",
];

/* =====================================================
   HELPER COMPONENT
===================================================== */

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
      bg-white/80 dark:bg-slate-900/70 backdrop-blur-xl shadow-sm ${className}`}
    >
      {children}
    </div>
  );
}

const currency = (value: number) =>
  `₹${value.toLocaleString("en-IN")}`;

/* =====================================================
   MAIN COMPONENT
===================================================== */

export default function MarketingAgent(
  {}: MarketingAgentProps
) {
  const [activeTab, setActiveTab] = useState("dashboard");

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] =
    useState("All");

  const [sortField, setSortField] =
    useState<keyof Campaign>("revenue");

  const [sortDirection, setSortDirection] =
    useState<"asc" | "desc">("desc");

  const [currentPage, setCurrentPage] = useState(1);

  const [chartTab, setChartTab] =
    useState("revenue");

  const [platform, setPlatform] =
    useState<keyof typeof socialData>("instagram");

  const [alerts, setAlerts] =
    useState<MarketingAlert[]>(initialAlerts);

  const [executedIds, setExecutedIds] =
    useState<number[]>([]);

  const [toast, setToast] = useState("");

  const [copiedCode, setCopiedCode] =
    useState("");

  /* =====================================================
     CALCULATIONS
  ===================================================== */

  const totalRevenue = useMemo(
    () =>
      campaigns.reduce(
        (sum, campaign) =>
          sum + campaign.revenue,
        0
      ),
    []
  );

  const totalSpent = useMemo(
    () =>
      campaigns.reduce(
        (sum, campaign) =>
          sum + campaign.spent,
        0
      ),
    []
  );

  const overallROI = Math.round(
    ((totalRevenue - totalSpent) / totalSpent) *
      100
  );

  const averageCTR = useMemo(
    () =>
      campaigns.reduce(
        (sum, campaign) =>
          sum + campaign.ctr,
        0
      ) / campaigns.length,
    []
  );

  const averageConversion = useMemo(
    () =>
      campaigns.reduce(
        (sum, campaign) =>
          sum + campaign.conversion,
        0
      ) / campaigns.length,
    []
  );

  const filteredCampaigns = useMemo(() => {
    const result = campaigns
      .filter((campaign) => {
        const text =
          `${campaign.name} ${campaign.manager} ${campaign.id}`
            .toLowerCase();

        const matchesSearch =
          text.includes(
            searchTerm.toLowerCase()
          );

        const matchesStatus =
          statusFilter === "All" ||
          campaign.status === statusFilter;

        return (
          matchesSearch && matchesStatus
        );
      })
      .sort((a, b) => {
        const aValue = a[sortField];
        const bValue = b[sortField];

        if (
          typeof aValue === "string" &&
          typeof bValue === "string"
        ) {
          return sortDirection === "asc"
            ? aValue.localeCompare(bValue)
            : bValue.localeCompare(aValue);
        }

        return sortDirection === "asc"
          ? Number(aValue) - Number(bValue)
          : Number(bValue) - Number(aValue);
      });

    return result;
  }, [
    searchTerm,
    statusFilter,
    sortField,
    sortDirection,
  ]);

  const itemsPerPage = 5;

  const totalPages = Math.max(
    1,
    Math.ceil(
      filteredCampaigns.length /
        itemsPerPage
    )
  );

  const paginatedCampaigns =
    filteredCampaigns.slice(
      (currentPage - 1) * itemsPerPage,
      currentPage * itemsPerPage
    );

  /* =====================================================
     FUNCTIONS
  ===================================================== */

  const handleSort = (
    field: keyof Campaign
  ) => {
    if (sortField === field) {
      setSortDirection(
        sortDirection === "asc"
          ? "desc"
          : "asc"
      );
    } else {
      setSortField(field);
      setSortDirection("desc");
    }
  };

  const resolveAlert = (id: number) => {
    setAlerts((previous) =>
      previous.filter(
        (alert) => alert.id !== id
      )
    );
  };

  const executeRecommendation = (
    recommendation: Recommendation
  ) => {
    if (
      executedIds.includes(
        recommendation.id
      )
    ) {
      return;
    }

    setExecutedIds((previous) => [
      ...previous,
      recommendation.id,
    ]);

    setToast(
      `"${recommendation.title}" applied successfully`
    );

    setTimeout(() => {
      setToast("");
    }, 3000);
  };

  const copyPromotion = (code: string) => {
    navigator.clipboard?.writeText(code);

    setCopiedCode(code);

    setTimeout(() => {
      setCopiedCode("");
    }, 2000);
  };

  const downloadCSV = () => {
    const headers = [
      "ID",
      "Name",
      "Type",
      "Budget",
      "Spent",
      "Revenue",
      "ROI",
      "Status",
    ];

    const rows = campaigns.map(
      (campaign) => [
        campaign.id,
        campaign.name,
        campaign.type,
        campaign.budget,
        campaign.spent,
        campaign.revenue,
        campaign.roi,
        campaign.status,
      ]
    );

    const csv = [
      headers.join(","),
      ...rows.map((row) =>
        row.join(",")
      ),
    ].join("\n");

    const blob = new Blob([csv], {
      type: "text/csv",
    });

    const url =
      URL.createObjectURL(blob);

    const link =
      document.createElement("a");

    link.href = url;
    link.download =
      "Marketing_Report.csv";

    link.click();

    URL.revokeObjectURL(url);
  };

  const statusClass = (
    status: CampaignStatus
  ) => {
    if (status === "Running")
      return "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30";

    if (status === "Completed")
      return "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/30";

    if (status === "Paused")
      return "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30";

    return "bg-slate-500/10 text-slate-500 border-slate-500/30";
  };

  /* =====================================================
     NAVIGATION
  ===================================================== */

  const tabs = [
    {
      id: "dashboard",
      label: "Dashboard",
      icon: BarChart3,
    },
    {
      id: "campaigns",
      label: "Campaigns",
      icon: Megaphone,
    },
    {
      id: "customers",
      label: "Customers",
      icon: Users,
    },
    {
      id: "budget",
      label: "Budget",
      icon: Wallet,
    },
    {
      id: "social",
      label: "Social",
      icon: Share2,
    },
    {
      id: "promotions",
      label: "Promotions",
      icon: Tag,
    },
    {
      id: "ai",
      label: "AI Insights",
      icon: Sparkles,
    },
    {
      id: "alerts",
      label: "Alerts",
      icon: AlertTriangle,
    },
    {
      id: "reports",
      label: "Reports",
      icon: FileText,
    },
  ];

  return (
    <div className="space-y-6">

      {/* =================================================
         HEADER
      ================================================= */}

      <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4">

        <div className="flex items-center gap-3">

          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center shadow-lg">
            <Megaphone className="w-6 h-6 text-white" />
          </div>

          <div>

            <p className="text-xs font-bold uppercase tracking-widest text-indigo-500">
              AI Powered Intelligence
            </p>

            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
              Marketing Agent
            </h1>

            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Campaign intelligence, customer
              analytics, ROI optimization and
              AI recommendations.
            </p>

          </div>

        </div>

        <button
          onClick={downloadCSV}
          className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold transition"
        >
          <Download className="w-4 h-4" />
          Export Report
        </button>

      </div>

      {/* =================================================
         TOAST
      ================================================= */}

      {toast && (
        <div className="flex items-center justify-between p-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-sm">

          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            {toast}
          </div>

          <button
            onClick={() =>
              setToast("")
            }
          >
            <X className="w-4 h-4" />
          </button>

        </div>
      )}

      {/* =================================================
         TABS
      ================================================= */}

      <div className="flex gap-2 overflow-x-auto pb-2">

        {tabs.map((tab) => {
          const Icon = tab.icon;

          return (
            <button
              key={tab.id}
              onClick={() =>
                setActiveTab(tab.id)
              }
              className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition
              ${
                activeTab === tab.id
                  ? "bg-indigo-600 text-white shadow-md"
                  : "bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700"
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}

      </div>

      {/* =================================================
         DASHBOARD
      ================================================= */}

      {activeTab === "dashboard" && (
        <div className="space-y-6">

          {/* KPI */}

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">

            <Card className="p-5">

              <div className="flex justify-between">

                <IndianRupee className="text-emerald-500" />

                <span className="text-xs text-emerald-500">
                  +18.4%
                </span>

              </div>

              <p className="text-xs text-slate-500 mt-4">
                Campaign Revenue
              </p>

              <p className="text-2xl font-bold text-slate-900 dark:text-white">
                {currency(totalRevenue)}
              </p>

            </Card>

            <Card className="p-5">

              <div className="flex justify-between">

                <TrendingUp className="text-indigo-500" />

                <span className="text-xs text-emerald-500">
                  Strong
                </span>

              </div>

              <p className="text-xs text-slate-500 mt-4">
                Overall ROI
              </p>

              <p className="text-2xl font-bold text-slate-900 dark:text-white">
                {overallROI}%
              </p>

            </Card>

            <Card className="p-5">

              <MousePointerClick className="text-blue-500" />

              <p className="text-xs text-slate-500 mt-4">
                Average CTR
              </p>

              <p className="text-2xl font-bold text-slate-900 dark:text-white">
                {averageCTR.toFixed(1)}%
              </p>

            </Card>

            <Card className="p-5">

              <Target className="text-pink-500" />

              <p className="text-xs text-slate-500 mt-4">
                Conversion Rate
              </p>

              <p className="text-2xl font-bold text-slate-900 dark:text-white">
                {averageConversion.toFixed(1)}%
              </p>

            </Card>

          </div>

          {/* CHART */}

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">

            <Card className="p-5">

              <div className="flex justify-between items-center mb-4">

                <div>
                  <h2 className="font-semibold text-slate-900 dark:text-white">
                    Revenue vs Spend
                  </h2>

                  <p className="text-xs text-slate-500">
                    Monthly marketing efficiency
                  </p>
                </div>

                <BarChart3 className="w-5 h-5 text-indigo-500" />

              </div>

              <div className="h-72">

                <ResponsiveContainer
                  width="100%"
                  height="100%"
                >

                  <AreaChart data={monthlyData}>

                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                    />

                    <XAxis dataKey="month" />

                    <YAxis />

                    <Tooltip />

                    <Area
                      type="monotone"
                      dataKey="revenue"
                      stroke="#10b981"
                      fill="#10b98133"
                    />

                    <Area
                      type="monotone"
                      dataKey="spend"
                      stroke="#6366f1"
                      fill="#6366f133"
                    />

                  </AreaChart>

                </ResponsiveContainer>

              </div>

            </Card>

            <Card className="p-5">

              <div className="flex justify-between items-center mb-4">

                <div>
                  <h2 className="font-semibold text-slate-900 dark:text-white">
                    Customer Segments
                  </h2>

                  <p className="text-xs text-slate-500">
                    AI behavioral segmentation
                  </p>
                </div>

                <Users className="w-5 h-5 text-pink-500" />

              </div>

              <div className="h-72">

                <ResponsiveContainer
                  width="100%"
                  height="100%"
                >

                  <PieChart>

                    <Pie
                      data={customerSegments}
                      dataKey="value"
                      nameKey="name"
                      outerRadius={95}
                    >

                      {customerSegments.map(
                        (_, index) => (
                          <Cell
                            key={index}
                            fill={
                              COLORS[
                                index %
                                  COLORS.length
                              ]
                            }
                          />
                        )
                      )}

                    </Pie>

                    <Tooltip />

                  </PieChart>

                </ResponsiveContainer>

              </div>

            </Card>

          </div>

          {/* QUICK INSIGHTS */}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

            <Card className="p-5">

              <TrendingUp className="text-emerald-500 w-5 h-5" />

              <h3 className="font-semibold text-slate-900 dark:text-white mt-3">
                Best Campaign
              </h3>

              <p className="text-sm text-slate-500 mt-1">
                Student Special has the highest
                ROI at 347%.
              </p>

            </Card>

            <Card className="p-5">

              <AlertTriangle className="text-amber-500 w-5 h-5" />

              <h3 className="font-semibold text-slate-900 dark:text-white mt-3">
                Needs Attention
              </h3>

              <p className="text-sm text-slate-500 mt-1">
                Online Flash Sale has low
                conversion performance.
              </p>

            </Card>

            <Card className="p-5">

              <Lightbulb className="text-indigo-500 w-5 h-5" />

              <h3 className="font-semibold text-slate-900 dark:text-white mt-3">
                AI Opportunity
              </h3>

              <p className="text-sm text-slate-500 mt-1">
                Increase budget allocation to
                high-performing digital campaigns.
              </p>

            </Card>

          </div>

        </div>
      )}

      {/* =================================================
         CAMPAIGNS
      ================================================= */}

      {activeTab === "campaigns" && (
        <Card className="p-5 space-y-5">

          <div>

            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              Campaign Performance
            </h2>

            <p className="text-xs text-slate-500">
              Search, filter, sort and analyze
              all marketing campaigns.
            </p>

          </div>

          <div className="flex flex-col md:flex-row gap-3">

            <div className="relative flex-1">

              <Search className="absolute left-3 top-3 w-4 h-4 text-slate-400" />

              <input
                value={searchTerm}
                onChange={(event) => {
                  setSearchTerm(
                    event.target.value
                  );
                  setCurrentPage(1);
                }}
                placeholder="Search campaign..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-sm outline-none"
              />

            </div>

            <select
              value={statusFilter}
              onChange={(event) => {
                setStatusFilter(
                  event.target.value
                );
                setCurrentPage(1);
              }}
              className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-sm"
            >
              <option>All</option>
              <option>Running</option>
              <option>Completed</option>
              <option>Paused</option>
              <option>Draft</option>
            </select>

          </div>

          <div className="overflow-x-auto">

            <table className="w-full text-sm">

              <thead className="border-b border-slate-200 dark:border-slate-700 text-left text-slate-500">

                <tr>

                  <th className="p-3">
                    Campaign
                  </th>

                  <th className="p-3">
                    <button
                      onClick={() =>
                        handleSort("revenue")
                      }
                      className="flex gap-1 items-center"
                    >
                      Revenue
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>

                  <th className="p-3">
                    <button
                      onClick={() =>
                        handleSort("roi")
                      }
                      className="flex gap-1 items-center"
                    >
                      ROI
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>

                  <th className="p-3">
                    CTR
                  </th>

                  <th className="p-3">
                    Status
                  </th>

                </tr>

              </thead>

              <tbody>

                {paginatedCampaigns.map(
                  (campaign) => (
                    <tr
                      key={campaign.id}
                      className="border-b border-slate-100 dark:border-slate-800"
                    >

                      <td className="p-3">

                        <p className="font-semibold text-slate-800 dark:text-white">
                          {campaign.name}
                        </p>

                        <p className="text-xs text-slate-500">
                          {campaign.id} •{" "}
                          {campaign.outlet}
                        </p>

                      </td>

                      <td className="p-3 font-medium">
                        {currency(
                          campaign.revenue
                        )}
                      </td>

                      <td className="p-3 text-emerald-500 font-bold">
                        {campaign.roi}%
                      </td>

                      <td className="p-3">
                        {campaign.ctr}%
                      </td>

                      <td className="p-3">

                        <span
                          className={`px-2 py-1 rounded-full border text-xs ${statusClass(
                            campaign.status
                          )}`}
                        >
                          {campaign.status}
                        </span>

                      </td>

                    </tr>
                  )
                )}

              </tbody>

            </table>

          </div>

          <div className="flex justify-between items-center">

            <p className="text-xs text-slate-500">
              Page {currentPage} of {totalPages}
            </p>

            <div className="flex gap-2">

              <button
                disabled={currentPage === 1}
                onClick={() =>
                  setCurrentPage(
                    currentPage - 1
                  )
                }
                className="p-2 rounded-lg border disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <button
                disabled={
                  currentPage === totalPages
                }
                onClick={() =>
                  setCurrentPage(
                    currentPage + 1
                  )
                }
                className="p-2 rounded-lg border disabled:opacity-40"
              >
                <ChevronRight className="w-4 h-4" />
              </button>

            </div>

          </div>

        </Card>
      )}

      {/* =================================================
         CUSTOMERS
      ================================================= */}

      {activeTab === "customers" && (
        <div className="space-y-5">

          <div>

            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              Customer Analytics
            </h2>

            <p className="text-xs text-slate-500">
              Customer cohorts and behavioral
              segmentation.
            </p>

          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">

            {[
              [
                "New Customers",
                "12,530",
                Users,
              ],
              [
                "Returning Customers",
                "18,240",
                UserCheck,
              ],
              [
                "Retention Rate",
                "68.4%",
                TrendingUp,
              ],
              [
                "At Risk",
                "2,140",
                AlertCircle,
              ],
            ].map(
              ([label, value, Icon]) => {
                const Component =
                  Icon as React.ElementType;

                return (
                  <Card
                    key={label as string}
                    className="p-4"
                  >

                    <Component className="w-5 h-5 text-indigo-500" />

                    <p className="text-xs text-slate-500 mt-3">
                      {label as string}
                    </p>

                    <p className="text-xl font-bold text-slate-900 dark:text-white">
                      {value as string}
                    </p>

                  </Card>
                );
              }
            )}

          </div>

          <Card className="p-5">

            <h3 className="font-semibold text-slate-900 dark:text-white mb-4">
              Customer Age Distribution
            </h3>

            <div className="h-80">

              <ResponsiveContainer
                width="100%"
                height="100%"
              >

                <BarChart data={ageData}>

                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                  />

                  <XAxis dataKey="group" />

                  <YAxis />

                  <Tooltip />

                  <Bar
                    dataKey="percentage"
                    fill="#6366f1"
                    radius={[6, 6, 0, 0]}
                  />

                </BarChart>

              </ResponsiveContainer>

            </div>

          </Card>

        </div>
      )}

      {/* =================================================
         BUDGET
      ================================================= */}

      {activeTab === "budget" && (
        <div className="space-y-5">

          <div>

            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              Marketing Budget
            </h2>

            <p className="text-xs text-slate-500">
              Budget allocation and expenditure
              audit.
            </p>

          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">

            <Card className="p-5">
              <p className="text-xs text-slate-500">
                Total Budget
              </p>
              <p className="text-xl font-bold mt-2">
                ₹24.00 Lakhs
              </p>
            </Card>

            <Card className="p-5">
              <p className="text-xs text-slate-500">
                Spent
              </p>
              <p className="text-xl font-bold mt-2 text-indigo-500">
                ₹19.90 Lakhs
              </p>
            </Card>

            <Card className="p-5">
              <p className="text-xs text-slate-500">
                Remaining
              </p>
              <p className="text-xl font-bold mt-2 text-emerald-500">
                ₹4.10 Lakhs
              </p>
            </Card>

            <Card className="p-5">
              <p className="text-xs text-slate-500">
                Utilization
              </p>
              <p className="text-xl font-bold mt-2">
                83%
              </p>
            </Card>

          </div>

          <Card className="p-5">

            <h3 className="font-semibold text-slate-900 dark:text-white mb-4">
              Department Spending
            </h3>

            <div className="space-y-5">

              {budgetDepartments.map(
                (department) => {
                  const percent =
                    (department.spent /
                      department.budget) *
                    100;

                  return (
                    <div
                      key={department.name}
                    >

                      <div className="flex justify-between text-sm mb-2">

                        <span>
                          {department.name}
                        </span>

                        <span className="font-semibold">
                          {currency(
                            department.spent
                          )}
                        </span>

                      </div>

                      <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800">

                        <div
                          className="h-2 rounded-full bg-indigo-500"
                          style={{
                            width: `${percent}%`,
                          }}
                        />

                      </div>

                    </div>
                  );
                }
              )}

            </div>

          </Card>

        </div>
      )}

      {/* =================================================
         SOCIAL MEDIA
      ================================================= */}

      {activeTab === "social" && (
        <div className="space-y-5">

          <div className="flex flex-col md:flex-row md:justify-between gap-4">

            <div>

              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                Social Media Analytics
              </h2>

              <p className="text-xs text-slate-500">
                Multi-platform reach and
                engagement monitoring.
              </p>

            </div>

            <div className="flex gap-1 overflow-x-auto">

              {Object.keys(
                socialData
              ).map((key) => (
                <button
                  key={key}
                  onClick={() =>
                    setPlatform(
                      key as keyof typeof socialData
                    )
                  }
                  className={`px-3 py-2 rounded-lg text-xs capitalize whitespace-nowrap ${
                    platform === key
                      ? "bg-indigo-600 text-white"
                      : "bg-slate-100 dark:bg-slate-800 text-slate-500"
                  }`}
                >
                  {key}
                </button>
              ))}

            </div>

          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">

            <Card className="p-5">
              <p className="text-xs text-slate-500">
                Audience
              </p>
              <p className="text-2xl font-bold mt-2">
                {socialData[platform].audience}
              </p>
            </Card>

            <Card className="p-5">
              <p className="text-xs text-slate-500">
                Reach
              </p>
              <p className="text-2xl font-bold mt-2">
                {socialData[platform].reach}
              </p>
            </Card>

            <Card className="p-5">
              <p className="text-xs text-slate-500">
                Engagement
              </p>
              <p className="text-2xl font-bold mt-2 text-indigo-500">
                {
                  socialData[platform]
                    .engagement
                }
              </p>
            </Card>

            <Card className="p-5">
              <p className="text-xs text-slate-500">
                Posts
              </p>
              <p className="text-2xl font-bold mt-2">
                {socialData[platform].posts}
              </p>
            </Card>

          </div>

        </div>
      )}

      {/* =================================================
         PROMOTIONS
      ================================================= */}

      {activeTab === "promotions" && (
        <div className="space-y-5">

          <div>

            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              Promotion Center
            </h2>

            <p className="text-xs text-slate-500">
              Active discounts and voucher
              management.
            </p>

          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

            {promotions.map(
              (promotion) => (
                <Card
                  key={promotion.id}
                  className="p-5"
                >

                  <div className="flex justify-between">

                    <span className="px-2 py-1 rounded-full text-xs bg-emerald-500/10 text-emerald-500">
                      {promotion.type}
                    </span>

                    <Gift className="w-5 h-5 text-pink-500" />

                  </div>

                  <h3 className="font-bold text-slate-900 dark:text-white mt-4">
                    {promotion.title}
                  </h3>

                  <p className="text-indigo-500 font-semibold mt-1">
                    {promotion.discount}
                  </p>

                  <div className="flex justify-between items-center mt-4 p-2 rounded-lg bg-slate-100 dark:bg-slate-800">

                    <span className="font-mono text-sm">
                      {promotion.code}
                    </span>

                    <button
                      onClick={() =>
                        copyPromotion(
                          promotion.code
                        )
                      }
                    >
                      {copiedCode ===
                      promotion.code ? (
                        <Check className="w-4 h-4 text-emerald-500" />
                      ) : (
                        <Copy className="w-4 h-4 text-indigo-500" />
                      )}
                    </button>

                  </div>

                  <p className="text-xs text-slate-500 mt-3">
                    Valid till{" "}
                    {promotion.validTill}
                  </p>

                </Card>
              )
            )}

          </div>

        </div>
      )}

      {/* =================================================
         AI INSIGHTS
      ================================================= */}

      {activeTab === "ai" && (
        <div className="space-y-5">

          <div className="flex justify-between items-start">

            <div>

              <h2 className="text-xl font-bold text-slate-900 dark:text-white flex gap-2 items-center">
                <Sparkles className="w-5 h-5 text-indigo-500" />
                AI Recommendation Engine
              </h2>

              <p className="text-xs text-slate-500">
                Autonomous campaign optimization
                suggestions.
              </p>

            </div>

            <span className="text-xs px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-500">
              AI Active
            </span>

          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

            {recommendations.map(
              (recommendation) => {
                const executed =
                  executedIds.includes(
                    recommendation.id
                  );

                return (
                  <Card
                    key={recommendation.id}
                    className="p-5 flex flex-col"
                  >

                    <div className="flex justify-between">

                      <span className="text-xs px-2 py-1 rounded-full bg-amber-500/10 text-amber-500">
                        {
                          recommendation.priority
                        }{" "}
                        Priority
                      </span>

                      <span className="text-xs text-indigo-500">
                        {
                          recommendation.confidence
                        }{" "}
                        Conf.
                      </span>

                    </div>

                    <h3 className="font-bold text-slate-900 dark:text-white mt-4">
                      {recommendation.title}
                    </h3>

                    <p className="text-sm text-slate-500 mt-2 flex-1">
                      {
                        recommendation.description
                      }
                    </p>

                    <div className="grid grid-cols-2 gap-3 my-4">

                      <div className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800">

                        <p className="text-xs text-slate-500">
                          Est. Revenue
                        </p>

                        <p className="font-bold text-emerald-500">
                          {
                            recommendation.estRevenue
                          }
                        </p>

                      </div>

                      <div className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800">

                        <p className="text-xs text-slate-500">
                          Expected ROI
                        </p>

                        <p className="font-bold text-indigo-500">
                          {
                            recommendation.expectedRoi
                          }
                        </p>

                      </div>

                    </div>

                    <button
                      disabled={executed}
                      onClick={() =>
                        executeRecommendation(
                          recommendation
                        )
                      }
                      className={`py-2.5 rounded-xl text-sm font-semibold ${
                        executed
                          ? "bg-slate-200 dark:bg-slate-800 text-slate-500"
                          : "bg-indigo-600 hover:bg-indigo-500 text-white"
                      }`}
                    >
                      {executed
                        ? "Recommendation Applied"
                        : recommendation.actionText}
                    </button>

                  </Card>
                );
              }
            )}

          </div>

        </div>
      )}

      {/* =================================================
         ALERTS
      ================================================= */}

      {activeTab === "alerts" && (
        <div className="space-y-4">

          <div className="flex justify-between items-center">

            <div>

              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                Marketing Alerts
              </h2>

              <p className="text-xs text-slate-500">
                Real-time anomalies and campaign
                warnings.
              </p>

            </div>

            <span className="text-xs px-3 py-1 rounded-full bg-amber-500/10 text-amber-500">
              {alerts.length} Active
            </span>

          </div>

          {alerts.length === 0 && (
            <Card className="p-10 text-center">

              <CheckCircle2 className="w-8 h-8 mx-auto text-emerald-500" />

              <p className="text-sm text-slate-500 mt-3">
                All marketing alerts are resolved.
              </p>

            </Card>
          )}

          {alerts.map((alert) => {

            const Icon =
              alert.severity === "Critical"
                ? ShieldAlert
                : alert.severity === "High"
                ? AlertTriangle
                : AlertCircle;

            return (
              <Card
                key={alert.id}
                className="p-4"
              >

                <div className="flex flex-col md:flex-row md:justify-between gap-4">

                  <div className="flex gap-3">

                    <div className="p-2 rounded-lg bg-rose-500/10 h-fit">

                      <Icon className="w-5 h-5 text-rose-500" />

                    </div>

                    <div>

                      <div className="flex items-center gap-2">

                        <span className="text-xs font-bold">
                          {alert.severity}
                        </span>

                        <span className="text-xs text-slate-400">
                          • {alert.time}
                        </span>

                      </div>

                      <h3 className="font-semibold text-slate-900 dark:text-white mt-1">
                        {alert.title}
                      </h3>

                      <p className="text-sm text-slate-500 mt-1">
                        {alert.message}
                      </p>

                    </div>

                  </div>

                  <button
                    onClick={() =>
                      resolveAlert(alert.id)
                    }
                    className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-sm"
                  >
                    {alert.action}
                  </button>

                </div>

              </Card>
            );
          })}

        </div>
      )}

      {/* =================================================
         REPORTS
      ================================================= */}

      {activeTab === "reports" && (
        <div className="space-y-5">

          <div>

            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              Executive Report Suite
            </h2>

            <p className="text-xs text-slate-500">
              Generate and export marketing
              performance reports.
            </p>

          </div>

          <Card className="p-6">

            <h3 className="font-semibold text-slate-900 dark:text-white">
              Select Report Type
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 mt-4">

              {[
                "Campaign Performance",
                "Marketing ROI",
                "Customer Segmentation",
                "Social Media",
                "Revenue Attribution",
              ].map((report) => (
                <button
                  key={report}
                  className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-indigo-500 text-left text-sm"
                >
                  <FileText className="w-4 h-4 text-indigo-500 mb-2" />

                  {report}
                </button>
              ))}

            </div>

            <div className="flex flex-wrap gap-3 mt-6">

              <button
                onClick={downloadCSV}
                className="px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold"
              >
                Download CSV
              </button>

              <button
                onClick={() =>
                  window.print()
                }
                className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold"
              >
                Print Report
              </button>

            </div>

          </Card>

        </div>
      )}

    </div>
  );
}