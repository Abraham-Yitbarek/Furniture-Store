import { useEffect, useMemo, useState } from "react";
import {
  Search,
  Users,
  ShoppingBag,
  Wallet,
  Eye,
  RefreshCw,
  X,
  Mail,
  Phone,
  MapPin,
  CalendarDays,
  AlertCircle,
  CheckCircle2,
  UserCheck,
  ArrowUpRight,
} from "lucide-react";

import {
  getAdminCustomers,
  getAdminCustomerById,
  getAdminCustomerOrders,
} from "../services/api";

// ============================================================
// HELPERS
// ============================================================

const formatCurrency = (value) =>
  `ETB ${Number(value || 0).toLocaleString("en-ET", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const formatDate = (date) => {
  if (!date) return "—";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "—";

  return parsedDate.toLocaleDateString("en-ET", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const getCustomerName = (customer) =>
  `${customer.first_name || ""} ${customer.last_name || ""}`.trim() ||
  "Unnamed Customer";

const getErrorMessage = (error) =>
  error.response?.data?.message ||
  error.response?.data?.error ||
  error.message ||
  "Something went wrong.";

const getInitials = (customer) => {
  const name = getCustomerName(customer);

  if (name === "Unnamed Customer") return "U";

  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
};

const getStatusClasses = (status) => {
  const normalized = String(status || "Pending").toLowerCase();

  if (normalized.includes("deliver") || normalized.includes("complete")) {
    return "bg-green-50 text-[#647A60] border-[#647A60]/20";
  }

  if (normalized.includes("cancel")) {
    return "bg-red-50 text-[#B94B43] border-[#B94B43]/20";
  }

  if (normalized.includes("process") || normalized.includes("ship")) {
    return "bg-blue-50 text-[#647F9B] border-[#647F9B]/20";
  }

  return "bg-amber-50 text-[#A17C50] border-[#D69E36]/20";
};

// ============================================================
// STAT CARD
// ============================================================

const StatCard = ({
  title,
  value,
  description,
  icon: Icon,
  iconBackground,
  iconColor,
  tag,
}) => (
  <div className="rounded-2xl border border-[#E9E2D8] bg-white p-5 shadow-sm transition hover:border-[#A17C50]/40 hover:shadow-md">
    <div className="flex items-center justify-between">
      <div
        className="flex h-11 w-11 items-center justify-center rounded-xl"
        style={{
          backgroundColor: iconBackground,
          color: iconColor,
        }}
      >
        <Icon size={21} />
      </div>

      <span
        className="rounded-full px-3 py-1 text-[10px] font-semibold"
        style={{
          backgroundColor: iconBackground,
          color: iconColor,
        }}
      >
        {tag}
      </span>
    </div>

    <p className="mt-5 text-xs font-semibold uppercase tracking-[0.12em] text-[#031008]/45">
      {title}
    </p>

    <p className="mt-1 break-words text-3xl font-bold tracking-tight text-[#031008]">
      {value}
    </p>

    <p className="mt-2 text-xs text-[#031008]/45">{description}</p>
  </div>
);

// ============================================================
// CUSTOMER DETAILS MODAL
// ============================================================

const CustomerDetailsModal = ({
  customer,
  orders,
  loadingOrders,
  onClose,
}) => {
  if (!customer) return null;

  const name = getCustomerName(customer);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#031008]/60 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-[#E9E2D8] bg-[#F8F5EF] shadow-2xl">
        {/* MODAL HEADER */}

        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#E9E2D8] bg-white px-6 py-5">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#A17C50]">
              Customer Management
            </p>

            <h2 className="mt-1 text-xl font-bold text-[#031008]">
              Customer Details
            </h2>

            <p className="mt-1 text-xs text-[#031008]/45">
              View customer information and order history.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2.5 text-[#031008]/45 transition hover:bg-[#F8F5EF] hover:text-[#8B5E3C]"
            aria-label="Close customer details"
          >
            <X size={20} />
          </button>
        </div>

        <div className="space-y-5 p-5 sm:p-6">
          {/* CUSTOMER PROFILE */}

          <section className="rounded-2xl border border-[#E9E2D8] bg-white p-5 shadow-sm">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#F3E9DF] text-lg font-bold text-[#8B5E3C]">
                {customer.profile_picture ? (
                  <img
                    src={customer.profile_picture}
                    alt={name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  getInitials(customer)
                )}
              </div>

              <div className="min-w-0">
                <h3 className="text-xl font-bold text-[#031008]">
                  {name}
                </h3>

                <p className="mt-1 text-sm text-[#031008]/50">
                  Customer since {formatDate(customer.created_at)}
                </p>
              </div>

              <span className="inline-flex items-center gap-2 self-start rounded-full border border-[#647A60]/20 bg-green-50 px-3 py-1.5 text-xs font-semibold text-[#647A60] sm:ml-auto">
                <UserCheck size={14} />
                Registered Customer
              </span>
            </div>

            <div className="mt-6 grid gap-5 border-t border-[#E9E2D8] pt-6 sm:grid-cols-2">
              <div className="flex min-w-0 items-start gap-3">
                <div className="rounded-xl bg-[#F3E9DF] p-2.5 text-[#8B5E3C]">
                  <Mail size={17} />
                </div>

                <div className="min-w-0">
                  <p className="text-xs text-[#031008]/45">Email Address</p>
                  <p className="mt-1 break-all text-sm font-semibold text-[#031008]">
                    {customer.email || "N/A"}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="rounded-xl bg-[#EAF0F5] p-2.5 text-[#647F9B]">
                  <Phone size={17} />
                </div>

                <div>
                  <p className="text-xs text-[#031008]/45">Phone Number</p>
                  <p className="mt-1 text-sm font-semibold text-[#031008]">
                    {customer.address_phone || "Not provided"}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="rounded-xl bg-[#EAF0E8] p-2.5 text-[#647A60]">
                  <MapPin size={17} />
                </div>

                <div>
                  <p className="text-xs text-[#031008]/45">Location</p>
                  <p className="mt-1 text-sm font-semibold text-[#031008]">
                    {[customer.address_city, customer.address_country]
                      .filter(Boolean)
                      .join(", ") || "Not provided"}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="rounded-xl bg-[#F4EEE5] p-2.5 text-[#A17C50]">
                  <CalendarDays size={17} />
                </div>

                <div>
                  <p className="text-xs text-[#031008]/45">
                    Registration Date
                  </p>
                  <p className="mt-1 text-sm font-semibold text-[#031008]">
                    {formatDate(customer.created_at)}
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* ORDER HISTORY */}

          <section>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#A17C50]">
                  Purchase Activity
                </p>

                <h3 className="mt-1 text-lg font-bold text-[#031008]">
                  Order History
                </h3>

                <p className="mt-1 text-xs text-[#031008]/45">
                  Orders placed by this customer.
                </p>
              </div>

              <span className="rounded-full bg-[#F3E9DF] px-3 py-1.5 text-xs font-semibold text-[#8B5E3C]">
                {orders.length} {orders.length === 1 ? "Order" : "Orders"}
              </span>
            </div>

            {loadingOrders ? (
              <div className="flex min-h-48 items-center justify-center rounded-2xl border border-[#E9E2D8] bg-white">
                <RefreshCw
                  size={24}
                  className="animate-spin text-[#8B5E3C]"
                />
              </div>
            ) : orders.length === 0 ? (
              <div className="rounded-2xl border border-[#E9E2D8] bg-white px-5 py-12 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-[#F8F5EF] text-[#A17C50]">
                  <ShoppingBag size={26} />
                </div>

                <p className="mt-4 font-semibold text-[#031008]">
                  No orders yet
                </p>

                <p className="mt-1 text-sm text-[#031008]/45">
                  This customer has not placed any orders.
                </p>
              </div>
            ) : (
              <div className="overflow-hidden rounded-2xl border border-[#E9E2D8] bg-white">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[650px] text-left">
                    <thead className="bg-[#F8F5EF]">
                      <tr>
                        {[
                          "Order ID",
                          "Date",
                          "Payment",
                          "Status",
                          "Total",
                        ].map((heading, index) => (
                          <th
                            key={heading}
                            className={`px-5 py-4 text-[10px] font-bold uppercase tracking-[0.13em] text-[#031008]/50 ${
                              index === 4 ? "text-right" : ""
                            }`}
                          >
                            {heading}
                          </th>
                        ))}
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-[#E9E2D8]/70">
                      {orders.map((order) => (
                        <tr
                          key={order.id}
                          className="transition hover:bg-[#F8F5EF]/60"
                        >
                          <td className="px-5 py-4 text-sm font-semibold text-[#8B5E3C]">
                            #FW-{String(order.id).padStart(4, "0")}
                          </td>

                          <td className="px-5 py-4 text-sm text-[#031008]/55">
                            {formatDate(order.created_at)}
                          </td>

                          <td className="px-5 py-4 text-sm text-[#031008]/55">
                            {order.payment_method || "N/A"}
                          </td>

                          <td className="px-5 py-4">
                            <span
                              className={`inline-flex rounded-full border px-3 py-1.5 text-xs font-semibold capitalize ${getStatusClasses(
                                order.status
                              )}`}
                            >
                              {order.status || "Pending"}
                            </span>
                          </td>

                          <td className="px-5 py-4 text-right text-sm font-bold text-[#031008]">
                            {formatCurrency(order.total_price)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};

// ============================================================
// CUSTOMERS PAGE
// ============================================================

const Customers = () => {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [customerOrders, setCustomerOrders] = useState([]);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [loadingOrders, setLoadingOrders] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // ============================================================
  // FETCH CUSTOMERS
  // ============================================================

  const fetchCustomers = async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const data = await getAdminCustomers();

      setCustomers(data.customers || []);

      if (isRefresh) {
        setSuccess("Customers refreshed successfully.");
      }
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  // ============================================================
  // STATISTICS
  // ============================================================

  const stats = useMemo(() => {
    const totalOrders = customers.reduce(
      (sum, customer) => sum + Number(customer.order_count || 0),
      0
    );

    const totalSpent = customers.reduce(
      (sum, customer) => sum + Number(customer.total_spent || 0),
      0
    );

    return {
      totalCustomers: customers.length,
      totalOrders,
      totalSpent,
    };
  }, [customers]);

  // ============================================================
  // SEARCH / FILTER
  // ============================================================

  const filteredCustomers = useMemo(() => {
    const query = search.toLowerCase().trim();

    if (!query) return customers;

    return customers.filter((customer) => {
      const name = getCustomerName(customer).toLowerCase();
      const email = (customer.email || "").toLowerCase();
      const phone = (customer.address_phone || "").toLowerCase();

      const location = [
        customer.address_city,
        customer.address_country,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return (
        name.includes(query) ||
        email.includes(query) ||
        phone.includes(query) ||
        location.includes(query)
      );
    });
  }, [customers, search]);

  // ============================================================
  // VIEW CUSTOMER
  // ============================================================

  const handleViewCustomer = async (id) => {
    try {
      setSelectedCustomer(null);
      setCustomerOrders([]);
      setLoadingDetails(true);
      setLoadingOrders(true);
      setError("");

      const [customerData, orderData] = await Promise.all([
        getAdminCustomerById(id),
        getAdminCustomerOrders(id),
      ]);

      setSelectedCustomer(customerData.customer);
      setCustomerOrders(orderData.orders || []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoadingDetails(false);
      setLoadingOrders(false);
    }
  };

  const closeModal = () => {
    setSelectedCustomer(null);
    setCustomerOrders([]);
  };

  // ============================================================
  // RENDER
  // ============================================================

  return (
    <div className="min-h-screen space-y-7 bg-[#F8F5EF] p-4 sm:p-6 lg:p-8">
      {/* PAGE HEADER */}

      <div className="flex flex-col gap-5 rounded-2xl border border-[#E9E2D8] bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-7">
        <div>
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[#A17C50]" />

            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#8B5E3C]">
              Customer Management
            </p>
          </div>

          <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#031008]">
            Customers
          </h1>

          <p className="mt-2 text-sm text-[#031008]/50">
            Manage customer accounts and monitor their purchase activity.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setSuccess("");
            fetchCustomers(true);
          }}
          disabled={loading || refreshing}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#8B5E3C] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#70482F] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={refreshing ? "animate-spin" : ""}
          />
          {refreshing ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {/* NOTIFICATIONS */}

      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-[#B94B43]/20 bg-red-50 p-4 text-sm text-[#B94B43]"
        >
          <AlertCircle size={18} className="mt-0.5 shrink-0" />

          <p>{error}</p>

          <button
            type="button"
            onClick={() => setError("")}
            className="ml-auto text-[#B94B43]/70 hover:text-[#B94B43]"
            aria-label="Dismiss error"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {success && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-xl border border-[#647A60]/20 bg-green-50 p-4 text-sm text-[#647A60]"
        >
          <CheckCircle2 size={18} className="mt-0.5 shrink-0" />

          <p>{success}</p>

          <button
            type="button"
            onClick={() => setSuccess("")}
            className="ml-auto text-[#647A60]/70 hover:text-[#647A60]"
            aria-label="Dismiss success message"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* CUSTOMER STATISTICS */}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          title="Total Customers"
          value={stats.totalCustomers.toLocaleString()}
          description="Registered customer accounts"
          icon={Users}
          iconBackground="#F3E9DF"
          iconColor="#8B5E3C"
          tag="Customers"
        />

        <StatCard
          title="Total Orders"
          value={stats.totalOrders.toLocaleString()}
          description="Orders placed by your customers"
          icon={ShoppingBag}
          iconBackground="#EAF0E8"
          iconColor="#647A60"
          tag="Orders"
        />

        <StatCard
          title="Total Customer Spending"
          value={formatCurrency(stats.totalSpent)}
          description="Combined value of customer orders"
          icon={Wallet}
          iconBackground="#EAF0F5"
          iconColor="#647F9B"
          tag="Revenue"
        />
      </section>

      {/* CUSTOMERS TABLE */}

      <section className="overflow-hidden rounded-2xl border border-[#E9E2D8] bg-white shadow-sm">
        {/* TABLE HEADER */}

        <div className="flex flex-col gap-4 border-b border-[#E9E2D8] p-5 md:flex-row md:items-center md:justify-between sm:p-6">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#A17C50]">
              Customer Management
            </p>

            <h2 className="mt-1 text-xl font-bold text-[#031008]">
              All Customers
            </h2>

            <p className="mt-1 text-xs text-[#031008]/45">
              {filteredCustomers.length}{" "}
              {filteredCustomers.length === 1 ? "customer" : "customers"}{" "}
              found
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative w-full sm:w-80">
              <Search
                size={18}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A17C50]"
              />

              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search customers..."
                className="w-full rounded-xl border border-[#E9E2D8] bg-[#F8F5EF]/60 py-3 pl-10 pr-10 text-sm text-[#031008] outline-none transition placeholder:text-[#031008]/35 hover:border-[#D8C9B6] focus:border-[#8B5E3C] focus:ring-4 focus:ring-[#8B5E3C]/10"
              />

              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#031008]/40 transition hover:text-[#8B5E3C]"
                  aria-label="Clear search"
                >
                  <X size={16} />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                setSuccess("");
                fetchCustomers(true);
              }}
              disabled={loading || refreshing}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#8B5E3C] px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#70482F] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={refreshing ? "animate-spin" : ""}
              />
              Refresh
            </button>
          </div>
        </div>

        {/* TABLE CONTENT */}

        {loading ? (
          <div className="flex min-h-64 flex-col items-center justify-center">
            <div className="h-10 w-10 animate-spin rounded-full border-[3px] border-[#D8C9B6] border-t-[#8B5E3C]" />

            <p className="mt-4 text-sm text-[#031008]/50">
              Loading customers...
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[950px] text-left">
              <thead className="bg-[#F8F5EF]">
                <tr>
                  {[
                    "Customer",
                    "Phone",
                    "Location",
                    "Registered",
                    "Orders",
                    "Total Spent",
                    "Actions",
                  ].map((heading) => (
                    <th
                      key={heading}
                      className={`px-6 py-4 text-[10px] font-bold uppercase tracking-[0.13em] text-[#031008]/50 ${
                        heading === "Actions" || heading === "Orders"
                          ? "text-center"
                          : heading === "Total Spent"
                            ? "text-right"
                            : ""
                      }`}
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="divide-y divide-[#E9E2D8]/70">
                {filteredCustomers.map((customer) => {
                  const name = getCustomerName(customer);

                  return (
                    <tr
                      key={customer.id}
                      className="transition hover:bg-[#F8F5EF]/60"
                    >
                      {/* CUSTOMER */}

                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#F3E9DF] text-sm font-bold text-[#8B5E3C]">
                            {customer.profile_picture ? (
                              <img
                                src={customer.profile_picture}
                                alt={name}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              getInitials(customer)
                            )}
                          </div>

                          <div className="min-w-0">
                            <p className="font-semibold text-[#031008]">
                              {name}
                            </p>

                            <p className="mt-1 max-w-xs truncate text-xs text-[#031008]/45">
                              {customer.email || "No email"}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* PHONE */}

                      <td className="px-6 py-4 text-sm text-[#031008]/55">
                        {customer.address_phone || "N/A"}
                      </td>

                      {/* LOCATION */}

                      <td className="px-6 py-4 text-sm text-[#031008]/55">
                        {[customer.address_city, customer.address_country]
                          .filter(Boolean)
                          .join(", ") || "N/A"}
                      </td>

                      {/* REGISTERED */}

                      <td className="whitespace-nowrap px-6 py-4 text-sm text-[#031008]/55">
                        {formatDate(customer.created_at)}
                      </td>

                      {/* ORDERS */}

                      <td className="px-6 py-4 text-center">
                        <span className="inline-flex min-w-10 items-center justify-center rounded-lg bg-[#EAF0E8] px-3 py-1.5 text-xs font-bold text-[#647A60]">
                          {Number(customer.order_count || 0)}
                        </span>
                      </td>

                      {/* TOTAL SPENT */}

                      <td className="whitespace-nowrap px-6 py-4 text-right text-sm font-bold text-[#031008]">
                        {formatCurrency(customer.total_spent)}
                      </td>

                      {/* ACTIONS */}

                      <td className="px-6 py-4">
                        <div className="flex justify-center">
                          <button
                            type="button"
                            onClick={() => handleViewCustomer(customer.id)}
                            className="inline-flex items-center gap-2 rounded-xl border border-transparent px-3 py-2.5 text-[#8B5E3C] transition hover:border-[#D8C9B6] hover:bg-[#F3E9DF]"
                            title="View customer"
                            aria-label={`View ${name}`}
                          >
                            <Eye size={17} />

                            <span className="text-xs font-semibold">
                              View
                            </span>

                            <ArrowUpRight size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}

                {filteredCustomers.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-6 py-16 text-center">
                      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F8F5EF] text-[#A17C50]">
                        <Users size={27} />
                      </div>

                      <p className="mt-4 font-semibold text-[#031008]">
                        No customers found
                      </p>

                      <p className="mt-1 text-sm text-[#031008]/45">
                        {search
                          ? "Try changing your search."
                          : "Registered customers will appear here."}
                      </p>

                      {search && (
                        <button
                          type="button"
                          onClick={() => setSearch("")}
                          className="mt-4 text-sm font-semibold text-[#8B5E3C] transition hover:text-[#70482D]"
                        >
                          Clear Search
                        </button>
                      )}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* TABLE FOOTER */}

        {!loading && (
          <div className="flex flex-col gap-2 border-t border-[#E9E2D8] bg-white px-6 py-4 text-xs text-[#031008]/45 sm:flex-row sm:items-center sm:justify-between">
            <span>
              Showing {filteredCustomers.length} of {customers.length}{" "}
              customers
            </span>

            <span>
              {stats.totalOrders.toLocaleString()} total customer orders
            </span>
          </div>
        )}
      </section>

      {/* CUSTOMER DETAILS LOADING */}

      {loadingDetails && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#031008]/60 p-4 backdrop-blur-sm">
          <div className="rounded-2xl border border-[#E9E2D8] bg-white px-8 py-7 text-center shadow-2xl">
            <div className="mx-auto h-9 w-9 animate-spin rounded-full border-[3px] border-[#D8C9B6] border-t-[#8B5E3C]" />

            <p className="mt-4 text-sm font-semibold text-[#031008]">
              Loading customer details...
            </p>
          </div>
        </div>
      )}

      {/* CUSTOMER DETAILS MODAL */}

      {!loadingDetails && selectedCustomer && (
        <CustomerDetailsModal
          customer={selectedCustomer}
          orders={customerOrders}
          loadingOrders={loadingOrders}
          onClose={closeModal}
        />
      )}
    </div>
  );
};

export default Customers;