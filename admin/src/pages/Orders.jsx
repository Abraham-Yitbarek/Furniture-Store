import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  Eye,
  RefreshCw,
  ShoppingBag,
  Clock3,
  CheckCircle2,
  XCircle,
  X,
  Package,
  MapPin,
  User,
  CreditCard,
  CalendarDays,
  AlertCircle,
  Truck,
  Save,
  Plus,
  ClipboardList,
} from "lucide-react";
import api from "../services/api";

// ============================================================
// HELPERS
// ============================================================

const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(Number(amount) || 0);

const formatDate = (date) => {
  if (!date) return "—";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "—";

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(parsedDate);
};

const formatDateTime = (date) => {
  if (!date) return "—";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "—";

  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(parsedDate);
};

const formatDateInput = (date) => {
  if (!date) return "";

  if (/^\d{4}-\d{2}-\d{2}$/.test(String(date))) {
    return String(date);
  }

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "";

  return parsedDate.toISOString().split("T")[0];
};

const getPaymentStatus = (order) =>
  order.is_paid ? "Paid" : "Pending";

const getOrderStatus = (status) => {
  if (!status) return "Pending";

  return status.charAt(0).toUpperCase() + status.slice(1).toLowerCase();
};

const getShipmentStatus = (status) => {
  if (!status) return "Pending";

  const normalized = String(status)
    .toLowerCase()
    .replace(/_/g, " ");

  return normalized.replace(/\b\w/g, (character) =>
    character.toUpperCase()
  );
};

const getCustomerName = (order) => {
  if (order.customer_name) return order.customer_name;
  if (order.shipping_full_name) return order.shipping_full_name;

  if (order.customer_first_name || order.customer_last_name) {
    return [order.customer_first_name, order.customer_last_name]
      .filter(Boolean)
      .join(" ");
  }

  if (order.first_name || order.last_name) {
    return [order.first_name, order.last_name]
      .filter(Boolean)
      .join(" ");
  }

  return `Customer #${order.user_id || "—"}`;
};

const getCustomerEmail = (order) =>
  order.customer_email || order.email || "—";

const getStatusClasses = (status) => {
  switch (status) {
    case "Paid":
    case "Delivered":
      return "border-[#C9DCCB] bg-[#EDF5ED] text-[#547A57]";

    case "Processing":
    case "Shipped":
    case "In Transit":
      return "border-[#CCD8E5] bg-[#EEF3F8] text-[#647F9B]";

    case "Pending":
      return "border-[#EBD9AD] bg-[#FBF4E4] text-[#A77924]";

    case "Failed":
    case "Cancelled":
      return "border-[#E8C9C5] bg-[#FBEEEC] text-[#B94B43]";

    case "Returned":
      return "border-[#DCCDE8] bg-[#F4EFF8] text-[#80639B]";

    default:
      return "border-[#E9E2D8] bg-[#F8F5EF] text-[#756B60]";
  }
};

const getOrderStatusIcon = (status) => {
  switch (status) {
    case "Delivered":
      return <CheckCircle2 size={14} />;

    case "Cancelled":
      return <XCircle size={14} />;

    case "Processing":
    case "Shipped":
      return <RefreshCw size={14} />;

    case "Pending":
      return <Clock3 size={14} />;

    default:
      return null;
  }
};

const normalizeOrder = (order) => {
  const orderItems = Array.isArray(order.items) ? order.items : [];

  return {
    ...order,
    customer: getCustomerName(order),
    email: getCustomerEmail(order),
    date: formatDate(order.created_at),
    orderItems,

    itemCount:
      order.item_count !== undefined
        ? Number(order.item_count) || 0
        : orderItems.reduce(
            (total, item) => total + Number(item.qty || 0),
            0
          ),

    total: Number(order.total_price) || 0,
    subtotal: Number(order.items_price) || 0,
    shippingPrice: Number(order.shipping_price) || 0,
    taxPrice: Number(order.tax_price) || 0,

    paymentStatus: getPaymentStatus(order),
    orderStatus: getOrderStatus(order.status),
    paymentMethod: order.payment_method || "Cash on Delivery",

    shippingAddress: {
      fullName: order.shipping_full_name || getCustomerName(order),
      phone: order.shipping_phone || "—",
      line1: order.shipping_line1 || "—",
      line2: order.shipping_line2 || "",
      city: order.shipping_city || "—",
      region: order.shipping_region || "",
      postalCode: order.shipping_postal_code || "",
      country: order.shipping_country || "—",
    },
  };
};

const createShipmentForm = (order, shipment = null) => {
  const address = order?.shippingAddress || {};

  return {
    carrier: shipment?.carrier || "",
    trackingNumber: shipment?.tracking_number || "",
    status: shipment?.status || "pending",
    shippingMethod: shipment?.shipping_method || "",
    estimatedDeliveryDate: formatDateInput(
      shipment?.estimated_delivery_date
    ),

    recipientName:
      shipment?.recipient_name || address.fullName || "",

    recipientPhone:
      shipment?.recipient_phone ||
      (address.phone !== "—" ? address.phone : ""),

    shippingAddressLine1:
      shipment?.shipping_address_line1 ||
      (address.line1 !== "—" ? address.line1 : ""),

    shippingAddressLine2:
      shipment?.shipping_address_line2 || address.line2 || "",

    shippingCity:
      shipment?.shipping_city ||
      (address.city !== "—" ? address.city : ""),

    shippingRegion:
      shipment?.shipping_region || address.region || "",

    shippingPostalCode:
      shipment?.shipping_postal_code || address.postalCode || "",

    shippingCountry:
      shipment?.shipping_country ||
      (address.country !== "—" ? address.country : ""),

    notes: shipment?.notes || "",
  };
};

// ============================================================
// REUSABLE FORM FIELD
// ============================================================

const FormField = ({
  label,
  name,
  value,
  onChange,
  placeholder = "",
  type = "text",
  required = false,
}) => (
  <div>
    <label
      htmlFor={name}
      className="mb-2 block text-xs font-medium text-[#756B60]"
    >
      {label}
      {required && <span className="ml-1 text-[#B94B43]">*</span>}
    </label>

    <input
      id={name}
      name={name}
      type={type}
      value={value ?? ""}
      onChange={onChange}
      placeholder={placeholder}
      required={required}
      className="w-full rounded-xl border border-[#D8C9B6] bg-white px-3 py-2.5 text-sm text-[#031008] outline-none transition placeholder:text-[#A69B8E] focus:border-[#A17C50] focus:ring-2 focus:ring-[#A17C50]/10"
    />
  </div>
);

// ============================================================
// COMPONENT
// ============================================================

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [selectedOrder, setSelectedOrder] = useState(null);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState("");

  const [statusSaving, setStatusSaving] = useState(false);
  const [statusError, setStatusError] = useState("");

  const [shipment, setShipment] = useState(null);
  const [shipmentForm, setShipmentForm] = useState(
    createShipmentForm(null)
  );
  const [shipmentLoading, setShipmentLoading] = useState(false);
  const [shipmentSaving, setShipmentSaving] = useState(false);
  const [shipmentError, setShipmentError] = useState("");
  const [shipmentSuccess, setShipmentSuccess] = useState("");

  const [error, setError] = useState("");

  // ============================================================
  // FETCH ORDERS
  // ============================================================

  const fetchOrders = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const response = await api.get("/orders/admin");

      const data = Array.isArray(response.data)
        ? response.data
        : response.data?.orders || [];

      setOrders(data.map(normalizeOrder));
    } catch (err) {
      console.error("Failed to fetch orders:", err);

      setError(
        err.response?.data?.message ||
          "Failed to load orders. Please try again."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  // ============================================================
  // FETCH SHIPMENT
  // ============================================================

  const fetchShipment = async (orderId, order) => {
    try {
      setShipmentLoading(true);
      setShipmentError("");
      setShipmentSuccess("");

      const response = await api.get(
        `/orders/${orderId}/shipment`
      );

      const data = Array.isArray(response.data)
        ? response.data[0] || null
        : response.data?.shipment || response.data;

      setShipment(data);
      setShipmentForm(createShipmentForm(order, data));
    } catch (err) {
      if (err.response?.status === 404) {
        setShipment(null);
        setShipmentForm(createShipmentForm(order));
        setShipmentError("");
      } else {
        console.error("Failed to fetch shipment:", err);

        setShipment(null);
        setShipmentForm(createShipmentForm(order));

        setShipmentError(
          err.response?.data?.message ||
            "Unable to load shipment information."
        );
      }
    } finally {
      setShipmentLoading(false);
    }
  };

  // ============================================================
  // FETCH ORDER DETAILS
  // ============================================================

  const handleViewOrder = async (orderId) => {
    try {
      setSelectedOrder(null);
      setDetailError("");
      setStatusError("");

      setShipment(null);
      setShipmentError("");
      setShipmentSuccess("");
      setShipmentLoading(false);

      setDetailLoading(true);

      const response = await api.get(`/orders/${orderId}`);

      const data = response.data?.order || response.data;
      const normalizedOrder = normalizeOrder(data);

      setSelectedOrder(normalizedOrder);

      await fetchShipment(orderId, normalizedOrder);
    } catch (err) {
      console.error("Failed to fetch order details:", err);

      setDetailError(
        err.response?.data?.message ||
          "Failed to load order details. Please try again."
      );
    } finally {
      setDetailLoading(false);
    }
  };

  // ============================================================
  // CLOSE ORDER DETAILS
  // ============================================================

  const closeOrderDetails = () => {
    if (statusSaving || shipmentSaving || shipmentLoading) return;

    setSelectedOrder(null);
    setDetailError("");
    setStatusError("");

    setShipment(null);
    setShipmentError("");
    setShipmentSuccess("");
  };

  // ============================================================
  // UPDATE ORDER STATUS
  // ============================================================

  const handleStatusUpdate = async (event) => {
    const newStatus = event.target.value;

    if (!selectedOrder || !newStatus) return;

    if (newStatus === selectedOrder.orderStatus) return;

    try {
      setStatusSaving(true);
      setStatusError("");

      const response = await api.put(
        `/orders/${selectedOrder.id}/status`,
        {
          status: newStatus,
        }
      );

      const updatedOrder = response.data?.order || response.data;

      const normalizedOrder = normalizeOrder({
        ...selectedOrder,
        ...updatedOrder,
        items: selectedOrder.orderItems,
      });

      setSelectedOrder(normalizedOrder);

      setOrders((previousOrders) =>
        previousOrders.map((order) =>
          order.id === normalizedOrder.id
            ? { ...order, ...normalizedOrder }
            : order
        )
      );
    } catch (err) {
      console.error("Failed to update order status:", err);

      setStatusError(
        err.response?.data?.message ||
          "Failed to update order status. Please try again."
      );
    } finally {
      setStatusSaving(false);
    }
  };

  // ============================================================
  // SHIPMENT FORM CHANGE
  // ============================================================

  const handleShipmentFormChange = (event) => {
    const { name, value } = event.target;

    setShipmentForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setShipmentError("");
    setShipmentSuccess("");
  };

  // ============================================================
  // CREATE / UPDATE SHIPMENT
  // ============================================================

  const handleShipmentSubmit = async (event) => {
    event.preventDefault();

    if (!selectedOrder) return;

    try {
      setShipmentSaving(true);
      setShipmentError("");
      setShipmentSuccess("");

      const payload = {
        ...shipmentForm,
        estimatedDeliveryDate:
          shipmentForm.estimatedDeliveryDate || null,
      };

      let response;

      if (shipment) {
        response = await api.put(
          `/orders/${selectedOrder.id}/shipment`,
          payload
        );
      } else {
        response = await api.post(
          `/orders/${selectedOrder.id}/shipment`,
          payload
        );
      }

      const savedShipment =
        response.data?.shipment || response.data;

      setShipment(savedShipment);

      setShipmentForm(
        createShipmentForm(selectedOrder, savedShipment)
      );

      setShipmentSuccess(
        shipment
          ? "Shipment information updated successfully."
          : "Shipment created successfully."
      );

      await fetchOrders(true);
    } catch (err) {
      console.error("Failed to save shipment:", err);

      setShipmentError(
        err.response?.data?.message ||
          "Failed to save shipment information. Please try again."
      );
    } finally {
      setShipmentSaving(false);
    }
  };

  // ============================================================
  // FILTER ORDERS
  // ============================================================

  const filteredOrders = useMemo(() => {
    const searchValue = search.trim().toLowerCase();

    return orders.filter((order) => {
      const matchesSearch =
        !searchValue ||
        String(order.id).toLowerCase().includes(searchValue) ||
        order.customer.toLowerCase().includes(searchValue) ||
        order.email.toLowerCase().includes(searchValue);

      const matchesStatus =
        statusFilter === "All" ||
        order.orderStatus === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [orders, search, statusFilter]);

  // ============================================================
  // STATISTICS
  // ============================================================

  const stats = useMemo(() => {
    const total = orders.length;

    const pending = orders.filter(
      (order) => order.orderStatus === "Pending"
    ).length;

    const processing = orders.filter(
      (order) => order.orderStatus === "Processing"
    ).length;

    const delivered = orders.filter(
      (order) => order.orderStatus === "Delivered"
    ).length;

    const revenue = orders
      .filter((order) => order.paymentStatus === "Paid")
      .reduce(
        (sum, order) => sum + (Number(order.total) || 0),
        0
      );

    return {
      total,
      pending,
      processing,
      delivered,
      revenue,
    };
  }, [orders]);

  // ============================================================
  // RENDER
  // ============================================================

  return (
    <div className="min-h-screen space-y-7 bg-[#F8F5EF] p-4 sm:p-6 lg:p-8">
      {/* PAGE HEADER */}
      <div className="flex flex-col justify-between gap-5 rounded-2xl border border-[#E9E2D8] bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:p-7">
        <div>
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[#A17C50]" />

            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8B5E3C]">
              Order Management
            </p>
          </div>

          <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#031008]">
            Orders
          </h1>

          <p className="mt-2 text-sm text-[#81776B]">
            Manage customer orders, payments, and fulfillment.
          </p>
        </div>

        <button
          type="button"
          onClick={() => fetchOrders(true)}
          disabled={refreshing}
          className="flex items-center justify-center gap-2 rounded-xl bg-[#8B5E3C] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#70482D] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw
            size={17}
            className={refreshing ? "animate-spin" : ""}
          />
          {refreshing ? "Refreshing..." : "Refresh Orders"}
        </button>
      </div>

      {/* ERROR */}
      {error && (
        <div className="flex items-center justify-between gap-4 rounded-xl border border-[#E8C9C5] bg-[#FBEEEC] px-4 py-3 text-sm text-[#B94B43]">
          <div className="flex items-center gap-2">
            <AlertCircle size={17} />
            <p>{error}</p>
          </div>

          <button
            type="button"
            onClick={() => fetchOrders()}
            className="shrink-0 font-semibold underline underline-offset-2"
          >
            Try again
          </button>
        </div>
      )}

      {/* STATISTICS */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {[
          {
            label: "Total Orders",
            value: stats.total,
            icon: <ShoppingBag size={21} />,
            iconClass: "bg-[#F3EAE2] text-[#8B5E3C]",
            badge: "Orders",
            badgeClass: "bg-[#F3EAE2] text-[#8B5E3C]",
            description: "All customer orders",
          },
          {
            label: "Pending",
            value: stats.pending,
            icon: <Clock3 size={21} />,
            iconClass: "bg-[#FBF4E4] text-[#A77924]",
            badge: "Pending",
            badgeClass: "bg-[#FBF4E4] text-[#A77924]",
            description: "Awaiting processing",
          },
          {
            label: "Processing",
            value: stats.processing,
            icon: <RefreshCw size={21} />,
            iconClass: "bg-[#EEF3F8] text-[#647F9B]",
            badge: "Processing",
            badgeClass: "bg-[#EEF3F8] text-[#647F9B]",
            description: "Currently being prepared",
          },
          {
            label: "Delivered",
            value: stats.delivered,
            icon: <CheckCircle2 size={21} />,
            iconClass: "bg-[#EDF5ED] text-[#647A60]",
            badge: "Delivered",
            badgeClass: "bg-[#EDF5ED] text-[#647A60]",
            description: "Successfully delivered",
          },
          {
            label: "Paid Revenue",
            value: formatCurrency(stats.revenue),
            icon: <CreditCard size={21} />,
            iconClass: "bg-[#F3EAE2] text-[#8B5E3C]",
            badge: "Revenue",
            badgeClass: "bg-[#F3EAE2] text-[#8B5E3C]",
            description: "Revenue from paid orders",
          },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-[#E9E2D8] bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md"
          >
            <div className="flex items-start justify-between gap-3">
              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${stat.iconClass}`}
              >
                {stat.icon}
              </div>

              <span
                className={`rounded-full px-3 py-1 text-[10px] font-semibold ${stat.badgeClass}`}
              >
                {stat.badge}
              </span>
            </div>

            <p className="mt-6 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#81776B]">
              {stat.label}
            </p>

            <p className="mt-2 break-words text-3xl font-bold tracking-tight text-[#031008]">
              {loading ? "—" : stat.value}
            </p>

            <p className="mt-2 text-xs text-[#A69B8E]">
              {stat.description}
            </p>
          </div>
        ))}
      </div>

      {/* ORDERS TABLE */}
      <div className="overflow-hidden rounded-2xl border border-[#E9E2D8] bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b border-[#E9E2D8] p-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex items-center gap-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#8B5E3C]">
                  Order Management
                </p>

                <h2 className="mt-1 text-xl font-bold tracking-tight text-[#031008]">
                  All Orders
                </h2>
              </div>

              <span className="mt-4 rounded-full bg-[#F3EAE2] px-3 py-1 text-[10px] font-semibold text-[#8B5E3C]">
                {orders.length}
              </span>
            </div>

            <p className="mt-1 text-xs text-[#81776B]">
              View and manage customer purchases.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative w-full sm:w-72">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A69B8E]"
              />

              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search orders or customers..."
                className="w-full rounded-xl border border-[#E9E2D8] bg-[#F8F5EF] py-2.5 pl-10 pr-4 text-sm text-[#031008] outline-none transition placeholder:text-[#A69B8E] focus:border-[#A17C50] focus:ring-2 focus:ring-[#A17C50]/10"
              />
            </div>

            <div className="flex items-center gap-2">
              <label className="text-xs font-semibold text-[#756B60]">
                Status
              </label>

              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                className="rounded-xl border border-[#D8C9B6] bg-white px-3 py-2.5 text-sm text-[#031008] outline-none transition focus:border-[#A17C50] focus:ring-2 focus:ring-[#A17C50]/10"
              >
                <option value="All">All Orders</option>
                <option value="Pending">Pending</option>
                <option value="Processing">Processing</option>
                <option value="Shipped">Shipped</option>
                <option value="Delivered">Delivered</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px]">
            <thead>
              <tr className="border-b border-[#E9E2D8] bg-[#F8F5EF]">
                {[
                  "Order",
                  "Customer",
                  "Date",
                  "Items",
                  "Total",
                  "Payment",
                  "Status",
                  "Actions",
                ].map((heading) => (
                  <th
                    key={heading}
                    className={`px-5 py-4 text-left text-[11px] font-semibold uppercase tracking-[0.12em] text-[#81776B] ${
                      heading === "Actions" ? "text-right" : ""
                    }`}
                  >
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="8" className="px-5 py-16 text-center">
                    <RefreshCw
                      size={24}
                      className="mx-auto animate-spin text-[#A17C50]"
                    />

                    <p className="mt-3 text-sm text-[#81776B]">
                      Loading orders...
                    </p>
                  </td>
                </tr>
              ) : filteredOrders.length > 0 ? (
                filteredOrders.map((order) => (
                  <tr
                    key={order.id}
                    className="border-b border-[#F0EAE2] transition last:border-0 hover:bg-[#FBF9F5]"
                  >
                    <td className="px-5 py-4">
                      <p className="text-sm font-semibold text-[#8B5E3C]">
                        #{order.id}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <p className="text-sm font-semibold text-[#031008]">
                        {order.customer}
                      </p>

                      <p className="mt-1 text-xs text-[#91877B]">
                        {order.email}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-sm text-[#756B60]">
                      {order.date}
                    </td>

                    <td className="px-5 py-4 text-sm text-[#756B60]">
                      {order.itemCount}
                    </td>

                    <td className="px-5 py-4">
                      <p className="text-sm font-semibold text-[#031008]">
                        {formatCurrency(order.total)}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full border px-3 py-1 text-xs font-medium ${getStatusClasses(
                          order.paymentStatus
                        )}`}
                      >
                        {order.paymentStatus}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${getStatusClasses(
                          order.orderStatus
                        )}`}
                      >
                        {getOrderStatusIcon(order.orderStatus)}
                        {order.orderStatus}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => handleViewOrder(order.id)}
                        className="inline-flex items-center gap-2 rounded-lg border border-[#D8C9B6] px-3 py-2 text-xs font-semibold text-[#8B5E3C] transition hover:border-[#8B5E3C] hover:bg-[#F8F5EF]"
                      >
                        <Eye size={15} />
                        View
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="8" className="px-5 py-16 text-center">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F8F5EF] text-[#A17C50]">
                      <ShoppingBag size={25} />
                    </div>

                    <h3 className="mt-4 text-base font-bold text-[#031008]">
                      No orders found
                    </h3>

                    <p className="mt-1 text-sm text-[#81776B]">
                      Try changing your search or status filter.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col gap-2 border-t border-[#E9E2D8] px-5 py-4 text-sm text-[#81776B] sm:flex-row sm:items-center sm:justify-between">
          <p>
            Showing{" "}
            <span className="font-semibold text-[#031008]">
              {filteredOrders.length}
            </span>{" "}
            of{" "}
            <span className="font-semibold text-[#031008]">
              {orders.length}
            </span>{" "}
            orders
          </p>
        </div>
      </div>

      {/* ORDER DETAILS LOADING / ERROR */}
      {(detailLoading || detailError) && !selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#031008]/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-[#E9E2D8] bg-white p-8 text-center shadow-2xl">
            {detailLoading ? (
              <>
                <RefreshCw
                  size={28}
                  className="mx-auto animate-spin text-[#A17C50]"
                />

                <p className="mt-4 text-sm font-semibold text-[#031008]">
                  Loading order details...
                </p>
              </>
            ) : (
              <>
                <AlertCircle
                  size={30}
                  className="mx-auto text-[#B94B43]"
                />

                <p className="mt-4 text-sm font-semibold text-[#031008]">
                  {detailError}
                </p>

                <button
                  type="button"
                  onClick={() => setDetailError("")}
                  className="mt-6 rounded-xl bg-[#8B5E3C] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#70482D]"
                >
                  Close
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {/* ORDER DETAILS MODAL */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#031008]/55 p-3 backdrop-blur-sm sm:p-5">
          <div className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-[#E9E2D8] bg-white shadow-2xl">
            {/* MODAL HEADER */}
            <div className="sticky top-0 z-20 flex items-center justify-between border-b border-[#E9E2D8] bg-white px-5 py-5 sm:px-6">
              <div>
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-[#A17C50]" />

                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#8B5E3C]">
                    Order Management
                  </p>
                </div>

                <h2 className="mt-1 text-xl font-bold text-[#031008]">
                  Order #{selectedOrder.id}
                </h2>

                <p className="mt-1 text-xs text-[#81776B]">
                  Placed on {formatDateTime(selectedOrder.created_at)}
                </p>
              </div>

              <button
                type="button"
                onClick={closeOrderDetails}
                disabled={
                  statusSaving || shipmentSaving || shipmentLoading
                }
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E9E2D8] text-[#756B60] transition hover:border-[#D8C9B6] hover:bg-[#F8F5EF] hover:text-[#031008] disabled:opacity-50"
              >
                <X size={19} />
              </button>
            </div>

            <div className="space-y-7 p-5 sm:p-6">
              {/* CUSTOMER INFORMATION */}
              <section>
                <div className="flex items-center gap-2">
                  <User size={17} className="text-[#A17C50]" />

                  <h3 className="text-sm font-bold text-[#031008]">
                    Customer Information
                  </h3>
                </div>

                <div className="mt-3 grid gap-4 rounded-xl border border-[#E9E2D8] bg-[#F8F5EF] p-4 sm:grid-cols-2">
                  <div>
                    <p className="text-xs font-medium text-[#81776B]">
                      Customer Name
                    </p>

                    <p className="mt-1 text-sm font-semibold text-[#031008]">
                      {selectedOrder.customer}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-medium text-[#81776B]">
                      Email Address
                    </p>

                    <p className="mt-1 break-all text-sm font-semibold text-[#031008]">
                      {selectedOrder.email}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-medium text-[#81776B]">
                      Customer ID
                    </p>

                    <p className="mt-1 text-sm font-semibold text-[#031008]">
                      {selectedOrder.user_id || "—"}
                    </p>
                  </div>
                </div>
              </section>

              {/* ORDER STATUS */}
              <section>
                <div className="flex items-center gap-2">
                  <Package size={17} className="text-[#A17C50]" />

                  <h3 className="text-sm font-bold text-[#031008]">
                    Order Status
                  </h3>
                </div>

                <div className="mt-3 rounded-xl border border-[#E9E2D8] bg-[#FBF9F5] p-4">
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                      <p className="text-xs font-medium text-[#81776B]">
                        Current Status
                      </p>

                      <span
                        className={`mt-2 inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium ${getStatusClasses(
                          selectedOrder.orderStatus
                        )}`}
                      >
                        {getOrderStatusIcon(selectedOrder.orderStatus)}
                        {selectedOrder.orderStatus}
                      </span>
                    </div>

                    <div className="w-full sm:max-w-xs">
                      <label
                        htmlFor="order-status"
                        className="mb-2 block text-xs font-medium text-[#756B60]"
                      >
                        Update Order Status
                      </label>

                      <select
                        id="order-status"
                        value={selectedOrder.orderStatus}
                        onChange={handleStatusUpdate}
                        disabled={statusSaving}
                        className="w-full rounded-xl border border-[#D8C9B6] bg-white px-4 py-3 text-sm text-[#031008] outline-none transition focus:border-[#A17C50] focus:ring-2 focus:ring-[#A17C50]/10 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        <option value="Pending">Pending</option>
                        <option value="Processing">Processing</option>
                        <option value="Shipped">Shipped</option>
                        <option value="Delivered">Delivered</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </div>
                  </div>

                  {statusSaving && (
                    <p className="mt-3 flex items-center gap-2 text-xs text-[#81776B]">
                      <RefreshCw size={13} className="animate-spin" />
                      Updating order status...
                    </p>
                  )}

                  {statusError && (
                    <p className="mt-3 rounded-lg bg-[#FBEEEC] px-3 py-2 text-xs text-[#B94B43]">
                      {statusError}
                    </p>
                  )}
                </div>
              </section>

              {/* ORDER SUMMARY */}
              <section>
                <div className="flex items-center gap-2">
                  <ShoppingBag
                    size={17}
                    className="text-[#A17C50]"
                  />

                  <h3 className="text-sm font-bold text-[#031008]">
                    Order Summary
                  </h3>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {[
                    { label: "Items", value: selectedOrder.itemCount },
                    {
                      label: "Total",
                      value: formatCurrency(selectedOrder.total),
                    },
                    {
                      label: "Payment",
                      value: selectedOrder.paymentStatus,
                    },
                    {
                      label: "Order Date",
                      value: formatDate(selectedOrder.created_at),
                    },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="rounded-xl border border-[#E9E2D8] bg-[#FBF9F5] p-4"
                    >
                      <p className="text-xs font-medium text-[#81776B]">
                        {item.label}
                      </p>

                      <p className="mt-1 text-sm font-semibold text-[#031008]">
                        {item.value}
                      </p>
                    </div>
                  ))}
                </div>
              </section>

              {/* PAYMENT */}
              <section>
                <div className="flex items-center gap-2">
                  <CreditCard size={17} className="text-[#A17C50]" />

                  <h3 className="text-sm font-bold text-[#031008]">
                    Payment Information
                  </h3>
                </div>

                <div className="mt-3 flex flex-col justify-between gap-3 rounded-xl border border-[#E9E2D8] bg-[#FBF9F5] p-4 sm:flex-row sm:items-center">
                  <div>
                    <p className="text-xs font-medium text-[#81776B]">
                      Payment Method
                    </p>

                    <p className="mt-1 text-sm font-semibold text-[#031008]">
                      {selectedOrder.paymentMethod}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-medium text-[#81776B]">
                      Payment Status
                    </p>

                    <span
                      className={`mt-1 inline-flex rounded-full border px-3 py-1 text-xs font-medium ${getStatusClasses(
                        selectedOrder.paymentStatus
                      )}`}
                    >
                      {selectedOrder.paymentStatus}
                    </span>
                  </div>
                </div>
              </section>

              {/* SHIPPING ADDRESS */}
              <section>
                <div className="flex items-center gap-2">
                  <MapPin size={17} className="text-[#A17C50]" />

                  <h3 className="text-sm font-bold text-[#031008]">
                    Shipping Address
                  </h3>
                </div>

                <div className="mt-3 rounded-xl border border-[#E9E2D8] bg-[#FBF9F5] p-4">
                  <p className="text-sm font-semibold text-[#031008]">
                    {selectedOrder.shippingAddress.fullName}
                  </p>

                  <p className="mt-1 text-sm text-[#81776B]">
                    {selectedOrder.shippingAddress.phone}
                  </p>

                  <div className="mt-3 text-sm leading-6 text-[#756B60]">
                    <p>{selectedOrder.shippingAddress.line1}</p>

                    {selectedOrder.shippingAddress.line2 && (
                      <p>{selectedOrder.shippingAddress.line2}</p>
                    )}

                    <p>
                      {selectedOrder.shippingAddress.city}
                      {selectedOrder.shippingAddress.region
                        ? `, ${selectedOrder.shippingAddress.region}`
                        : ""}
                    </p>

                    {selectedOrder.shippingAddress.postalCode && (
                      <p>{selectedOrder.shippingAddress.postalCode}</p>
                    )}

                    <p>{selectedOrder.shippingAddress.country}</p>
                  </div>
                </div>
              </section>

              {/* SHIPMENT MANAGEMENT */}
              <section>
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div>
                    <div className="flex items-center gap-2">
                      <Truck size={18} className="text-[#A17C50]" />

                      <h3 className="text-sm font-bold text-[#031008]">
                        Shipment Management
                      </h3>
                    </div>

                    <p className="mt-1 text-xs text-[#81776B]">
                      Manage delivery and tracking information for this order.
                    </p>
                  </div>

                  {shipment && (
                    <span
                      className={`inline-flex w-fit rounded-full border px-3 py-1 text-xs font-medium ${getStatusClasses(
                        getShipmentStatus(shipment.status)
                      )}`}
                    >
                      {getShipmentStatus(shipment.status)}
                    </span>
                  )}
                </div>

                {shipmentLoading ? (
                  <div className="mt-4 flex items-center justify-center gap-2 rounded-xl border border-[#E9E2D8] bg-[#FBF9F5] p-8 text-sm text-[#81776B]">
                    <RefreshCw
                      size={17}
                      className="animate-spin text-[#A17C50]"
                    />
                    Loading shipment...
                  </div>
                ) : (
                  <div className="mt-4 rounded-xl border border-[#E9E2D8] bg-[#FBF9F5] p-4 sm:p-5">
                    {shipmentError && (
                      <div className="mb-4 flex items-start gap-2 rounded-xl border border-[#E8C9C5] bg-[#FBEEEC] p-3 text-sm text-[#B94B43]">
                        <AlertCircle
                          size={17}
                          className="mt-0.5 shrink-0"
                        />
                        {shipmentError}
                      </div>
                    )}

                    {shipmentSuccess && (
                      <div className="mb-4 flex items-start gap-2 rounded-xl border border-[#C9DCCB] bg-[#EDF5ED] p-3 text-sm text-[#547A57]">
                        <CheckCircle2
                          size={17}
                          className="mt-0.5 shrink-0"
                        />
                        {shipmentSuccess}
                      </div>
                    )}

                    <div className="mb-5 flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F3EAE2] text-[#8B5E3C]">
                        {shipment ? (
                          <ClipboardList size={19} />
                        ) : (
                          <Plus size={19} />
                        )}
                      </div>

                      <div>
                        <p className="text-sm font-bold text-[#031008]">
                          {shipment
                            ? "Shipment Information"
                            : "Create Shipment"}
                        </p>

                        <p className="mt-1 text-xs text-[#81776B]">
                          {shipment
                            ? "Edit the delivery information below."
                            : "No shipment exists for this order yet."}
                        </p>
                      </div>
                    </div>

                    <form
                      onSubmit={handleShipmentSubmit}
                      className="space-y-5"
                    >
                      {/* TRACKING DETAILS */}
                      <div>
                        <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#A17C50]">
                          Tracking Details
                        </p>

                        <div className="grid gap-4 sm:grid-cols-2">
                          <FormField
                            label="Carrier"
                            name="carrier"
                            value={shipmentForm.carrier}
                            onChange={handleShipmentFormChange}
                            placeholder="e.g. DHL, FedEx"
                          />

                          <FormField
                            label="Tracking Number"
                            name="trackingNumber"
                            value={shipmentForm.trackingNumber}
                            onChange={handleShipmentFormChange}
                            placeholder="Enter tracking number"
                          />

                          <FormField
                            label="Shipping Method"
                            name="shippingMethod"
                            value={shipmentForm.shippingMethod}
                            onChange={handleShipmentFormChange}
                            placeholder="e.g. Standard, Express"
                          />

                          <div>
                            <label
                              htmlFor="shipment-status"
                              className="mb-2 block text-xs font-medium text-[#756B60]"
                            >
                              Shipment Status
                            </label>

                            <select
                              id="shipment-status"
                              name="status"
                              value={shipmentForm.status}
                              onChange={handleShipmentFormChange}
                              className="w-full rounded-xl border border-[#D8C9B6] bg-white px-3 py-2.5 text-sm text-[#031008] outline-none transition focus:border-[#A17C50] focus:ring-2 focus:ring-[#A17C50]/10"
                            >
                              <option value="pending">Pending</option>
                              <option value="processing">Processing</option>
                              <option value="shipped">Shipped</option>
                              <option value="in_transit">
                                In Transit
                              </option>
                              <option value="delivered">Delivered</option>
                              <option value="failed">Failed</option>
                              <option value="returned">Returned</option>
                            </select>
                          </div>

                          <FormField
                            label="Estimated Delivery Date"
                            name="estimatedDeliveryDate"
                            type="date"
                            value={shipmentForm.estimatedDeliveryDate}
                            onChange={handleShipmentFormChange}
                          />
                        </div>
                      </div>

                      <div className="border-t border-[#E9E2D8]" />

                      {/* RECIPIENT DETAILS */}
                      <div>
                        <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#A17C50]">
                          Recipient Information
                        </p>

                        <div className="grid gap-4 sm:grid-cols-2">
                          <FormField
                            label="Recipient Name"
                            name="recipientName"
                            value={shipmentForm.recipientName}
                            onChange={handleShipmentFormChange}
                            placeholder="Recipient full name"
                          />

                          <FormField
                            label="Recipient Phone"
                            name="recipientPhone"
                            value={shipmentForm.recipientPhone}
                            onChange={handleShipmentFormChange}
                            placeholder="Recipient phone number"
                          />
                        </div>
                      </div>

                      <div className="border-t border-[#E9E2D8]" />

                      {/* DELIVERY ADDRESS */}
                      <div>
                        <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#A17C50]">
                          Delivery Address
                        </p>

                        <div className="grid gap-4 sm:grid-cols-2">
                          <FormField
                            label="Address Line 1"
                            name="shippingAddressLine1"
                            value={shipmentForm.shippingAddressLine1}
                            onChange={handleShipmentFormChange}
                            placeholder="Street address"
                          />

                          <FormField
                            label="Address Line 2"
                            name="shippingAddressLine2"
                            value={shipmentForm.shippingAddressLine2}
                            onChange={handleShipmentFormChange}
                            placeholder="Apartment, unit, etc."
                          />

                          <FormField
                            label="City"
                            name="shippingCity"
                            value={shipmentForm.shippingCity}
                            onChange={handleShipmentFormChange}
                            placeholder="City"
                          />

                          <FormField
                            label="Region"
                            name="shippingRegion"
                            value={shipmentForm.shippingRegion}
                            onChange={handleShipmentFormChange}
                            placeholder="Region or state"
                          />

                          <FormField
                            label="Postal Code"
                            name="shippingPostalCode"
                            value={shipmentForm.shippingPostalCode}
                            onChange={handleShipmentFormChange}
                            placeholder="Postal code"
                          />

                          <FormField
                            label="Country"
                            name="shippingCountry"
                            value={shipmentForm.shippingCountry}
                            onChange={handleShipmentFormChange}
                            placeholder="Country"
                          />
                        </div>
                      </div>

                      {/* NOTES */}
                      <div>
                        <label
                          htmlFor="shipment-notes"
                          className="mb-2 block text-xs font-medium text-[#756B60]"
                        >
                          Delivery Notes
                        </label>

                        <textarea
                          id="shipment-notes"
                          name="notes"
                          rows={3}
                          value={shipmentForm.notes}
                          onChange={handleShipmentFormChange}
                          placeholder="Add delivery instructions or notes..."
                          className="w-full resize-y rounded-xl border border-[#D8C9B6] bg-white px-3 py-2.5 text-sm text-[#031008] outline-none transition placeholder:text-[#A69B8E] focus:border-[#A17C50] focus:ring-2 focus:ring-[#A17C50]/10"
                        />
                      </div>

                      {/* SAVE */}
                      <div className="flex flex-col justify-between gap-3 border-t border-[#E9E2D8] pt-4 sm:flex-row sm:items-center">
                        <p className="text-xs text-[#81776B]">
                          {shipment
                            ? `Shipment ID: ${shipment.id}`
                            : "This will create a shipment linked to this order."}
                        </p>

                        <button
                          type="submit"
                          disabled={shipmentSaving}
                          className="flex items-center justify-center gap-2 rounded-xl bg-[#8B5E3C] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#70482D] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {shipmentSaving ? (
                            <>
                              <RefreshCw
                                size={16}
                                className="animate-spin"
                              />
                              Saving...
                            </>
                          ) : (
                            <>
                              <Save size={16} />
                              {shipment
                                ? "Update Shipment"
                                : "Create Shipment"}
                            </>
                          )}
                        </button>
                      </div>
                    </form>

                    {/* SHIPMENT TIMELINE */}
                    {shipment && (
                      <div className="mt-6 border-t border-[#E9E2D8] pt-5">
                        <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#A17C50]">
                          Shipment Timeline
                        </p>

                        <div className="space-y-3">
                          <div className="flex justify-between gap-4 text-sm">
                            <span className="text-[#81776B]">
                              Shipped At
                            </span>

                            <span className="text-right font-semibold text-[#031008]">
                              {formatDateTime(shipment.shipped_at)}
                            </span>
                          </div>

                          <div className="flex justify-between gap-4 text-sm">
                            <span className="text-[#81776B]">
                              Estimated Delivery
                            </span>

                            <span className="text-right font-semibold text-[#031008]">
                              {formatDate(
                                shipment.estimated_delivery_date
                              )}
                            </span>
                          </div>

                          <div className="flex justify-between gap-4 text-sm">
                            <span className="text-[#81776B]">
                              Delivered At
                            </span>

                            <span className="text-right font-semibold text-[#031008]">
                              {formatDateTime(shipment.delivered_at)}
                            </span>
                          </div>

                          <div className="flex justify-between gap-4 text-sm">
                            <span className="text-[#81776B]">
                              Created
                            </span>

                            <span className="text-right font-semibold text-[#031008]">
                              {formatDateTime(shipment.created_at)}
                            </span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </section>

              {/* ORDER ITEMS */}
              <section>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <ShoppingBag
                      size={17}
                      className="text-[#A17C50]"
                    />

                    <h3 className="text-sm font-bold text-[#031008]">
                      Ordered Products
                    </h3>
                  </div>

                  <span className="text-xs text-[#81776B]">
                    {selectedOrder.orderItems.length} product lines
                  </span>
                </div>

                {selectedOrder.orderItems.length > 0 ? (
                  <div className="mt-3 space-y-3">
                    {selectedOrder.orderItems.map((item, index) => (
                      <div
                        key={item.id || `${item.product_id}-${index}`}
                        className="flex items-center gap-4 rounded-xl border border-[#E9E2D8] p-4 transition hover:bg-[#FBF9F5]"
                      >
                        {item.image ? (
                          <img
                            src={item.image}
                            alt={item.name || "Product"}
                            className="h-16 w-16 rounded-lg border border-[#E9E2D8] bg-[#F8F5EF] object-cover"
                          />
                        ) : (
                          <div className="flex h-16 w-16 items-center justify-center rounded-lg bg-[#F3EAE2] text-[#8B5E3C]">
                            <ShoppingBag size={22} />
                          </div>
                        )}

                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold text-[#031008]">
                            {item.name || "Unnamed product"}
                          </p>

                          <p className="mt-1 text-xs text-[#81776B]">
                            Product ID: {item.product_id || "—"}
                          </p>

                          <p className="mt-1 text-xs text-[#81776B]">
                            {formatCurrency(item.price)} × {item.qty}
                          </p>
                        </div>

                        <p className="text-sm font-semibold text-[#031008]">
                          {formatCurrency(
                            Number(item.price) * Number(item.qty)
                          )}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="mt-3 rounded-xl border border-dashed border-[#D8C9B6] bg-[#FBF9F5] p-8 text-center">
                    <ShoppingBag
                      size={25}
                      className="mx-auto text-[#A17C50]"
                    />

                    <p className="mt-3 text-sm text-[#81776B]">
                      No order items were returned for this order.
                    </p>
                  </div>
                )}
              </section>

              {/* PRICE BREAKDOWN */}
              <section>
                <div className="flex items-center gap-2">
                  <CreditCard
                    size={17}
                    className="text-[#A17C50]"
                  />

                  <h3 className="text-sm font-bold text-[#031008]">
                    Price Breakdown
                  </h3>
                </div>

                <div className="mt-3 space-y-3 rounded-xl border border-[#E9E2D8] p-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-[#81776B]">
                      Subtotal
                    </span>

                    <span className="font-semibold text-[#031008]">
                      {formatCurrency(selectedOrder.subtotal)}
                    </span>
                  </div>

                  <div className="flex justify-between text-sm">
                    <span className="text-[#81776B]">
                      Shipping
                    </span>

                    <span className="font-semibold text-[#031008]">
                      {formatCurrency(selectedOrder.shippingPrice)}
                    </span>
                  </div>

                  <div className="flex justify-between text-sm">
                    <span className="text-[#81776B]">Tax</span>

                    <span className="font-semibold text-[#031008]">
                      {formatCurrency(selectedOrder.taxPrice)}
                    </span>
                  </div>

                  <div className="border-t border-[#E9E2D8] pt-3">
                    <div className="flex justify-between">
                      <span className="text-sm font-bold text-[#031008]">
                        Total
                      </span>

                      <span className="text-lg font-bold text-[#8B5E3C]">
                        {formatCurrency(selectedOrder.total)}
                      </span>
                    </div>
                  </div>
                </div>
              </section>

              {/* ORDER TIMELINE */}
              <section>
                <div className="flex items-center gap-2">
                  <CalendarDays
                    size={17}
                    className="text-[#A17C50]"
                  />

                  <h3 className="text-sm font-bold text-[#031008]">
                    Order Timeline
                  </h3>
                </div>

                <div className="mt-3 space-y-3 rounded-xl border border-[#E9E2D8] p-4">
                  <div className="flex justify-between gap-4 text-sm">
                    <span className="text-[#81776B]">Created</span>

                    <span className="text-right font-semibold text-[#031008]">
                      {formatDateTime(selectedOrder.created_at)}
                    </span>
                  </div>

                  <div className="flex justify-between gap-4 text-sm">
                    <span className="text-[#81776B]">
                      Last Updated
                    </span>

                    <span className="text-right font-semibold text-[#031008]">
                      {formatDateTime(selectedOrder.updated_at)}
                    </span>
                  </div>

                  {selectedOrder.delivered_at && (
                    <div className="flex justify-between gap-4 text-sm">
                      <span className="text-[#81776B]">
                        Delivered
                      </span>

                      <span className="text-right font-semibold text-[#031008]">
                        {formatDateTime(
                          selectedOrder.delivered_at
                        )}
                      </span>
                    </div>
                  )}
                </div>
              </section>
            </div>

            {/* MODAL FOOTER */}
            <div className="sticky bottom-0 flex justify-end border-t border-[#E9E2D8] bg-white px-5 py-4 sm:px-6">
              <button
                type="button"
                onClick={closeOrderDetails}
                disabled={
                  statusSaving || shipmentSaving || shipmentLoading
                }
                className="rounded-xl bg-[#031008] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#263B2E] disabled:cursor-not-allowed disabled:opacity-60"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Orders;