"use client";

import React, {
  useEffect,
  useMemo,
  useState,
} from "react";

import { motion, AnimatePresence } from "framer-motion";

import {
  BarChart,
  Bar,
  PieChart as RPieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import {
  Boxes,
  PackageCheck,
  AlertTriangle,
  PackageX,
  HeartPulse,
  Search,
  RefreshCw,
  FileDown,
  Sparkles,
  ArrowUpRight,
  Filter,
  Layers,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  TrendingUp,
  PackageSearch,
  ShieldAlert,
  Loader2,
} from "lucide-react";

import {
  getInventoryAnalysis,
  InventoryAnalysis,
  InventoryItem,
} from "@/services/inventoryApi";


type ProductStatus =
  | "In Stock"
  | "Low Stock"
  | "Out of Stock"
  | "Overstocked";

type Product = InventoryItem & {
  status: ProductStatus;
};


const chartColors = [
  "#3b82f6",
  "#8b5cf6",
  "#06b6d4",
  "#f59e0b",
  "#ec4899",
  "#10b981",
  "#f97316",
];

const CategoryTooltip = ({ active, payload }: any) => {
  if (!active || !payload || payload.length === 0) {
    return null;
  }

  const data = payload[0].payload;

  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 shadow-lg dark:border-slate-700 dark:bg-slate-800">
      <p className="font-semibold text-slate-900 dark:text-white">
        {data.name}
      </p>

      <p className="text-sm font-medium text-blue-500">
        {data.value}%
      </p>
    </div>
  );
};


export default function InventoryAgent() {

  /* ================================================================
     API DATA
  ================================================================= */

  const [analyses, setAnalyses] = useState<
    InventoryAnalysis[]
  >([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [toastMsg, setToastMsg] = useState("");


  /* ================================================================
     FILTER STATES
  ================================================================= */

  const [search, setSearch] = useState("");

  const [categoryFilter, setCategoryFilter] =
    useState("All");

  const [supplierFilter, setSupplierFilter] =
    useState("All");

  const [statusFilter, setStatusFilter] =
    useState("All");

  const [sortKey, setSortKey] =
    useState<keyof Product>("currentStock");

  const [sortDir, setSortDir] =
    useState<"asc" | "desc">("asc");

  const [page, setPage] = useState(1);

  const pageSize = 6;


  /* ================================================================
     TOAST
  ================================================================= */

  const showToast = (message: string) => {

    setToastMsg(message);

    setTimeout(() => {
      setToastMsg("");
    }, 3000);

  };


  /* ================================================================
     LOAD DATA FROM BACKEND
  ================================================================= */

  const loadInventoryData = async () => {

    try {

      setLoading(true);

      setError("");

      const data =
        await getInventoryAnalysis();

      setAnalyses(data);

    } catch (err) {

      console.error(
        "Inventory API Error:",
        err
      );

      setError(
        err instanceof Error
          ? err.message
          : "Failed to load inventory data"
      );

    } finally {

      setLoading(false);

    }

  };


  useEffect(() => {

    loadInventoryData();

  }, []);


  /* ================================================================
     CONVERT API DATA TO PRODUCTS
  ================================================================= */

  const products: Product[] = useMemo(() => {

    return analyses.map((analysis) => ({

      ...analysis.item,

      status: analysis.stockStatus,

    }));

  }, [analyses]);


  /* ================================================================
     FILTER OPTIONS
  ================================================================= */

  const categories = useMemo(() => {

    return [
      ...new Set(
        products.map(
          (product) => product.category
        )
      ),
    ];

  }, [products]);


  const suppliers = useMemo(() => {

    return [
      ...new Set(
        products
          .map(
            (product) => product.supplier
          )
          .filter(Boolean)
      ),
    ];

  }, [products]);


  /* ================================================================
     FILTER PRODUCTS
  ================================================================= */

  const filteredProducts = useMemo(() => {

    return products
      .filter((product) => {

        const searchText =
          search.toLowerCase();

        const matchSearch =
          product.name
            .toLowerCase()
            .includes(searchText) ||
          product.sku
            .toLowerCase()
            .includes(searchText);

        const matchCategory =
          categoryFilter === "All" ||
          product.category === categoryFilter;

        const matchSupplier =
          supplierFilter === "All" ||
          product.supplier === supplierFilter;

        const matchStatus =
          statusFilter === "All" ||
          product.status === statusFilter;

        return (
          matchSearch &&
          matchCategory &&
          matchSupplier &&
          matchStatus
        );

      })

      .sort((a, b) => {

        const direction =
          sortDir === "asc"
            ? 1
            : -1;

        const aValue = a[sortKey];

        const bValue = b[sortKey];

        if (typeof aValue === "number" &&
          typeof bValue === "number") {

          return (
            (aValue - bValue) *
            direction
          );

        }

        return (
          String(aValue)
            .localeCompare(
              String(bValue)
            ) * direction
        );

      });

  }, [
    products,
    search,
    categoryFilter,
    supplierFilter,
    statusFilter,
    sortKey,
    sortDir,
  ]);


  /* ================================================================
     PAGINATION
  ================================================================= */

  const totalPages = Math.max(
    1,
    Math.ceil(
      filteredProducts.length / pageSize
    )
  );

  const pagedProducts =
    filteredProducts.slice(
      (page - 1) * pageSize,
      page * pageSize
    );


  /* ================================================================
     SORT
  ================================================================= */

  const toggleSort = (
    key: keyof Product
  ) => {

    if (sortKey === key) {

      setSortDir(
        sortDir === "asc"
          ? "desc"
          : "asc"
      );

    } else {

      setSortKey(key);

      setSortDir("asc");

    }

  };


  /* ================================================================
     KPI CALCULATIONS
  ================================================================= */

  const totalInventoryValue =
    products.reduce(
      (total, product) =>
        total +
        product.currentStock *
        product.unitPrice,
      0
    );


  const lowStockProducts =
    products.filter(
      (product) =>
        product.status === "Low Stock"
    );


  const outOfStockProducts =
    products.filter(
      (product) =>
        product.status === "Out of Stock"
    );


  const overstockProducts =
    products.filter(
      (product) =>
        product.status === "Overstocked"
    );


  const healthyProducts =
    products.filter(
      (product) =>
        product.status === "In Stock"
    );


  const inventoryHealthScore =

    products.length > 0

      ? Math.round(

        (
          healthyProducts.length /
          products.length
        ) * 100

      )

      : 0;


  /* ================================================================
     ALERTS FROM INVENTORY AGENT
  ================================================================= */

  const allAlerts = useMemo(() => {

    return analyses.flatMap(
      (analysis) =>

        analysis.alerts.map(
          (alert) => ({

            ...alert,

            productName:
              analysis.item.name,

          })
        )

    );

  }, [analyses]);


  /* ================================================================
     RECOMMENDATIONS FROM INVENTORY AGENT
  ================================================================= */

  const allRecommendations =
    useMemo(() => {

      return analyses.flatMap(
        (analysis) =>

          analysis.recommendations.map(
            (recommendation) => ({

              ...recommendation,

              productName:
                analysis.item.name,

            })
          )

      );

    }, [analyses]);


  /* ================================================================
     CATEGORY CHART
  ================================================================= */

  const categoryChartData =
    useMemo(() => {

      const categoryMap =
        new Map<string, number>();

      products.forEach(
        (product) => {

          categoryMap.set(

            product.category,

            (categoryMap.get(
              product.category
            ) || 0) + 1

          );

        }
      );

      const total =
        products.length || 1;

      return Array.from(
        categoryMap.entries()
      ).map(
        ([name, count], index) => ({

          name,

          value:
            Math.round(
              (count / total) * 100
            ),

          color:
            chartColors[
            index %
            chartColors.length
            ],

        })
      );

    }, [products]);


  /* ================================================================
     STOCK LEVEL CHART
  ================================================================= */

  const stockLevelsData =
    useMemo(() => {

      return [...products]

        .sort(
          (a, b) =>
            a.currentStock -
            b.currentStock
        )

        .slice(0, 8)

        .map((product) => ({

          name:
            product.name.length > 14
              ? product.name.slice(
                0,
                14
              ) + "..."
              : product.name,

          Current:
            product.currentStock,

          Reorder:
            product.reorderLevel,

          Max:
            product.maxStock,

        }));

    }, [products]);


  /* ================================================================
     STOCK UTILIZATION CHART
  ================================================================= */

  const stockUtilizationData =
    useMemo(() => {

      return [...products]

        .slice(0, 8)

        .map((product) => {

          const percentage =

            product.maxStock > 0

              ? Math.round(

                (
                  product.currentStock /
                  product.maxStock
                ) * 100

              )

              : 0;

          return {

            name:
              product.name.length > 14
                ? product.name.slice(
                  0,
                  14
                ) + "..."
                : product.name,

            Utilization:
              Math.min(
                percentage,
                100
              ),

          };

        });

    }, [products]);


  /* ================================================================
     CSV EXPORT
  ================================================================= */

  const handleExportCSV = () => {

    const headers = [
      "Product Name",
      "SKU",
      "Category",
      "Current Stock",
      "Reorder Level",
      "Max Stock",
      "Unit Price",
      "Supplier",
      "Status",
    ];


    const rows = products.map(
      (product) => [

        product.name,

        product.sku,

        product.category,

        product.currentStock,

        product.reorderLevel,

        product.maxStock,

        product.unitPrice,

        product.supplier,

        product.status,

      ].join(",")
    );


    const csv =
      [
        headers.join(","),
        ...rows,
      ].join("\n");


    const blob = new Blob(
      [csv],
      {
        type: "text/csv",
      }
    );


    const url =
      window.URL.createObjectURL(
        blob
      );


    const link =
      document.createElement("a");


    link.href = url;

    link.download =
      `Franchise_Inventory_Report_${new Date()
        .toISOString()
        .slice(0, 10)
      }.csv`;


    link.click();


    window.URL.revokeObjectURL(
      url
    );


    showToast(
      "Inventory report downloaded!"
    );

  };


  /* ================================================================
     STATUS STYLE
  ================================================================= */

  const getStatusStyle = (
    status: ProductStatus
  ) => {

    if (status === "In Stock") {

      return {
        badge:
          "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20",

        dot:
          "bg-emerald-500",
      };

    }


    if (status === "Low Stock") {

      return {
        badge:
          "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20",

        dot:
          "bg-amber-500",
      };

    }


    if (status === "Overstocked") {

      return {
        badge:
          "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-500/10 dark:text-blue-400 dark:border-blue-500/20",

        dot:
          "bg-blue-500",
      };

    }


    return {

      badge:
        "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/10 dark:text-rose-400 dark:border-rose-500/20",

      dot:
        "bg-rose-500",

    };

  };


  /* ================================================================
     LOADING
  ================================================================= */

  if (loading) {

    return (

      <div className="min-h-[400px] flex flex-col items-center justify-center gap-3">

        <Loader2
          size={34}
          className="animate-spin text-blue-500"
        />

        <p className="text-sm text-slate-500">
          Inventory Agent is analyzing
          real database data...
        </p>

      </div>

    );

  }


  /* ================================================================
     ERROR
  ================================================================= */

  if (error) {

    return (

      <div className="min-h-[400px] flex flex-col items-center justify-center gap-4">

        <ShieldAlert
          size={42}
          className="text-rose-500"
        />

        <div className="text-center">

          <h2 className="font-semibold text-slate-900 dark:text-white">

            Failed to load Inventory Agent

          </h2>

          <p className="text-sm text-slate-500 mt-2">

            {error}

          </p>

        </div>


        <button

          onClick={loadInventoryData}

          className="px-4 py-2 rounded-xl bg-blue-600 text-white text-sm"

        >

          Try Again

        </button>

      </div>

    );

  }


  return (

    <div className="space-y-6">


      {/* ============================================================
          TOAST
      ============================================================ */}

      <AnimatePresence>

        {toastMsg && (

          <motion.div

            initial={{
              opacity: 0,
              y: -20,
            }}

            animate={{
              opacity: 1,
              y: 0,
            }}

            exit={{
              opacity: 0,
              y: -20,
            }}

            className="fixed top-20 right-6 z-50 px-4 py-3 rounded-2xl bg-emerald-600 text-white shadow-xl text-xs font-semibold flex items-center gap-2"

          >

            <CheckCircle2 size={16} />

            {toastMsg}

          </motion.div>

        )}

      </AnimatePresence>


      {/* ============================================================
          HEADER
      ============================================================ */}

      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">

        <div>

          <div className="flex items-center gap-2 text-xs font-semibold text-blue-600 dark:text-blue-400 mb-1">

            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />

            AI AGENT · INVENTORY INTELLIGENCE

          </div>


          <h1 className="text-2xl lg:text-3xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2.5">

            <Boxes className="text-blue-600" />

            Inventory Agent Module

          </h1>


          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-2xl">

            Real-time inventory analysis powered
            by PostgreSQL data and the Inventory Agent.

          </p>

        </div>


        <div className="flex flex-wrap gap-2">

          <button

            onClick={loadInventoryData}

            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-blue-600 to-purple-600"

          >

            <RefreshCw size={14} />

            Refresh Analysis

          </button>


          <button

            onClick={handleExportCSV}

            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700"

          >

            <FileDown size={14} />

            Export Report

          </button>

        </div>

      </div>


      {/* ============================================================
          KPI CARDS
      ============================================================ */}

      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">

        {[
          {
            label: "Total Inventory Value",
            value:
              "₹" +
              totalInventoryValue.toLocaleString(
                "en-IN"
              ),
            icon: Boxes,
            color: "#3b82f6",
            detail:
              "Current stock × unit price",
          },

          {
            label: "Total Products",
            value:
              `${products.length} SKUs`,
            icon: Layers,
            color: "#8b5cf6",
            detail:
              "Real database items",
          },

          {
            label: "Low Stock",
            value:
              `${lowStockProducts.length}`,
            icon: AlertTriangle,
            color: "#f59e0b",
            detail:
              "At reorder threshold",
          },

          {
            label: "Out of Stock",
            value:
              `${outOfStockProducts.length}`,
            icon: PackageX,
            color: "#f43f5e",
            detail:
              "Needs urgent action",
          },

          {
            label: "Overstocked",
            value:
              `${overstockProducts.length}`,
            icon: PackageSearch,
            color: "#0ea5e9",
            detail:
              "Above max stock",
          },

          {
            label: "Inventory Health",
            value:
              `${inventoryHealthScore}%`,
            icon: HeartPulse,
            color: "#10b981",
            detail:
              "Items currently in stock",
          },

        ].map(
          (kpi, index) => {

            const Icon =
              kpi.icon;

            return (

              <motion.div

                key={kpi.label}

                initial={{
                  opacity: 0,
                  y: 15,
                }}

                animate={{
                  opacity: 1,
                  y: 0,
                }}

                transition={{
                  delay:
                    index * 0.05,
                }}

                className="rounded-2xl border border-slate-200/70 dark:border-slate-700/60 bg-white/70 dark:bg-slate-900/60 backdrop-blur-xl p-4 shadow-sm"

              >

                <div className="flex justify-between mb-3">

                  <div

                    className="w-9 h-9 rounded-xl flex items-center justify-center"

                    style={{
                      backgroundColor:
                        `${kpi.color}1A`,
                    }}

                  >

                    <Icon
                      size={18}
                      style={{
                        color:
                          kpi.color,
                      }}
                    />

                  </div>

                </div>


                <p className="text-xl font-bold text-slate-900 dark:text-white">

                  {kpi.value}

                </p>


                <p className="text-xs font-medium text-slate-600 dark:text-slate-300 mt-1">

                  {kpi.label}

                </p>


                <p className="text-[10px] text-slate-400 mt-2">

                  {kpi.detail}

                </p>

              </motion.div>

            );

          }
        )}

      </div>


      {/* ============================================================
          AI INSIGHTS + ALERTS
      ============================================================ */}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">


        {/* AI RECOMMENDATIONS */}

        <div className="xl:col-span-2 rounded-2xl border border-slate-200/70 dark:border-slate-700/60 bg-white/70 dark:bg-slate-900/60 backdrop-blur-xl p-5 shadow-sm">

          <div className="flex items-center justify-between mb-4">

            <div className="flex items-center gap-2">

              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white">

                <Sparkles size={16} />

              </div>


              <div>

                <h2 className="font-semibold text-slate-900 dark:text-white">

                  AI Inventory Recommendations

                </h2>


                <p className="text-xs text-slate-500">

                  Generated by your Inventory Agent

                </p>

              </div>

            </div>


            <span className="px-2.5 py-1 rounded-full bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 text-xs font-semibold">

              {allRecommendations.length} Actions

            </span>

          </div>


          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">

            {allRecommendations.length === 0 ? (

              <p className="text-xs text-slate-400">

                No recommendations generated.
                Inventory looks stable.

              </p>

            ) : (

              allRecommendations.map(
                (
                  recommendation,
                  index
                ) => (

                  <div

                    key={`${recommendation.productId}-${index}`}

                    className="p-3.5 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/30"

                  >

                    <div className="flex justify-between gap-2 mb-2">

                      <span className="text-xs font-semibold text-slate-900 dark:text-white">

                        {
                          recommendation.title
                        }

                      </span>


                      <span

                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${recommendation.priority ===
                            "high"
                            ? "bg-rose-100 text-rose-600"
                            : recommendation.priority ===
                              "medium"
                              ? "bg-amber-100 text-amber-600"
                              : "bg-blue-100 text-blue-600"
                          }`}

                      >

                        {
                          recommendation.priority.toUpperCase()
                        }

                      </span>

                    </div>


                    <p className="text-[11px] font-medium text-blue-600 dark:text-blue-400 mb-1">

                      {
                        recommendation.productName
                      }

                    </p>


                    <p className="text-xs text-slate-500 leading-relaxed">

                      {
                        recommendation.description
                      }

                    </p>


                    <button

                      onClick={() =>
                        showToast(
                          `Action selected for ${recommendation.productName}`
                        )
                      }

                      className="mt-3 text-[11px] font-semibold text-blue-600 flex items-center gap-1"

                    >

                      Review Action

                      <ArrowUpRight
                        size={11}
                      />

                    </button>

                  </div>

                )
              )

            )}

          </div>

        </div>


        {/* ALERTS */}

        <div className="rounded-2xl border border-slate-200/70 dark:border-slate-700/60 bg-white/70 dark:bg-slate-900/60 backdrop-blur-xl p-5 shadow-sm">

          <h2 className="font-semibold text-slate-900 dark:text-white mb-1">

            Inventory Status Alerts

          </h2>


          <p className="text-xs text-slate-500 mb-4">

            Live alerts generated by the agent

          </p>


          <div className="space-y-3">

            {allAlerts.length === 0 ? (

              <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-500/10">

                <PackageCheck
                  size={18}
                  className="text-emerald-500 mb-2"
                />

                <p className="text-xs font-semibold">

                  No critical alerts

                </p>

              </div>

            ) : (

              allAlerts
                .slice(0, 6)
                .map(
                  (alert, index) => {

                    const critical =
                      alert.type ===
                      "critical";

                    return (

                      <div

                        key={`${alert.productId}-${index}`}

                        className={`p-3 rounded-xl border ${critical
                            ? "bg-rose-50 border-rose-200 dark:bg-rose-500/10"
                            : "bg-amber-50 border-amber-200 dark:bg-amber-500/10"
                          }`}

                      >

                        <div className="flex gap-2">

                          {critical ? (

                            <PackageX
                              size={16}
                              className="text-rose-500 shrink-0"
                            />

                          ) : (

                            <AlertTriangle
                              size={16}
                              className="text-amber-500 shrink-0"
                            />

                          )}


                          <div>

                            <p className="text-xs font-semibold">

                              {
                                alert.title
                              }

                            </p>


                            <p className="text-[11px] text-slate-500 mt-1">

                              {
                                alert.productName
                              }

                            </p>


                            <p className="text-[11px] text-slate-500">

                              {
                                alert.message
                              }

                            </p>

                          </div>

                        </div>

                      </div>

                    );

                  }
                )

            )}

          </div>

        </div>

      </div>


      {/* ============================================================
          CHARTS
      ============================================================ */}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">


        {/* CATEGORY

        <div className="rounded-2xl border border-slate-200/70 dark:border-slate-700/60 bg-white/70 dark:bg-slate-900/60 p-5 shadow-sm">

          <h3 className="font-semibold text-slate-900 dark:text-white text-sm">

            Inventory by Category

          </h3>


          <p className="text-[11px] text-slate-400 mb-3">

            Real product distribution

          </p>


          <ResponsiveContainer
            width="100%"
            height={220}
          >

            <RPieChart>

              <Tooltip
                formatter={(value) => [
                  `${value}%`,
                  "Share",
                ]}
              />


              <Pie

                data={
                  categoryChartData
                }

                dataKey="value"

                nameKey="name"

                innerRadius={45}

                outerRadius={75}

                paddingAngle={4}

              >

                {categoryChartData.map(
                  (
                    entry,
                    index
                  ) => (

                    <Cell

                      key={index}

                      fill={
                        entry.color
                      }

                    />

                  )
                )}

              </Pie>

            </RPieChart>

          </ResponsiveContainer>

        </div> */}



        {/* CATEGORY */}

        <div className="rounded-2xl border border-slate-200/70 dark:border-slate-700/60 bg-white/70 dark:bg-slate-900/60 p-5 shadow-sm">

          <h3 className="font-semibold text-slate-900 dark:text-white text-sm">
            Inventory by Category
          </h3>

          <p className="text-[11px] text-slate-400 mb-3">
            Real product distribution
          </p>

          <ResponsiveContainer
            width="100%"
            height={220}
          >
            <RPieChart>

              <Pie
                data={categoryChartData}
                dataKey="value"
                nameKey="name"
                innerRadius={45}
                outerRadius={75}
                paddingAngle={4}
              >
                {categoryChartData.map(
                  (entry, index) => (
                    <Cell
                      key={index}
                      fill={entry.color}
                    />
                  )
                )}
              </Pie>

              <Tooltip content={<CategoryTooltip />} />

            </RPieChart>

          </ResponsiveContainer>

          {/* CATEGORY NAME + PERCENTAGE */}

          <div className="space-y-2 mt-2">

            {categoryChartData.map((category) => (

              <div
                key={category.name}
                className="flex items-center justify-between text-xs"
              >

                <div className="flex items-center gap-2">

                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{
                      backgroundColor: category.color,
                    }}
                  />

                  <span className="text-slate-600 dark:text-slate-300">
                    {category.name}
                  </span>

                </div>

                <span className="font-semibold text-slate-900 dark:text-white">
                  {category.value}%
                </span>

              </div>

            ))}

          </div>

        </div>


        {/* STOCK VS REORDER */}

        <div className="rounded-2xl border border-slate-200/70 dark:border-slate-700/60 bg-white/70 dark:bg-slate-900/60 p-5 shadow-sm">

          <h3 className="font-semibold text-slate-900 dark:text-white text-sm">

            Stock vs Reorder Level

          </h3>


          <p className="text-[11px] text-slate-400 mb-3">

            Lowest stock products first

          </p>


          <ResponsiveContainer
            width="100%"
            height={220}
          >

            <BarChart
              data={stockLevelsData}
            >

              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
              />


              <XAxis
                dataKey="name"
                tick={{
                  fontSize: 9,
                }}
              />


              <YAxis
                tick={{
                  fontSize: 9,
                }}
              />


              <Tooltip />


              <Bar
                dataKey="Current"
                fill="#3b82f6"
                radius={[4, 4, 0, 0]}
              />


              <Bar
                dataKey="Reorder"
                fill="#f43f5e"
                radius={[4, 4, 0, 0]}
              />

            </BarChart>

          </ResponsiveContainer>

        </div>


        {/* UTILIZATION */}

        <div className="rounded-2xl border border-slate-200/70 dark:border-slate-700/60 bg-white/70 dark:bg-slate-900/60 p-5 shadow-sm">

          <h3 className="font-semibold text-slate-900 dark:text-white text-sm">

            Stock Capacity Utilization

          </h3>


          <p className="text-[11px] text-slate-400 mb-3">

            Current stock compared with maximum capacity

          </p>


          <ResponsiveContainer
            width="100%"
            height={220}
          >

            <BarChart
              data={
                stockUtilizationData
              }
            >

              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
              />


              <XAxis
                dataKey="name"
                tick={{
                  fontSize: 9,
                }}
              />


              <YAxis
                domain={[0, 100]}
                tickFormatter={(value) =>
                  `${value}%`
                }
              />


              <Tooltip />


              <Bar

                dataKey="Utilization"

                fill="#10b981"

                radius={[
                  4,
                  4,
                  0,
                  0,
                ]}

              />

            </BarChart>

          </ResponsiveContainer>

        </div>

      </div>


      {/* ============================================================
          INVENTORY TABLE
      ============================================================ */}

      <div className="rounded-2xl border border-slate-200/70 dark:border-slate-700/60 bg-white/70 dark:bg-slate-900/60 backdrop-blur-xl p-5 shadow-sm">


        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 mb-5">

          <div>

            <h2 className="font-semibold text-slate-900 dark:text-white text-base">

              Inventory Catalog

            </h2>


            <p className="text-xs text-slate-500">

              Showing {
                filteredProducts.length
              } real inventory items

            </p>

          </div>


          <div className="flex flex-wrap gap-2">


            {/* SEARCH */}

            <div className="relative w-full sm:w-56">

              <Search
                size={14}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />


              <input

                value={search}

                onChange={(event) => {

                  setSearch(
                    event.target.value
                  );

                  setPage(1);

                }}

                placeholder="Search SKU or Product..."

                className="w-full pl-8 pr-3 py-2 text-xs rounded-xl bg-slate-100 dark:bg-slate-800"

              />

            </div>


            {/* CATEGORY */}

            <select

              value={
                categoryFilter
              }

              onChange={(event) => {

                setCategoryFilter(
                  event.target.value
                );

                setPage(1);

              }}

              className="text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2"

            >

              <option value="All">

                All Categories

              </option>


              {categories.map(
                (category) => (

                  <option
                    key={category}
                    value={category}
                  >

                    {category}

                  </option>

                )
              )}

            </select>


            {/* SUPPLIER */}

            <select

              value={
                supplierFilter
              }

              onChange={(event) => {

                setSupplierFilter(
                  event.target.value
                );

                setPage(1);

              }}

              className="text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2"

            >

              <option value="All">

                All Suppliers

              </option>


              {suppliers.map(
                (supplier) => (

                  <option
                    key={supplier}
                    value={supplier}
                  >

                    {supplier}

                  </option>

                )
              )}

            </select>


            {/* STATUS */}

            <select

              value={
                statusFilter
              }

              onChange={(event) => {

                setStatusFilter(
                  event.target.value
                );

                setPage(1);

              }}

              className="text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2"

            >

              <option value="All">

                All Status

              </option>

              <option value="In Stock">

                In Stock

              </option>

              <option value="Low Stock">

                Low Stock

              </option>

              <option value="Out of Stock">

                Out of Stock

              </option>

              <option value="Overstocked">

                Overstocked

              </option>

            </select>

          </div>

        </div>


        <div className="overflow-x-auto">

          <table className="w-full text-xs min-w-[1000px]">


            <thead>

              <tr className="text-left uppercase tracking-wide text-slate-400 border-b border-slate-200 dark:border-slate-800">

                <th className="py-3 pr-4">

                  Product Name

                </th>

                <th className="py-3 pr-4">

                  SKU

                </th>

                <th className="py-3 pr-4">

                  Category

                </th>

                <th className="py-3 pr-4">

                  <button

                    onClick={() =>
                      toggleSort(
                        "currentStock"
                      )
                    }

                    className="flex items-center gap-1"

                  >

                    Current Stock

                    <ArrowUpDown
                      size={11}
                    />

                  </button>

                </th>

                <th className="py-3 pr-4">

                  Reorder Level

                </th>

                <th className="py-3 pr-4">

                  Max Stock

                </th>

                <th className="py-3 pr-4">

                  Unit Price

                </th>

                <th className="py-3 pr-4">

                  Supplier

                </th>

                <th className="py-3 pr-4">

                  Status

                </th>

              </tr>

            </thead>


            <tbody>

              {pagedProducts.length === 0 ? (

                <tr>

                  <td
                    colSpan={9}
                    className="py-10 text-center text-slate-400"
                  >

                    No matching inventory
                    products found.

                  </td>

                </tr>

              ) : (

                pagedProducts.map(
                  (product) => {

                    const style =
                      getStatusStyle(
                        product.status
                      );

                    return (

                      <tr

                        key={product.id}

                        className="border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/40"

                      >

                        <td className="py-3 pr-4 font-semibold text-slate-800 dark:text-slate-100">

                          {product.name}

                        </td>


                        <td className="py-3 pr-4 text-slate-500 font-mono">

                          {
                            product.sku ||
                            "-"
                          }

                        </td>


                        <td className="py-3 pr-4">

                          {
                            product.category
                          }

                        </td>


                        <td className="py-3 pr-4 font-semibold">

                          {
                            product.currentStock
                          }

                        </td>


                        <td className="py-3 pr-4">

                          {
                            product.reorderLevel
                          }

                        </td>


                        <td className="py-3 pr-4">

                          {
                            product.maxStock
                          }

                        </td>


                        <td className="py-3 pr-4">

                          ₹{
                            product.unitPrice
                              .toLocaleString(
                                "en-IN"
                              )
                          }

                        </td>


                        <td className="py-3 pr-4">

                          {
                            product.supplier ||
                            "-"
                          }

                        </td>


                        <td className="py-3 pr-4">

                          <span

                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium border ${style.badge}`}

                          >

                            <span

                              className={`w-1.5 h-1.5 rounded-full ${style.dot}`}

                            />

                            {
                              product.status
                            }

                          </span>

                        </td>

                      </tr>

                    );

                  }
                )

              )}

            </tbody>

          </table>

        </div>


        {/* PAGINATION */}

        <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">

          <span className="text-xs text-slate-400">

            Page {page} of {
              totalPages
            }

          </span>


          <div className="flex gap-2">

            <button

              disabled={
                page === 1
              }

              onClick={() =>
                setPage(
                  (current) =>
                    current - 1
                )
              }

              className="p-2 rounded-lg border disabled:opacity-40"

            >

              <ChevronLeft
                size={15}
              />

            </button>


            <button

              disabled={
                page ===
                totalPages
              }

              onClick={() =>
                setPage(
                  (current) =>
                    current + 1
                )
              }

              className="p-2 rounded-lg border disabled:opacity-40"

            >

              <ChevronRight
                size={15}
              />

            </button>

          </div>

        </div>

      </div>

    </div>

  );

}