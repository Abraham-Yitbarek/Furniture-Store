
import { useCallback, useEffect, useMemo, useState } from "react";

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

import {
  RefreshCw,
  Download,
  TrendingUp,
  ShoppingBag,
  Users,
  Package,
  AlertTriangle,
  Activity,
  ArrowUpRight,
  ArrowRight,
  CalendarDays,
  Boxes,
  CheckCircle2,
  Clock3,
  XCircle,
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import { getDashboard } from "../services/api";

// ============================================================
// DESIGN SYSTEM
// ============================================================

const COLORS = {
  black: "#031008",
  brown: "#8B5E3C",
  bronze: "#A17C50",
  ivory: "#F8F5EF",
  sage: "#647A60",
  blue: "#647F9B",
  amber: "#D69E36",
  red: "#B94B43",
  sand: "#D8C9B6",
};

const categoryColors = [
  COLORS.black,
  COLORS.bronze,
  COLORS.sage,
  "#C8B9A5",
  COLORS.blue,
  "#9A7655",
];

const statusStyles = {
  Pending: "bg-amber-50 text-amber-700 ring-amber-200",
  Processing: "bg-blue-50 text-blue-700 ring-blue-200",
  Shipped: "bg-violet-50 text-violet-700 ring-violet-200",
  Delivered: "bg-green-50 text-green-700 ring-green-200",
  Cancelled: "bg-red-50 text-red-700 ring-red-200",
};

const formatCurrency = (value) =>
  `ETB ${Number(value || 0).toLocaleString("en-ET", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const formatNumber = (value) =>
  Number(value || 0).toLocaleString();

const formatDate = (value) => {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-ET", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const formatDateTime = (value) => {
  if (!value) return "Recently";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Recently";

  return date.toLocaleString("en-ET", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
};

// ============================================================
// REUSABLE COMPONENTS
// ============================================================

const SectionHeading = ({ eyebrow, title, description, action }) => (
  <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
    <div>
      {eyebrow && (
        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#A17C50]">
          {eyebrow}
        </p>
      )}

      <h2 className="mt-1 text-lg font-bold tracking-tight text-[#031008] sm:text-xl">
        {title}
      </h2>

      {description && (
        <p className="mt-1 text-sm text-[#031008]/50">
          {description}
        </p>
      )}
    </div>

    {action}
  </div>
);

const StatCard = ({
  label,
  value,
  description,
  icon: Icon,
  iconColor,
  iconBackground,
}) => (
  <div className="group rounded-2xl border border-[#E9E2D8] bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-[#A17C50]/40 hover:shadow-lg sm:p-6">
    <div className="flex items-center justify-between">
      <div
        className="flex h-12 w-12 items-center justify-center rounded-xl"
        style={{ backgroundColor: iconBackground, color: iconColor }}
      >
        <Icon size={22} strokeWidth={1.8} />
      </div>

      <span className="flex items-center gap-1 rounded-full bg-[#647A60]/10 px-2.5 py-1 text-[10px] font-semibold text-[#647A60]">
        <span className="h-1.5 w-1.5 rounded-full bg-[#647A60]" />
        Updated
      </span>
    </div>

    <p className="mt-5 text-xs font-semibold uppercase tracking-[0.12em] text-[#031008]/45">
      {label}
    </p>

    <p className="mt-1 break-words text-2xl font-bold tracking-tight text-[#031008] sm:text-[27px]">
      {value}
    </p>

    <p className="mt-2 text-xs leading-5 text-[#031008]/45">
      {description}
    </p>
  </div>
);

const ChartTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;

  return (
    <div className="rounded-xl border border-[#E9E2D8] bg-white px-4 py-3 shadow-xl">
      <p className="mb-2 text-xs font-semibold text-[#031008]/50">
        {label}
      </p>

      {payload.map((item) => (
        <div
          key={item.dataKey}
          className="mt-1 flex items-center justify-between gap-5"
        >
          <span className="text-xs text-[#031008]/60">
            {item.dataKey === "revenue" ? "Revenue" : "Orders"}
          </span>

          <span className="text-sm font-bold text-[#031008]">
            {item.dataKey === "revenue"
              ? formatCurrency(item.value)
              : formatNumber(item.value)}
          </span>
        </div>
      ))}
    </div>
  );
};

const EmptyState = ({ message, icon: Icon = Package }) => (
  <div className="flex h-full min-h-[180px] flex-col items-center justify-center text-center">
    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F8F5EF] text-[#A17C50]">
      <Icon size={22} />
    </div>

    <p className="mt-3 text-sm font-medium text-[#031008]/60">
      {message}
    </p>
  </div>
);

const ProgressBar = ({ label, value, color }) => {
  const safeValue = Math.min(100, Math.max(0, Number(value || 0)));

  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-3">
        <span className="text-sm font-medium text-[#031008]/65">
          {label}
        </span>

        <span className="text-sm font-bold tabular-nums text-[#031008]">
          {safeValue}%
        </span>
      </div>

      <div className="h-2.5 overflow-hidden rounded-full bg-[#E9E2D8]">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{
            width: `${safeValue}%`,
            backgroundColor: color,
          }}
        />
      </div>
    </div>
  );
};

const StatusBadge = ({ status }) => (
  <span
    className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ring-inset ${
      statusStyles[status] || "bg-gray-50 text-gray-600 ring-gray-200"
    }`}
  >
    <span className="h-1.5 w-1.5 rounded-full bg-current" />
    {status || "Unknown"}
  </span>
);

// ============================================================
// DASHBOARD
// ============================================================

const AdminDashboard = () => {
  const navigate = useNavigate();

  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [dateFilter, setDateFilter] = useState("year");

  // ==========================================================
  // FETCH DASHBOARD
  // ==========================================================

  const loadDashboard = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const data = await getDashboard();

      setDashboard(data);
    } catch (err) {
      console.error("Dashboard error:", err);

      setError(
        err.response?.data?.message ||
          "Failed to load dashboard data."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  // ==========================================================
  // REVENUE FILTER
  // ==========================================================

  const filteredRevenue = useMemo(() => {
    const revenue = dashboard?.revenue || [];

    if (dateFilter === "year") return revenue;

    return revenue.slice(-Number(dateFilter));
  }, [dashboard, dateFilter]);

  const ordersData = useMemo(
    () =>
      filteredRevenue.map((item) => ({
        month: item.month,
        orders: Number(item.orders || 0),
      })),
    [filteredRevenue]
  );

  // ==========================================================
  // CATEGORY DATA
  // ==========================================================

  const categoryData = useMemo(() => {
    const raw = dashboard?.categorySales || [];

    const total = raw.reduce(
      (sum, item) => sum + Number(item.value || 0),
      0
    );

    return raw.map((item) => ({
      name: item.name,
      value: Number(item.value || 0),
      percentage:
        total > 0
          ? Math.round((Number(item.value || 0) / total) * 100)
          : 0,
    }));
  }, [dashboard]);

  // ==========================================================
  // INVENTORY AND ORDERS
  // ==========================================================

  const inventory = dashboard?.inventory || {
    total: 0,
    healthy: 0,
    lowStock: 0,
    outOfStock: 0,
    healthyPercentage: 0,
    lowStockPercentage: 0,
    outOfStockPercentage: 0,
  };

  const orderStatus = dashboard?.orderStatus || [];

  const totalOrders = orderStatus.reduce(
    (sum, item) => sum + Number(item.value || 0),
    0
  );

  const deliveredOrders = Number(
    orderStatus.find((item) => item.name === "Delivered")?.value || 0
  );

  const fulfillmentPercentage =
    totalOrders > 0
      ? Math.round((deliveredOrders / totalOrders) * 100)
      : 0;

  const recentOrders = dashboard?.recentOrders || [];
  const recentActivity = dashboard?.recentActivity || [];

  // ==========================================================
  // EXPORT CSV
  // ==========================================================

  const exportReport = () => {
    if (!dashboard) return;

    const rows = [
      ["FERNWOOD ADMIN DASHBOARD REPORT"],
      ["Generated", new Date().toLocaleString()],
      [],
      ["STORE STATISTICS"],
      ["Metric", "Value"],
      ["Total Revenue", dashboard.stats?.revenue || 0],
      ["Total Orders", dashboard.stats?.orders || 0],
      ["Customers", dashboard.stats?.customers || 0],
      ["Products", dashboard.stats?.products || 0],
      [],
      ["MONTHLY PERFORMANCE"],
      ["Month", "Revenue", "Orders"],
      ...(dashboard.revenue || []).map((item) => [
        item.month,
        item.revenue,
        item.orders,
      ]),
      [],
      ["CATEGORY SALES"],
      ["Category", "Sales"],
      ...(dashboard.categorySales || []).map((item) => [
        item.name,
        item.value,
      ]),
      [],
      ["RECENT ORDERS"],
      ["Order ID", "Customer", "Product", "Amount", "Status"],
      ...(dashboard.recentOrders || []).map((order) => [
        order.id,
        order.customer,
        order.product,
        order.amount,
        order.status,
      ]),
    ];

    const csv = rows
      .map((row) =>
        row
          .map((value) => {
            const safe = String(value ?? "").replace(/"/g, '""');
            return `"${safe}"`;
          })
          .join(",")
      )
      .join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `fernwood-dashboard-${new Date()
      .toISOString()
      .slice(0, 10)}.csv`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
  };

  // ==========================================================
  // LOADING STATE
  // ==========================================================

  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-[#F8F5EF]">
        <div className="text-center">
          <div className="mx-auto h-11 w-11 animate-spin rounded-full border-[3px] border-[#D8C9B6] border-t-[#8B5E3C]" />

          <p className="mt-4 text-sm font-medium text-[#031008]/55">
            Loading your dashboard...
          </p>
        </div>
      </div>
    );
  }

  if (error && !dashboard) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-[#F8F5EF] p-6">
        <div className="w-full max-w-md rounded-2xl border border-[#E9E2D8] bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-[#B94B43]">
            <AlertTriangle size={25} />
          </div>

          <h2 className="mt-4 text-xl font-bold text-[#031008]">
            Dashboard unavailable
          </h2>

          <p className="mt-2 text-sm leading-6 text-[#031008]/55">
            {error}
          </p>

          <button
            onClick={() => loadDashboard()}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#8B5E3C] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#70482D]"
          >
            <RefreshCw size={16} />
            Try Again
          </button>
        </div>
      </div>
    );
  }

  // ==========================================================
  // STATISTICS
  // ==========================================================

  const stats = [
    {
      label: "Total Revenue",
      value: formatCurrency(dashboard?.stats?.revenue),
      description: "Revenue excluding cancelled orders",
      icon: TrendingUp,
      iconColor: "#8B5E3C",
      iconBackground: "#F3E9DF",
    },
    {
      label: "Total Orders",
      value: formatNumber(dashboard?.stats?.orders),
      description: "All recorded store orders",
      icon: ShoppingBag,
      iconColor: "#647F9B",
      iconBackground: "#EAF0F5",
    },
    {
      label: "Customers",
      value: formatNumber(dashboard?.stats?.customers),
      description: "Registered customer accounts",
      icon: Users,
      iconColor: "#647A60",
      iconBackground: "#EAF0E8",
    },
    {
      label: "Products",
      value: formatNumber(dashboard?.stats?.products),
      description: "Products in your catalog",
      icon: Package,
      iconColor: "#A17C50",
      iconBackground: "#F4EEE5",
    },
  ];

  // ==========================================================
  // RENDER
  // ==========================================================

  return (
    <div className="min-h-screen bg-[#F8F5EF]">
      <div className="mx-auto max-w-[1600px] space-y-7 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">

        {/* HEADER */}

        <div className="flex flex-col gap-5 rounded-2xl border border-[#E9E2D8] bg-white p-5 shadow-sm sm:p-7 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[#A17C50]" />
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#8B5E3C]">
                Fernwood Administration
              </p>
            </div>

            <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#031008] sm:text-4xl">
              Dashboard
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-6 text-[#031008]/55">
              Welcome back. Here's what's happening with your store today.
            </p>

            <p className="mt-3 text-xs font-medium text-[#031008]/40">
              {new Date().toLocaleDateString("en-ET", {
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => loadDashboard(true)}
              disabled={refreshing}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#D8C9B6] bg-white px-4 py-3 text-sm font-semibold text-[#031008] transition hover:border-[#8B5E3C] hover:bg-[#F8F5EF] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={refreshing ? "animate-spin" : ""}
              />
              {refreshing ? "Refreshing..." : "Refresh"}
            </button>

            <button
              onClick={exportReport}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#8B5E3C] px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#70482D] hover:shadow-md"
            >
              <Download size={16} />
              Export Report
            </button>
          </div>
        </div>

        {error && (
          <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertTriangle size={18} />
            {error}
          </div>
        )}

        {/* STATISTICS */}

        <section>
          <SectionHeading
            eyebrow="Store performance"
            title="Business Overview"
            description="A quick look at your store's key numbers."
          />

          <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => (
              <StatCard key={stat.label} {...stat} />
            ))}
          </div>
        </section>

        {/* REVENUE AND CATEGORY */}

        <section className="grid gap-5 xl:grid-cols-3">

          {/* REVENUE */}

          <div className="rounded-2xl border border-[#E9E2D8] bg-white p-5 shadow-sm sm:p-6 xl:col-span-2">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#A17C50]">
                  Financial performance
                </p>

                <h2 className="mt-1 text-xl font-bold text-[#031008]">
                  Revenue Overview
                </h2>

                <p className="mt-1 text-xs text-[#031008]/45">
                  Monthly revenue from non-cancelled orders
                </p>
              </div>

              <select
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="w-full rounded-xl border border-[#E9E2D8] bg-[#F8F5EF] px-3 py-2.5 text-sm font-medium text-[#031008] outline-none transition focus:border-[#A17C50] sm:w-auto"
              >
                <option value="3">Last 3 available months</option>
                <option value="6">Last 6 available months</option>
                <option value="12">Last 12 available months</option>
                <option value="year">This year</option>
              </select>
            </div>

            <div className="mt-6 rounded-xl bg-[#F8F5EF] p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#031008]/45">
                Lifetime revenue
              </p>

              <p className="mt-1 break-words text-2xl font-bold tracking-tight text-[#031008] sm:text-3xl">
                {formatCurrency(dashboard?.stats?.revenue)}
              </p>

              <p className="mt-1 text-xs text-[#031008]/45">
                Excluding cancelled orders
              </p>
            </div>

            <div className="mt-6 h-[280px] w-full">
              {filteredRevenue.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={filteredRevenue}
                    margin={{ top: 10, right: 10, left: -15, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient
                        id="fernwoodRevenueGradient"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="0%"
                          stopColor="#A17C50"
                          stopOpacity={0.3}
                        />
                        <stop
                          offset="100%"
                          stopColor="#A17C50"
                          stopOpacity={0.02}
                        />
                      </linearGradient>
                    </defs>

                    <CartesianGrid
                      vertical={false}
                      stroke="#E9E2D8"
                      strokeDasharray="4 4"
                    />

                    <XAxis
                      dataKey="month"
                      axisLine={false}
                      tickLine={false}
                      tickMargin={12}
                      tick={{
                        fill: "#031008",
                        opacity: 0.55,
                        fontSize: 11,
                      }}
                    />

                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tickMargin={8}
                      tick={{
                        fill: "#031008",
                        opacity: 0.45,
                        fontSize: 10,
                      }}
                      tickFormatter={(value) =>
                        value >= 1000
                          ? `${(value / 1000).toFixed(0)}k`
                          : value
                      }
                    />

                    <Tooltip content={<ChartTooltip />} />

                    <Area
                      type="monotone"
                      dataKey="revenue"
                      stroke="#8B5E3C"
                      strokeWidth={3}
                      fill="url(#fernwoodRevenueGradient)"
                      activeDot={{
                        r: 6,
                        fill: "#8B5E3C",
                        stroke: "#FFFFFF",
                        strokeWidth: 3,
                      }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <EmptyState
                  message="No revenue data available for this period."
                  icon={TrendingUp}
                />
              )}
            </div>
          </div>

          {/* CATEGORY SALES */}

          <div className="rounded-2xl border border-[#E9E2D8] bg-white p-5 shadow-sm sm:p-6">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#A17C50]">
              Product performance
            </p>

            <h2 className="mt-1 text-xl font-bold text-[#031008]">
              Sales by Category
            </h2>

            <p className="mt-1 text-xs text-[#031008]/45">
              Distribution of category sales
            </p>

            <div className="relative mt-4 h-[230px]">
              {categoryData.length > 0 ? (
                <>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={categoryData}
                        cx="50%"
                        cy="50%"
                        innerRadius={65}
                        outerRadius={95}
                        paddingAngle={3}
                        dataKey="percentage"
                        stroke="none"
                      >
                        {categoryData.map((entry, index) => (
                          <Cell
                            key={entry.name}
                            fill={
                              categoryColors[
                                index % categoryColors.length
                              ]
                            }
                          />
                        ))}
                      </Pie>

                      <Tooltip
                        formatter={(value) => [
                          `${value}%`,
                          "Sales share",
                        ]}
                      />
                    </PieChart>
                  </ResponsiveContainer>

                  <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                    <div className="text-center">
                      <p className="text-3xl font-bold text-[#031008]">
                        {categoryData.length}
                      </p>

                      <p className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-[#031008]/40">
                        Categories
                      </p>
                    </div>
                  </div>
                </>
              ) : (
                <EmptyState
                  message="No category sales available."
                  icon={Boxes}
                />
              )}
            </div>

            <div className="mt-4 space-y-3 border-t border-[#E9E2D8] pt-4">
              {categoryData.map((category, index) => (
                <div
                  key={category.name}
                  className="flex items-center justify-between gap-3"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      className="h-3 w-3 shrink-0 rounded-full"
                      style={{
                        backgroundColor:
                          categoryColors[index % categoryColors.length],
                      }}
                    />

                    <span className="truncate text-sm font-medium text-[#031008]/65">
                      {category.name}
                    </span>
                  </div>

                  <span className="shrink-0 text-sm font-bold tabular-nums text-[#031008]">
                    {category.percentage}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ORDERS AND STORE HEALTH */}

        <section className="grid gap-5 xl:grid-cols-3">

          {/* ORDERS CHART */}

          <div className="rounded-2xl border border-[#E9E2D8] bg-white p-5 shadow-sm sm:p-6 xl:col-span-2">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#A17C50]">
                  Order performance
                </p>

                <h2 className="mt-1 text-xl font-bold text-[#031008]">
                  Orders Overview
                </h2>

                <p className="mt-1 text-xs text-[#031008]/45">
                  Monthly order activity
                </p>
              </div>

              <div className="rounded-xl bg-[#F8F5EF] px-4 py-3">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-[#031008]/45">
                  Total orders
                </p>

                <p className="mt-1 text-xl font-bold text-[#031008]">
                  {formatNumber(dashboard?.stats?.orders)}
                </p>
              </div>
            </div>

            <div className="mt-6 h-[270px]">
              {ordersData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={ordersData}
                    margin={{ top: 10, right: 10, left: -15, bottom: 0 }}
                  >
                    <CartesianGrid
                      vertical={false}
                      stroke="#E9E2D8"
                      strokeDasharray="4 4"
                    />

                    <XAxis
                      dataKey="month"
                      axisLine={false}
                      tickLine={false}
                      tickMargin={12}
                      tick={{
                        fill: "#031008",
                        opacity: 0.55,
                        fontSize: 11,
                      }}
                    />

                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{
                        fill: "#031008",
                        opacity: 0.45,
                        fontSize: 10,
                      }}
                    />

                    <Tooltip
                      cursor={{ fill: "#F8F5EF" }}
                      formatter={(value) => [
                        formatNumber(value),
                        "Orders",
                      ]}
                    />

                    <Bar
                      dataKey="orders"
                      fill="#8B5E3C"
                      radius={[7, 7, 0, 0]}
                      barSize={30}
                    />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <EmptyState
                  message="No order data available."
                  icon={ShoppingBag}
                />
              )}
            </div>
          </div>

          {/* STORE HEALTH */}

          <div className="rounded-2xl border border-[#E9E2D8] bg-white p-5 shadow-sm sm:p-6">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#A17C50]">
              Store performance
            </p>

            <h2 className="mt-1 text-xl font-bold text-[#031008]">
              Store Health
            </h2>

            <p className="mt-1 text-xs text-[#031008]/45">
              Inventory and fulfillment indicators
            </p>

            <div className="mt-7 space-y-6">
              <ProgressBar
                label="Inventory health"
                value={inventory.healthyPercentage}
                color="#647A60"
              />

              <ProgressBar
                label="Order fulfillment"
                value={fulfillmentPercentage}
                color="#A17C50"
              />

              <ProgressBar
                label="Stock availability"
                value={
                  inventory.total > 0
                    ? Math.round(
                        ((inventory.healthy + inventory.lowStock) /
                          inventory.total) *
                          100
                      )
                    : 0
                }
                color="#647F9B"
              />
            </div>

            <div className="mt-8 border-t border-[#E9E2D8] pt-5">
              <div className="flex items-center justify-between">
                <p className="text-sm font-bold text-[#031008]">
                  Inventory summary
                </p>

                <Boxes size={18} className="text-[#A17C50]" />
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2">
                <div className="rounded-xl bg-green-50 p-3">
                  <CheckCircle2 size={17} className="text-green-700" />

                  <p className="mt-2 text-lg font-bold text-green-800">
                    {inventory.healthy}
                  </p>

                  <p className="text-[10px] font-medium text-green-700">
                    Healthy
                  </p>
                </div>

                <div className="rounded-xl bg-amber-50 p-3">
                  <Clock3 size={17} className="text-amber-700" />

                  <p className="mt-2 text-lg font-bold text-amber-800">
                    {inventory.lowStock}
                  </p>

                  <p className="text-[10px] font-medium text-amber-700">
                    Low stock
                  </p>
                </div>

                <div className="rounded-xl bg-red-50 p-3">
                  <XCircle size={17} className="text-red-700" />

                  <p className="mt-2 text-lg font-bold text-red-800">
                    {inventory.outOfStock}
                  </p>

                  <p className="text-[10px] font-medium text-red-700">
                    Out of stock
                  </p>
                </div>
              </div>
            </div>

            <button
              onClick={() => navigate("/inventory")}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-[#D8C9B6] px-4 py-3 text-sm font-semibold text-[#8B5E3C] transition hover:border-[#8B5E3C] hover:bg-[#F8F5EF]"
            >
              Manage Inventory
              <ArrowRight size={16} />
            </button>
          </div>
        </section>

        {/* RECENT ORDERS */}

        <section className="overflow-hidden rounded-2xl border border-[#E9E2D8] bg-white shadow-sm">
          <div className="flex flex-col gap-3 border-b border-[#E9E2D8] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#A17C50]">
                Order management
              </p>

              <h2 className="mt-1 text-xl font-bold text-[#031008]">
                Recent Orders
              </h2>

              <p className="mt-1 text-xs text-[#031008]/45">
                The latest orders placed in your store
              </p>
            </div>

            <button
              onClick={() => navigate("/orders")}
              className="inline-flex items-center gap-2 self-start rounded-xl bg-[#F8F5EF] px-4 py-2.5 text-sm font-semibold text-[#8B5E3C] transition hover:bg-[#F0E5D8] sm:self-center"
            >
              View all orders
              <ArrowUpRight size={16} />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px]">
              <thead>
                <tr className="bg-[#F8F5EF]">
                  {[
                    "Order",
                    "Customer",
                    "Product",
                    "Amount",
                    "Status",
                    "Date",
                  ].map((heading) => (
                    <th
                      key={heading}
                      className="px-6 py-4 text-left text-[10px] font-bold uppercase tracking-[0.13em] text-[#031008]/50"
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {recentOrders.length > 0 ? (
                  recentOrders.map((order) => (
                    <tr
                      key={order.id}
                      className="border-t border-[#E9E2D8]/70 transition hover:bg-[#F8F5EF]/70"
                    >
                      <td className="px-6 py-4">
                        <span className="text-sm font-bold text-[#8B5E3C]">
                          #FW-{String(order.id).padStart(4, "0")}
                        </span>
                      </td>

                      <td className="px-6 py-4">
                        <span className="text-sm font-semibold text-[#031008]">
                          {order.customer}
                        </span>
                      </td>

                      <td className="max-w-[220px] truncate px-6 py-4 text-sm text-[#031008]/60">
                        {order.product || "Multiple products"}
                      </td>

                      <td className="whitespace-nowrap px-6 py-4 text-sm font-bold text-[#031008]">
                        {formatCurrency(order.amount)}
                      </td>

                      <td className="px-6 py-4">
                        <StatusBadge status={order.status} />
                      </td>

                      <td className="whitespace-nowrap px-6 py-4 text-xs text-[#031008]/50">
                        {formatDate(order.createdAt)}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-6 py-12 text-center text-sm text-[#031008]/45"
                    >
                      No recent orders found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* RECENT ACTIVITY */}

        <section className="rounded-2xl border border-[#E9E2D8] bg-white p-5 shadow-sm sm:p-6">
          <SectionHeading
            eyebrow="What's happening"
            title="Recent Store Activity"
            description="Latest updates across your store."
            action={<Activity size={21} className="text-[#A17C50]" />}
          />

          <div className="mt-6">
            {recentActivity.length > 0 ? (
              <div className="relative space-y-5">
                {recentActivity.map((activity, index) => {
                  const Icon =
                    activity.type === "order"
                      ? ShoppingBag
                      : activity.type === "customer"
                        ? Users
                        : activity.type === "inventory"
                          ? Package
                          : activity.type === "product"
                            ? Boxes
                            : CalendarDays;

                  return (
                    <div
                      key={`${activity.type}-${activity.createdAt}-${index}`}
                      className="relative flex gap-4"
                    >
                      {index !== recentActivity.length - 1 && (
                        <div className="absolute bottom-[-22px] left-5 top-11 w-px bg-[#E9E2D8]" />
                      )}

                      <div className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E9E2D8] bg-[#F8F5EF] text-[#8B5E3C]">
                        <Icon size={18} />
                      </div>

                      <div className="min-w-0 flex-1 border-b border-[#E9E2D8]/70 pb-5 last:border-0 last:pb-0">
                        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                          <p className="text-sm font-bold text-[#031008]">
                            {activity.title}
                          </p>

                          <span className="text-[11px] text-[#031008]/40">
                            {formatDateTime(activity.createdAt)}
                          </span>
                        </div>

                        <p className="mt-1 text-sm leading-6 text-[#031008]/55">
                          {activity.description}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <EmptyState
                message="No recent activity available."
                icon={Activity}
              />
            )}
          </div>
        </section>

        {/* FOOTER */}

        <div className="flex flex-col gap-2 border-t border-[#D8C9B6] pt-5 text-center sm:flex-row sm:items-center sm:justify-between sm:text-left">
          <p className="text-xs font-semibold tracking-wide text-[#8B5E3C]">
            FERNWOOD
          </p>

          <p className="text-xs text-[#031008]/40">
            Furniture that makes a home feel like yours.
          </p>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;