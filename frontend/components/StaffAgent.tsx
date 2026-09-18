"use client";

import React, {
  useState,
  useMemo,
  useEffect,
} from "react";

import type {
  FormEvent,
} from "react";

import {
  motion,
  AnimatePresence,
} from "framer-motion";

import {
  LineChart,
  Line,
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
  Legend,
} from "recharts";

import {
  Users,
  CalendarDays,
  Clock,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Sparkles,
  Plus,
  Search,
  Filter,
  ArrowRight,
  TrendingUp,
  Award,
  Zap,
  ShieldAlert,
  UserPlus,
  RefreshCw,
  FileText,
  Building2,
  Phone,
  Mail,
  X,
  ChevronRight,
  UserCheck,
  UserX,
  ArrowUpDown,
  SlidersHorizontal,
  Check,
  Flame,
  Star,
} from "lucide-react";

import type {
  LucideIcon,
} from "lucide-react";

import {
  getStaffAnalysis,
  type StaffAnalysis,
} from "../services/staffApi";


/* ================================================================
   TYPES
================================================================ */

type StaffStatus =
  | "On Shift"
  | "On Leave"
  | "Off Duty";

type LeaveStatus =
  | "Pending AI Approval"
  | "Swift Approved"
  | "Approved"
  | "Rejected";

type LeavePriority =
  | "Urgent"
  | "Normal";

type LeaveFilter =
  | "all"
  | "pending"
  | "approved"
  | "rejected"
  | "urgent";

type SectionId =
  | "overview"
  | "swift_leaves"
  | "shift_roster"
  | "attendance"
  | "performance"
  | "insights"
  | "directory"
  | "all";


interface Staff {
  id: number;

  name: string;

  role: string;

  outlet: string;

  status: StaffStatus;

  shift: string;

  phone: string;

  rating: number;

  salesPerHour: string;

  attendance: number;

  leavesTaken: number;

  avatar: string;

  badge: string;

  skills: string[];

  performance: number;

  overtimeHours: number;
}


interface SwiftLeave {
  id: string;

  applicant: string;

  role: string;

  outlet: string;

  leaveType: string;

  startDate: string;

  endDate: string;

  totalDays: number;

  reason: string;

  status: LeaveStatus;

  priority: LeavePriority;

  aiConflict: string;

  replacementSuggested: string;

  appliedAt: string;
}


interface ShiftRoster {
  outlet: string;

  morning: string[];

  evening: string[];

  night: string[];

  coverageScore: number;

  status: string;
}


interface AttendanceTrend {
  day: string;

  attendance: number;

  lateArrivals: number;

  overtimeHours: number;
}


interface LeaveTypeDistribution {
  name: string;

  value: number;

  color: string;
}


interface AIWorkforceInsight {
  id: number;

  type: string;

  icon: LucideIcon;

  title: string;

  detail: string;

  action: string;
}


interface NewLeave {
  applicant: string;

  leaveType: string;

  startDate: string;

  endDate: string;

  reason: string;

  priority: LeavePriority;
}


interface Section {
  id: SectionId;

  label: string;

  icon: LucideIcon;

  count?: number;
}


/* ================================================================
   TEMPORARY LEAVE DATA

   Your current backend does not yet have a Leave table.
   Therefore only leave/roster data stays temporary.

   Real staff data comes from PostgreSQL.
================================================================ */

const initialSwiftLeaves: SwiftLeave[] = [
  {
    id: "LV-2041",
    applicant: "System Employee",
    role: "Staff",
    outlet: "Operations",
    leaveType: "Emergency Leave",
    startDate: "2026-08-08",
    endDate: "2026-08-09",
    totalDays: 2,
    reason: "Emergency leave request",
    status: "Pending AI Approval",
    priority: "Urgent",
    aiConflict:
      "AI is checking workforce availability.",
    replacementSuggested:
      "Searching available staff",
    appliedAt: "Recently",
  },
];


/* ================================================================
   MAIN COMPONENT
================================================================ */

export default function StaffAgent() {

  /* --------------------------------------------------------------
     UI STATE
  -------------------------------------------------------------- */

  const [
    activeSection,
    setActiveSection,
  ] =
    useState<SectionId>(
      "overview"
    );


  /* --------------------------------------------------------------
     REAL STAFF DATA
  -------------------------------------------------------------- */

  const [
    staffList,
    setStaffList,
  ] =
    useState<Staff[]>([]);


  const [
    staffAnalyses,
    setStaffAnalyses,
  ] =
    useState<StaffAnalysis[]>([]);


  const [
    loading,
    setLoading,
  ] =
    useState(true);


  const [
    refreshing,
    setRefreshing,
  ] =
    useState(false);


  const [
    error,
    setError,
  ] =
    useState<string | null>(
      null
    );


  /* --------------------------------------------------------------
     OTHER UI STATE
  -------------------------------------------------------------- */

  const [
    swiftLeaves,
    setSwiftLeaves,
  ] =
    useState<SwiftLeave[]>(
      initialSwiftLeaves
    );


  const [
    leaveFilter,
    setLeaveFilter,
  ] =
    useState<LeaveFilter>(
      "all"
    );


  const [
    searchQuery,
    setSearchQuery,
  ] =
    useState("");


  const [
    outletFilter,
    setOutletFilter,
  ] =
    useState("all");


  const [
    isApplyLeaveOpen,
    setIsApplyLeaveOpen,
  ] =
    useState(false);


  const [
    isAssignShiftOpen,
    setIsAssignShiftOpen,
  ] =
    useState(false);


  const [
    selectedStaff,
    setSelectedStaff,
  ] =
    useState<Staff | null>(
      null
    );


  const [
    newLeave,
    setNewLeave,
  ] =
    useState<NewLeave>({
      applicant: "",
      leaveType:
        "Emergency Medical",
      startDate:
        "2026-08-10",
      endDate:
        "2026-08-11",
      reason: "",
      priority:
        "Normal",
    });


  /* ==============================================================
     LOAD REAL DATA FROM BACKEND
  ============================================================== */

  const loadStaffData =
    async (
      isRefresh = false
    ) => {

      try {

        if (
          isRefresh
        ) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }


        setError(null);


        /* ----------------------------------------------------------
           CALL BACKEND

           POST
           http://localhost:5000/api/staff/analyze
        ---------------------------------------------------------- */

        const data =
          await getStaffAnalysis();


        setStaffAnalyses(
          data
        );


        /* ----------------------------------------------------------
           CONVERT BACKEND DATA
           TO EXISTING UI FORMAT
        ---------------------------------------------------------- */

        const mappedStaff:
          Staff[] =
          data.map(
            (
              analysis
            ) => {

              const staff =
                analysis.staff;


              let uiStatus:
                StaffStatus =
                "Off Duty";


              if (
                staff.status ===
                "Active"
              ) {

                uiStatus =
                  "On Shift";

              } else if (
                staff.status ===
                "On Leave"
              ) {

                uiStatus =
                  "On Leave";

              } else {

                uiStatus =
                  "Off Duty";

              }


              return {

                id:
                  staff.id,

                name:
                  staff.name,

                role:
                  staff.role,


                /* Department shown
                   in old UI as Outlet */
                outlet:
                  staff.department,


                status:
                  uiStatus,


                shift:
                  staff.status ===
                  "Active"
                    ? "Active"
                    : staff.status ||
                      "Unknown",


                /* Not available
                   in database yet */
                phone:
                  "Not Available",


                /* Convert
                   0-100 → 0-5 */
                rating:
                  Number(
                    (
                      staff.performance /
                      20
                    ).toFixed(
                      1
                    )
                  ),


                /* Not available
                   in current database */
                salesPerHour:
                  "N/A",


                attendance:
                  staff.attendance,


                leavesTaken:
                  0,


                avatar:
                  staff.name
                    .split(" ")
                    .map(
                      (
                        word
                      ) =>
                        word[0]
                    )
                    .join("")
                    .slice(
                      0,
                      2
                    )
                    .toUpperCase(),


                badge:
                  analysis.performanceStatus,


                skills:
                  [],


                performance:
                  staff.performance,


                overtimeHours:
                  staff.overtimeHours,

              };

            }
          );


        setStaffList(
          mappedStaff
        );


        /* Set first staff
           automatically in leave form */

        if (
          mappedStaff.length >
          0
        ) {

          setNewLeave(
            (
              previous
            ) => ({
              ...previous,

              applicant:
                previous.applicant ||
                mappedStaff[0]
                  .name,
            })
          );

        }


      } catch (
        err
      ) {

        console.error(
          "Failed to load staff data:",
          err
        );


        setError(
          err instanceof Error
            ? err.message
            : "Failed to load staff data"
        );


      } finally {

        setLoading(
          false
        );

        setRefreshing(
          false
        );

      }

    };


  /* ==============================================================
     LOAD WHEN PAGE OPENS
  ============================================================== */

  useEffect(
    () => {

      loadStaffData();

    },
    []
  );


  /* ==============================================================
     REAL KPI CALCULATIONS
  ============================================================== */

  const totalStaff =
    staffList.length;


  const activeStaff =
    staffList.filter(
      (
        staff
      ) =>
        staff.status ===
        "On Shift"
    ).length;


  const onLeaveStaff =
    staffList.filter(
      (
        staff
      ) =>
        staff.status ===
        "On Leave"
    ).length;


  const absentStaff =
    staffAnalyses.filter(
      (
        analysis
      ) =>
        analysis.staff
          .status ===
        "Absent"
    ).length;


  const averageAttendance =
    staffList.length >
    0
      ? Math.round(
          staffList.reduce(
            (
              sum,
              staff
            ) =>
              sum +
              staff.attendance,
            0
          ) /
            staffList.length
        )
      : 0;


  const averagePerformance =
    staffList.length >
    0
      ? Math.round(
          staffList.reduce(
            (
              sum,
              staff
            ) =>
              sum +
              staff.performance,
            0
          ) /
            staffList.length
        )
      : 0;


  const totalOvertime =
    staffList.reduce(
      (
        sum,
        staff
      ) =>
        sum +
        staff.overtimeHours,
      0
    );


  const totalAlerts =
    staffAnalyses.reduce(
      (
        total,
        analysis
      ) =>
        total +
        analysis.alerts
          .length,
      0
    );


  const totalRecommendations =
    staffAnalyses.reduce(
      (
        total,
        analysis
      ) =>
        total +
        analysis
          .recommendations
          .length,
      0
    );


  /* ==============================================================
     DYNAMIC DEPARTMENTS
  ============================================================== */

  const departments =
    useMemo(
      () => {

        return [
          ...new Set(
            staffList.map(
              (
                staff
              ) =>
                staff.outlet
            )
          ),
        ];

      },
      [
        staffList,
      ]
    );


  /* ==============================================================
     FILTERED STAFF
  ============================================================== */

  const filteredStaff =
    useMemo(
      () => {

        return staffList.filter(
          (
            staff
          ) => {

            const matchesDepartment =
              outletFilter ===
              "all"
                ? true
                : staff.outlet ===
                  outletFilter;


            const search =
              searchQuery
                .toLowerCase();


            const matchesSearch =
              staff.name
                .toLowerCase()
                .includes(
                  search
                ) ||
              staff.role
                .toLowerCase()
                .includes(
                  search
                ) ||
              staff.outlet
                .toLowerCase()
                .includes(
                  search
                );


            return (
              matchesDepartment &&
              matchesSearch
            );

          }
        );

      },
      [
        staffList,
        outletFilter,
        searchQuery,
      ]
    );


  /* ==============================================================
     FILTERED LEAVES
  ============================================================== */

  const filteredLeaves =
    useMemo(
      () => {

        return swiftLeaves.filter(
          (
            leave
          ) => {

            const matchesFilter =
              leaveFilter ===
              "all"
                ? true
                : leaveFilter ===
                  "pending"
                ? leave.status.includes(
                    "Pending"
                  )
                : leaveFilter ===
                  "approved"
                ? leave.status.includes(
                    "Approved"
                  )
                : leaveFilter ===
                  "rejected"
                ? leave.status ===
                  "Rejected"
                : leaveFilter ===
                  "urgent"
                ? leave.priority ===
                  "Urgent"
                : true;


            const search =
              searchQuery
                .toLowerCase();


            const matchesSearch =
              leave.applicant
                .toLowerCase()
                .includes(
                  search
                ) ||
              leave.outlet
                .toLowerCase()
                .includes(
                  search
                ) ||
              leave.leaveType
                .toLowerCase()
                .includes(
                  search
                );


            return (
              matchesFilter &&
              matchesSearch
            );

          }
        );

      },
      [
        swiftLeaves,
        leaveFilter,
        searchQuery,
      ]
    );


  /* ==============================================================
     REAL AI ALERTS
  ============================================================== */

  const allAlerts =
    useMemo(
      () => {

        return staffAnalyses.flatMap(
          (
            analysis
          ) =>
            analysis.alerts.map(
              (
                alert
              ) => ({
                ...alert,

                staffName:
                  analysis.staff
                    .name,

                department:
                  analysis.staff
                    .department,
              })
            )
        );

      },
      [
        staffAnalyses,
      ]
    );


  /* ==============================================================
     REAL AI RECOMMENDATIONS
  ============================================================== */

  const allRecommendations =
    useMemo(
      () => {

        return staffAnalyses.flatMap(
          (
            analysis
          ) =>
            analysis.recommendations.map(
              (
                recommendation
              ) => ({
                ...recommendation,

                staffName:
                  analysis.staff
                    .name,

                department:
                  analysis.staff
                    .department,
              })
            )
        );

      },
      [
        staffAnalyses,
      ]
    );


  /* ==============================================================
     PERFORMANCE CHART DATA
  ============================================================== */

  const performanceData =
    useMemo(
      () => {

        return staffList.map(
          (
            staff
          ) => ({
            name:
              staff.name
                .split(" ")[0],

            Performance:
              staff.performance,

            Attendance:
              staff.attendance,

            Overtime:
              staff.overtimeHours,
          })
        );

      },
      [
        staffList,
      ]
    );


  /* ==============================================================
     ATTENDANCE CHART DATA

     Current database has no historical attendance.
     Therefore current real values are shown
     as the available snapshot.
  ============================================================== */

  const attendanceTrends =
    useMemo(
      () => {

        if (
          staffList.length ===
          0
        ) {
          return [];
        }


        return staffList.map(
          (
            staff
          ) => ({
            day:
              staff.name
                .split(" ")[0],

            attendance:
              staff.attendance,

            lateArrivals:
              0,

            overtimeHours:
              staff.overtimeHours,
          })
        );

      },
      [
        staffList,
      ]
    );


  /* ==============================================================
     STAFF STATUS DATA
  ============================================================== */

  const staffStatusData = [
    {
      name:
        "Active",

      value:
        activeStaff,
    },
    {
      name:
        "On Leave",

      value:
        onLeaveStaff,
    },
    {
      name:
        "Absent",

      value:
        absentStaff,
    },
  ];


  const statusColors = [
    "#10b981",
    "#f59e0b",
    "#ef4444",
  ];


  /* ==============================================================
     AI INSIGHTS FROM REAL BACKEND
  ============================================================== */

  const aiWorkforceInsights:
    AIWorkforceInsight[] =
    useMemo(
      () => {

        const insights:
          AIWorkforceInsight[] =
          [];


        allAlerts.forEach(
          (
            alert,
            index
          ) => {

            insights.push({
              id:
                index + 1,

              type:
                alert.type,

              icon:
                alert.type ===
                "critical"
                  ? ShieldAlert
                  : AlertTriangle,

              title:
                alert.title,

              detail:
                `${alert.staffName}: ${alert.message}`,

              action:
                "Review Staff",
            });

          }
        );


        allRecommendations.forEach(
          (
            recommendation,
            index
          ) => {

            insights.push({
              id:
                allAlerts.length +
                index +
                1,

              type:
                recommendation.priority,

              icon:
                recommendation.priority ===
                "high"
                  ? Flame
                  : Sparkles,

              title:
                recommendation.title,

              detail:
                `${recommendation.staffName}: ${recommendation.description}`,

              action:
                "Review Recommendation",
            });

          }
        );


        if (
          insights.length ===
          0
        ) {

          insights.push({
            id: 1,

            type:
              "success",

            icon:
              CheckCircle2,

            title:
              "Staff Performance Stable",

            detail:
              "No critical staff issues were generated by the current Staff Agent analysis.",

            action:
              "View Staff",
          });

        }


        return insights.slice(
          0,
          6
        );

      },
      [
        allAlerts,
        allRecommendations,
      ]
    );


  /* ==============================================================
     HANDLERS
  ============================================================== */

  const handleApproveLeave =
    (
      id: string
    ): void => {

      setSwiftLeaves(
        (
          previous
        ) =>
          previous.map(
            (
              leave
            ) =>
              leave.id === id
                ? {
                    ...leave,

                    status:
                      "Swift Approved",

                    aiConflict:
                      "Resolved & Shift Reassigned",
                  }
                : leave
          )
      );

    };


  const handleRejectLeave =
    (
      id: string
    ): void => {

      setSwiftLeaves(
        (
          previous
        ) =>
          previous.map(
            (
              leave
            ) =>
              leave.id === id
                ? {
                    ...leave,

                    status:
                      "Rejected",

                    aiConflict:
                      "Declined by Manager",
                  }
                : leave
          )
      );

    };


  const handleCreateLeaveSubmit =
    (
      e: FormEvent<
        HTMLFormElement
      >
    ): void => {

      e.preventDefault();


      const selected =
        staffList.find(
          (
            staff
          ) =>
            staff.name ===
            newLeave.applicant
        );


      const createdLeave:
        SwiftLeave = {

          id:
            `LV-${Math.floor(
              1000 +
                Math.random() *
                  9000
            )}`,

          applicant:
            newLeave.applicant,

          role:
            selected?.role ||
            "Staff Member",

          outlet:
            selected?.outlet ||
            "Unknown",

          leaveType:
            newLeave.leaveType,

          startDate:
            newLeave.startDate,

          endDate:
            newLeave.endDate,

          totalDays:
            1,

          reason:
            newLeave.reason,

          status:
            "Pending AI Approval",

          priority:
            newLeave.priority,

          aiConflict:
            "AI analysis pending",

          replacementSuggested:
            "Searching available staff",

          appliedAt:
            "Just now",
        };


      setSwiftLeaves(
        [
          createdLeave,
          ...swiftLeaves,
        ]
      );


      setIsApplyLeaveOpen(
        false
      );

    };


  /* ==============================================================
     NAVIGATION
  ============================================================== */

  const sections:
    Section[] = [

      {
        id:
          "overview",

        label:
          "Overview",

        icon:
          Users,
      },

      {
        id:
          "swift_leaves",

        label:
          "Swift Leaves Engine",

        icon:
          Zap,

        count:
          swiftLeaves.filter(
            (
              leave
            ) =>
              leave.status.includes(
                "Pending"
              )
          ).length,
      },

      {
        id:
          "shift_roster",

        label:
          "Shift Roster",

        icon:
          CalendarDays,
      },

      {
        id:
          "attendance",

        label:
          "Attendance",

        icon:
          Clock,
      },

      {
        id:
          "performance",

        label:
          "Performance",

        icon:
          Award,
      },

      {
        id:
          "insights",

        label:
          "AI Insights",

        icon:
          Sparkles,
      },

      {
        id:
          "directory",

        label:
          "Staff Directory",

        icon:
          Building2,
      },

    ];


  /* ==============================================================
     LOADING SCREEN
  ============================================================== */

  if (
    loading
  ) {

    return (

      <div className="min-h-[500px] flex flex-col items-center justify-center gap-4">

        <RefreshCw
          className="w-10 h-10 text-blue-600 animate-spin"
        />

        <div className="text-center">

          <h2 className="font-bold text-slate-900 dark:text-white">
            Loading Staff Agent
          </h2>

          <p className="text-sm text-slate-500 mt-1">
            Getting real staff data from PostgreSQL...
          </p>

        </div>

      </div>

    );

  }


  /* ==============================================================
     MAIN UI
  ============================================================== */

  return (

    <div className="space-y-8 pb-12">


      {/* ==========================================================
          HEADER
      ========================================================== */}

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-200/70 dark:border-slate-800">

        <div>

          <div className="flex items-center gap-3">

            <span className="p-2.5 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-500/25">

              <Users className="w-6 h-6" />

            </span>


            <div>

              <div className="flex items-center gap-2 flex-wrap">

                <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">

                  Staff Agent

                </h1>


                <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-semibold border border-emerald-500/20 flex items-center gap-1">

                  <Zap className="w-3 h-3 fill-current" />

                  AI Analysis Active

                </span>

              </div>


              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">

                Real-time staff performance,
                attendance, overtime,
                alerts and AI recommendations.

              </p>

            </div>

          </div>

        </div>


        <div className="flex items-center gap-2 flex-wrap">


          <button
            onClick={() =>
              loadStaffData(
                true
              )
            }
            disabled={
              refreshing
            }
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 transition-all"
          >

            <RefreshCw
              className={`w-4 h-4 text-blue-500 ${
                refreshing
                  ? "animate-spin"
                  : ""
              }`}
            />

            {refreshing
              ? "Refreshing..."
              : "Refresh Data"}

          </button>


          <button
            onClick={() =>
              setIsApplyLeaveOpen(
                true
              )
            }
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-xs font-bold shadow-lg shadow-blue-500/20 hover:opacity-95 transition-all"
          >

            <Plus className="w-4 h-4" />

            Apply Leave

          </button>

        </div>

      </div>


      {/* ==========================================================
          ERROR
      ========================================================== */}

      {error && (

        <div className="rounded-2xl border border-rose-200 dark:border-rose-500/20 bg-rose-50 dark:bg-rose-500/10 p-4 flex items-center justify-between gap-4">

          <div className="flex items-center gap-3">

            <AlertTriangle className="w-5 h-5 text-rose-500 shrink-0" />

            <p className="text-sm text-rose-700 dark:text-rose-300">

              {error}

            </p>

          </div>


          <button
            onClick={() =>
              loadStaffData()
            }
            className="text-xs font-bold text-rose-600"
          >

            Retry

          </button>

        </div>

      )}


      {/* ==========================================================
          SEARCH
      ========================================================== */}

      <div className="flex flex-col md:flex-row gap-3">

        <div className="relative flex-1">

          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />

          <input
            value={
              searchQuery
            }
            onChange={
              (
                e
              ) =>
                setSearchQuery(
                  e.target.value
                )
            }
            placeholder="Search staff, role or department..."
            className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm outline-none focus:border-blue-500"
          />

        </div>


        <select
          value={
            outletFilter
          }
          onChange={
            (
              e
            ) =>
              setOutletFilter(
                e.target.value
              )
          }
          className="px-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm"
        >

          <option value="all">

            All Departments

          </option>


          {departments.map(
            (
              department
            ) => (

              <option
                key={
                  department
                }
                value={
                  department
                }
              >

                {department}

              </option>

            )
          )}

        </select>

      </div>


      {/* ==========================================================
          NAVIGATION
      ========================================================== */}

      <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-slate-200/50 dark:border-slate-800/60">

        {sections.map(
          (
            section
          ) => {

            const Icon =
              section.icon;


            const isActive =
              activeSection ===
              section.id;


            return (

              <button
                key={
                  section.id
                }
                onClick={() =>
                  setActiveSection(
                    section.id
                  )
                }
                className={`px-3.5 py-2 rounded-xl text-xs font-medium flex items-center gap-2 whitespace-nowrap transition-all ${
                  isActive
                    ? "bg-blue-600 text-white shadow-md"
                    : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800"
                }`}
              >

                <Icon className="w-3.5 h-3.5" />

                {section.label}


                {section.count &&
                section.count >
                  0 ? (

                  <span className="px-1.5 py-0.5 rounded-full bg-rose-500 text-white text-[10px]">

                    {section.count}

                  </span>

                ) : null}

              </button>

            );

          }
        )}

      </div>


      {/* ==========================================================
          KPI CARDS
      ========================================================== */}

      {(activeSection ===
        "overview" ||
        activeSection ===
          "all") && (

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">


          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">

            <Users className="w-5 h-5 text-blue-500" />

            <p className="text-xs text-slate-500 mt-3">

              Total Staff

            </p>

            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">

              {totalStaff}

            </h2>

          </div>


          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">

            <UserCheck className="w-5 h-5 text-emerald-500" />

            <p className="text-xs text-slate-500 mt-3">

              Active Staff

            </p>

            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">

              {activeStaff}

            </h2>

          </div>


          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">

            <Clock className="w-5 h-5 text-purple-500" />

            <p className="text-xs text-slate-500 mt-3">

              Avg Attendance

            </p>

            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">

              {averageAttendance}%

            </h2>

          </div>


          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">

            <Award className="w-5 h-5 text-amber-500" />

            <p className="text-xs text-slate-500 mt-3">

              Avg Performance

            </p>

            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">

              {averagePerformance}%

            </h2>

          </div>


          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">

            <AlertTriangle className="w-5 h-5 text-rose-500" />

            <p className="text-xs text-slate-500 mt-3">

              AI Alerts

            </p>

            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">

              {totalAlerts}

            </h2>

          </div>

        </div>

      )}


      {/* ==========================================================
          PERFORMANCE
      ========================================================== */}

      {(activeSection ===
        "overview" ||
        activeSection ===
          "performance" ||
        activeSection ===
          "all") && (

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">


          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">

            <h2 className="font-extrabold text-slate-900 dark:text-white">

              Staff Performance

            </h2>

            <p className="text-xs text-slate-500 mt-1">

              Real performance scores from database

            </p>


            <div className="h-72 mt-4">

              <ResponsiveContainer
                width="100%"
                height="100%"
              >

                <BarChart
                  data={
                    performanceData
                  }
                >

                  <CartesianGrid
                    strokeDasharray="3 3"
                    opacity={0.15}
                  />

                  <XAxis
                    dataKey="name"
                    fontSize={11}
                  />

                  <YAxis />

                  <Tooltip />

                  <Legend />

                  <Bar
                    dataKey="Performance"
                    fill="#3b82f6"
                    radius={[
                      6,
                      6,
                      0,
                      0,
                    ]}
                  />

                  <Bar
                    dataKey="Attendance"
                    fill="#10b981"
                    radius={[
                      6,
                      6,
                      0,
                      0,
                    ]}
                  />

                </BarChart>

              </ResponsiveContainer>

            </div>

          </div>


          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">

            <h2 className="font-extrabold text-slate-900 dark:text-white">

              Staff Status

            </h2>

            <p className="text-xs text-slate-500 mt-1">

              Current staff availability

            </p>


            <div className="h-72">

              <ResponsiveContainer
                width="100%"
                height="100%"
              >

                <RPieChart>

                  <Pie
                    data={
                      staffStatusData
                    }
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={90}
                    innerRadius={55}
                  >

                    {staffStatusData.map(
                      (
                        _,
                        index
                      ) => (

                        <Cell
                          key={
                            index
                          }
                          fill={
                            statusColors[
                              index %
                                statusColors.length
                            ]
                          }
                        />

                      )
                    )}

                  </Pie>

                  <Tooltip />

                </RPieChart>

              </ResponsiveContainer>

            </div>


            <div className="space-y-2">

              {staffStatusData.map(
                (
                  item,
                  index
                ) => (

                  <div
                    key={
                      item.name
                    }
                    className="flex justify-between text-xs"
                  >

                    <div className="flex items-center gap-2">

                      <span
                        className="w-2.5 h-2.5 rounded-full"
                        style={{
                          backgroundColor:
                            statusColors[
                              index
                            ],
                        }}
                      />

                      <span className="text-slate-600 dark:text-slate-300">

                        {item.name}

                      </span>

                    </div>


                    <span className="font-bold text-slate-900 dark:text-white">

                      {item.value}

                    </span>

                  </div>

                )
              )}

            </div>

          </div>

        </div>

      )}


      {/* ==========================================================
          ATTENDANCE
      ========================================================== */}

      {(activeSection ===
        "overview" ||
        activeSection ===
          "attendance" ||
        activeSection ===
          "all") && (

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">

          <h2 className="font-extrabold text-slate-900 dark:text-white">

            Attendance & Overtime

          </h2>

          <p className="text-xs text-slate-500 mt-1">

            Current attendance and overtime from PostgreSQL

          </p>


          <div className="h-80 mt-5">

            <ResponsiveContainer
              width="100%"
              height="100%"
            >

              <LineChart
                data={
                  attendanceTrends
                }
              >

                <CartesianGrid
                  strokeDasharray="3 3"
                  opacity={0.15}
                />

                <XAxis
                  dataKey="day"
                />

                <YAxis />

                <Tooltip />

                <Legend />

                <Line
                  type="monotone"
                  dataKey="attendance"
                  name="Attendance %"
                  stroke="#3b82f6"
                  strokeWidth={3}
                />

                <Line
                  type="monotone"
                  dataKey="overtimeHours"
                  name="Overtime Hours"
                  stroke="#f59e0b"
                  strokeWidth={3}
                />

              </LineChart>

            </ResponsiveContainer>

          </div>

        </div>

      )}


      {/* ==========================================================
          AI ALERTS
      ========================================================== */}

      {(activeSection ===
        "overview" ||
        activeSection ===
          "insights" ||
        activeSection ===
          "all") && (

        <div className="space-y-4">

          <div>

            <h2 className="text-base font-extrabold text-slate-900 dark:text-white">

              AI Workforce Alerts

            </h2>

            <p className="text-xs text-slate-500 mt-1">

              Generated automatically by Staff Agent

            </p>

          </div>


          {allAlerts.length ===
          0 ? (

            <div className="rounded-2xl border border-emerald-200 dark:border-emerald-500/20 bg-emerald-50 dark:bg-emerald-500/10 p-5">

              <div className="flex items-center gap-3">

                <CheckCircle2 className="w-6 h-6 text-emerald-500" />

                <div>

                  <h3 className="font-bold text-emerald-700 dark:text-emerald-300">

                    No Critical Alerts

                  </h3>

                  <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-1">

                    Current Staff Agent analysis found no staff alerts.

                  </p>

                </div>

              </div>

            </div>

          ) : (

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">

              {allAlerts.map(
                (
                  alert,
                  index
                ) => (

                  <div
                    key={`${alert.staffId}-${index}`}
                    className={`rounded-2xl border p-5 ${
                      alert.type ===
                      "critical"
                        ? "border-rose-200 bg-rose-50 dark:border-rose-500/20 dark:bg-rose-500/10"
                        : "border-amber-200 bg-amber-50 dark:border-amber-500/20 dark:bg-amber-500/10"
                    }`}
                  >

                    <div className="flex items-start gap-3">

                      <AlertTriangle
                        className={`w-5 h-5 ${
                          alert.type ===
                          "critical"
                            ? "text-rose-500"
                            : "text-amber-500"
                        }`}
                      />

                      <div>

                        <h3 className="font-bold text-sm text-slate-900 dark:text-white">

                          {alert.title}

                        </h3>

                        <p className="text-xs text-slate-600 dark:text-slate-300 mt-2">

                          {alert.message}

                        </p>

                        <p className="text-[11px] text-slate-500 mt-2">

                          {alert.staffName}

                          {" · "}

                          {alert.department}

                        </p>

                      </div>

                    </div>

                  </div>

                )
              )}

            </div>

          )}

        </div>

      )}


      {/* ==========================================================
          AI RECOMMENDATIONS
      ========================================================== */}

      {(activeSection ===
        "overview" ||
        activeSection ===
          "insights" ||
        activeSection ===
          "all") && (

        <div className="space-y-4">

          <div className="flex items-center gap-2">

            <Sparkles className="w-5 h-5 text-indigo-500" />

            <h2 className="text-base font-extrabold text-slate-900 dark:text-white">

              AI Recommendations

            </h2>

          </div>


          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">

            {aiWorkforceInsights.map(
              (
                insight
              ) => {

                const Icon =
                  insight.icon;


                return (

                  <div
                    key={
                      insight.id
                    }
                    className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3"
                  >

                    <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400">

                      <Icon className="w-4 h-4" />

                      <span className="font-bold text-xs">

                        {insight.title}

                      </span>

                    </div>


                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">

                      {insight.detail}

                    </p>


                    <button
                      onClick={() =>
                        setActiveSection(
                          "directory"
                        )
                      }
                      className="w-full py-2 rounded-xl bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 text-xs font-bold"
                    >

                      {insight.action}

                    </button>

                  </div>

                );

              }
            )}

          </div>

        </div>

      )}


      {/* ==========================================================
          STAFF DIRECTORY
      ========================================================== */}

      {(activeSection ===
        "overview" ||
        activeSection ===
          "directory" ||
        activeSection ===
          "all") && (

        <div className="space-y-4">


          <div className="flex items-center justify-between">

            <div>

              <h2 className="text-base font-extrabold text-slate-900 dark:text-white">

                Staff Directory

              </h2>

              <p className="text-xs text-slate-500 mt-1">

                Showing real staff records from PostgreSQL

              </p>

            </div>


            <span className="text-xs text-slate-500">

              {filteredStaff.length}
              {" "}
              Staff

            </span>

          </div>


          {filteredStaff.length ===
          0 ? (

            <div className="py-10 text-center text-slate-400">

              No staff found.

            </div>

          ) : (

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">

              {filteredStaff.map(
                (
                  staff
                ) => (

                  <div
                    key={
                      staff.id
                    }
                    onClick={() =>
                      setSelectedStaff(
                        staff
                      )
                    }
                    className="rounded-2xl border border-slate-200/70 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 p-4 hover:border-blue-500/50 transition-all cursor-pointer space-y-3"
                  >

                    <div className="flex items-center gap-3">

                      <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white font-bold text-sm flex items-center justify-center">

                        {staff.avatar}

                      </div>


                      <div>

                        <h3 className="font-bold text-slate-900 dark:text-white text-sm">

                          {staff.name}

                        </h3>

                        <p className="text-xs text-slate-500">

                          {staff.role}

                        </p>

                      </div>

                    </div>


                    <span className="inline-block px-2 py-0.5 rounded-md bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 text-[10px] font-semibold">

                      {staff.badge}

                    </span>


                    <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2 text-xs">

                      <div className="flex justify-between">

                        <span className="text-slate-500">

                          Department

                        </span>

                        <span className="font-semibold text-slate-800 dark:text-slate-200">

                          {staff.outlet}

                        </span>

                      </div>


                      <div className="flex justify-between">

                        <span className="text-slate-500">

                          Status

                        </span>

                        <span className="font-semibold text-slate-800 dark:text-slate-200">

                          {staff.status}

                        </span>

                      </div>


                      <div className="flex justify-between">

                        <span className="text-slate-500">

                          Performance

                        </span>

                        <span className="font-semibold">

                          {staff.performance}%

                        </span>

                      </div>


                      <div className="flex justify-between">

                        <span className="text-slate-500">

                          Attendance

                        </span>

                        <span className="font-semibold">

                          {staff.attendance}%

                        </span>

                      </div>


                      <div className="flex justify-between">

                        <span className="text-slate-500">

                          Overtime

                        </span>

                        <span className="font-semibold">

                          {staff.overtimeHours}h

                        </span>

                      </div>

                    </div>

                  </div>

                )
              )}

            </div>

          )}

        </div>

      )}


      {/* ==========================================================
          APPLY LEAVE MODAL
      ========================================================== */}

      <AnimatePresence>

        {isApplyLeaveOpen && (

          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">

            <motion.div
              initial={{
                opacity: 0,
                scale: 0.95,
              }}
              animate={{
                opacity: 1,
                scale: 1,
              }}
              exit={{
                opacity: 0,
                scale: 0.95,
              }}
              className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-2xl space-y-5"
            >

              <div className="flex items-center justify-between">

                <div className="flex items-center gap-2">

                  <Zap className="w-5 h-5 text-blue-600" />

                  <h3 className="font-bold text-slate-900 dark:text-white">

                    Submit Leave Request

                  </h3>

                </div>


                <button
                  onClick={() =>
                    setIsApplyLeaveOpen(
                      false
                    )
                  }
                >

                  <X className="w-5 h-5 text-slate-400" />

                </button>

              </div>


              <form
                onSubmit={
                  handleCreateLeaveSubmit
                }
                className="space-y-4"
              >

                <select
                  value={
                    newLeave.applicant
                  }
                  onChange={
                    (
                      e
                    ) =>
                      setNewLeave({
                        ...newLeave,

                        applicant:
                          e.target
                            .value,
                      })
                  }
                  className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800"
                >

                  {staffList.map(
                    (
                      staff
                    ) => (

                      <option
                        key={
                          staff.id
                        }
                        value={
                          staff.name
                        }
                      >

                        {staff.name}

                      </option>

                    )
                  )}

                </select>


                <select
                  value={
                    newLeave.leaveType
                  }
                  onChange={
                    (
                      e
                    ) =>
                      setNewLeave({
                        ...newLeave,

                        leaveType:
                          e.target
                            .value,
                      })
                  }
                  className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800"
                >

                  <option>

                    Emergency Medical

                  </option>

                  <option>

                    Casual Leave

                  </option>

                  <option>

                    Sick Leave

                  </option>

                </select>


                <input
                  type="date"
                  value={
                    newLeave.startDate
                  }
                  onChange={
                    (
                      e
                    ) =>
                      setNewLeave({
                        ...newLeave,

                        startDate:
                          e.target
                            .value,
                      })
                  }
                  className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800"
                />


                <input
                  type="date"
                  value={
                    newLeave.endDate
                  }
                  onChange={
                    (
                      e
                    ) =>
                      setNewLeave({
                        ...newLeave,

                        endDate:
                          e.target
                            .value,
                      })
                  }
                  className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800"
                />


                <textarea
                  placeholder="Reason"
                  value={
                    newLeave.reason
                  }
                  onChange={
                    (
                      e
                    ) =>
                      setNewLeave({
                        ...newLeave,

                        reason:
                          e.target
                            .value,
                      })
                  }
                  className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800"
                />


                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold text-sm"
                >

                  Submit Request

                </button>

              </form>

            </motion.div>

          </div>

        )}

      </AnimatePresence>


      {/* ==========================================================
          STAFF DETAILS MODAL
      ========================================================== */}

      <AnimatePresence>

        {selectedStaff && (

          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">

            <motion.div
              initial={{
                opacity: 0,
                scale: 0.95,
              }}
              animate={{
                opacity: 1,
                scale: 1,
              }}
              exit={{
                opacity: 0,
                scale: 0.95,
              }}
              className="w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-2xl"
            >

              <div className="flex justify-between items-start">

                <div className="flex items-center gap-3">

                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white font-bold flex items-center justify-center">

                    {selectedStaff.avatar}

                  </div>


                  <div>

                    <h2 className="font-extrabold text-lg text-slate-900 dark:text-white">

                      {selectedStaff.name}

                    </h2>

                    <p className="text-sm text-slate-500">

                      {selectedStaff.role}

                    </p>

                  </div>

                </div>


                <button
                  onClick={() =>
                    setSelectedStaff(
                      null
                    )
                  }
                >

                  <X className="w-5 h-5 text-slate-400" />

                </button>

              </div>


              <div className="grid grid-cols-2 gap-4 mt-6">

                <div className="rounded-xl bg-slate-50 dark:bg-slate-800 p-4">

                  <p className="text-xs text-slate-500">

                    Department

                  </p>

                  <p className="font-bold mt-1">

                    {selectedStaff.outlet}

                  </p>

                </div>


                <div className="rounded-xl bg-slate-50 dark:bg-slate-800 p-4">

                  <p className="text-xs text-slate-500">

                    Status

                  </p>

                  <p className="font-bold mt-1">

                    {selectedStaff.status}

                  </p>

                </div>


                <div className="rounded-xl bg-slate-50 dark:bg-slate-800 p-4">

                  <p className="text-xs text-slate-500">

                    Performance

                  </p>

                  <p className="font-bold mt-1">

                    {selectedStaff.performance}%

                  </p>

                </div>


                <div className="rounded-xl bg-slate-50 dark:bg-slate-800 p-4">

                  <p className="text-xs text-slate-500">

                    Attendance

                  </p>

                  <p className="font-bold mt-1">

                    {selectedStaff.attendance}%

                  </p>

                </div>


                <div className="rounded-xl bg-slate-50 dark:bg-slate-800 p-4">

                  <p className="text-xs text-slate-500">

                    Overtime

                  </p>

                  <p className="font-bold mt-1">

                    {selectedStaff.overtimeHours} hours

                  </p>

                </div>


                <div className="rounded-xl bg-slate-50 dark:bg-slate-800 p-4">

                  <p className="text-xs text-slate-500">

                    AI Status

                  </p>

                  <p className="font-bold mt-1">

                    {selectedStaff.badge}

                  </p>

                </div>

              </div>

            </motion.div>

          </div>

        )}

      </AnimatePresence>

    </div>

  );

}