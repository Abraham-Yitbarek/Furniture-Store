
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Package,
  PackageCheck,
  Clock,
  CheckCircle2,
  XCircle,
  Truck,
  Eye,
  RefreshCw,
  ShoppingBag,
  MapPin,
  CalendarDays,
  CreditCard,
  X,
  AlertCircle,
  LoaderCircle,
} from "lucide-react";

import CustomerNavbar from "../components/layout/CustomerNavbar.jsx";
import Footer from "../components/layout/Footer.jsx";

import {
  getCustomerOrders,
  getOrderById,
  cancelOrder,
} from "../services/orderApi.js";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const getOrderId = (order) =>
  order?.id ?? order?.order_id ?? order?.orderId;

const getOrderStatus = (order) =>
  String(order?.status || "pending").toLowerCase().replace(/[\s-]+/g, "_");

// Customers can cancel orders until they have been shipped.
const canCancelOrder = (order) => {
  const status = getOrderStatus(order);

  const nonCancellableStatuses = [
    "shipped",
    "out_for_delivery",
    "delivered",
    "completed",
    "cancelled",
  ];

  return !nonCancellableStatuses.includes(status);
};

const getOrderItems = (order) =>
  Array.isArray(order?.items) ? order.items : [];

const getItemName = (item) =>
  item?.name ||
  item?.product_name ||
  item?.product?.name ||
  "Furniture Item";

const getItemQuantity = (item) =>
  Number(item?.qty ?? item?.quantity ?? 1);

const getItemPrice = (item) =>
  Number(item?.price ?? item?.unit_price ?? 0);

const getItemImage = (item) => {
  let image =
    item?.image ||
    item?.image_url ||
    item?.product_image ||
    item?.product?.image ||
    item?.product?.images?.[0];

  if (Array.isArray(image)) image = image[0];

  if (typeof image === "object" && image !== null) {
    image = image.url || image.image_url || image.path;
  }

  if (typeof image !== "string" || !image.trim()) return "";

  if (/^https?:\/\//i.test(image)) return image;

  const serverUrl = API_URL.replace(/\/api\/?$/, "");

  return `${serverUrl}${image.startsWith("/") ? "" : "/"}${image}`;
};

const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
  }).format(Number(amount) || 0);

const formatDate = (date) => {
  if (!date) return "Date unavailable";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "Date unavailable";

  return parsed.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

const getStatusStyle = (status) => {
  switch (status) {
    case "delivered":
    case "completed":
      return {
        label: "Delivered",
        icon: CheckCircle2,
        style: "bg-green-50 text-green-700 border-green-100",
      };

    case "shipped":
    case "out_for_delivery":
      return {
        label:
          status === "out_for_delivery"
            ? "Out for Delivery"
            : "Shipped",
        icon: Truck,
        style: "bg-blue-50 text-blue-700 border-blue-100",
      };

    case "cancelled":
      return {
        label: "Cancelled",
        icon: XCircle,
        style: "bg-red-50 text-red-700 border-red-100",
      };

    case "processing":
      return {
        label: "Processing",
        icon: PackageCheck,
        style: "bg-purple-50 text-purple-700 border-purple-100",
      };

    case "pending":
      return {
        label: "Pending",
        icon: Clock,
        style: "bg-amber-50 text-amber-700 border-amber-100",
      };

    default:
      return {
        label: status.replace(/_/g, " ").replace(/\b\w/g, (char) =>
          char.toUpperCase()
        ),
        icon: Package,
        style: "bg-stone-100 text-stone-700 border-stone-200",
      };
  }
};

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(null);
  const [activeFilter, setActiveFilter] = useState("all");
  const [successMessage, setSuccessMessage] = useState("");

  const fetchOrders = useCallback(async (showRefresh = false) => {
    try {
      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const data = await getCustomerOrders();

      setOrders(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Orders loading error:", err);

      setError(
        err.response?.data?.message ||
          "We couldn't load your orders. Please try again."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const stats = useMemo(
    () => ({
      total: orders.length,
      pending: orders.filter(
        (order) => getOrderStatus(order) === "pending"
      ).length,
      processing: orders.filter(
        (order) => getOrderStatus(order) === "processing"
      ).length,
      delivered: orders.filter(
        (order) => ["delivered", "completed"].includes(getOrderStatus(order))
      ).length,
    }),
    [orders]
  );

  const filteredOrders = useMemo(() => {
    if (activeFilter === "all") return orders;

    return orders.filter(
      (order) => getOrderStatus(order) === activeFilter
    );
  }, [orders, activeFilter]);

  const openOrderDetails = async (order) => {
    const orderId = getOrderId(order);

    if (!orderId) {
      setError("Unable to identify this order.");
      return;
    }

    setError("");
    setDetailsLoading(true);
    setSelectedOrder(order);

    try {
      const response = await getOrderById(orderId);
      const details = response?.order || response;

      if (details && typeof details === "object") {
        setSelectedOrder(details);
      }
    } catch (err) {
      console.error("Order details error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load order details."
      );
    } finally {
      setDetailsLoading(false);
    }
  };

  const handleCancelOrder = async (order) => {
    const orderId = getOrderId(order);

    if (!orderId) {
      setError("Unable to identify this order.");
      return;
    }

    if (!canCancelOrder(order)) {
      setError(
        "This order can no longer be cancelled because it has already been shipped or completed."
      );
      return;
    }

    if (actionLoading !== null) return;

    const confirmed = window.confirm(
      `Are you sure you want to cancel order #${orderId}? This action cannot be undone.`
    );

    if (!confirmed) return;

    try {
      setActionLoading(orderId);
      setError("");
      setSuccessMessage("");

      // Send cancellation request to the backend.
      await cancelOrder(orderId);

      // Immediately update the orders list.
      setOrders((previousOrders) =>
        previousOrders.map((item) =>
          String(getOrderId(item)) === String(orderId)
            ? { ...item, status: "cancelled" }
            : item
        )
      );

      // Immediately update the open details modal.
      setSelectedOrder((previous) =>
        previous &&
        String(getOrderId(previous)) === String(orderId)
          ? { ...previous, status: "cancelled" }
          : previous
      );

      setSuccessMessage(`Order #${orderId} has been cancelled successfully.`);

      // Reload from the backend to keep the page synchronized.
      await fetchOrders(true);

      // Keep the modal status synchronized after refreshing.
      setSelectedOrder((previous) =>
        previous &&
        String(getOrderId(previous)) === String(orderId)
          ? { ...previous, status: "cancelled" }
          : previous
      );
    } catch (err) {
      console.error("Order cancellation error:", err);

      setError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          "Unable to cancel this order. Please try again."
      );
    } finally {
      setActionLoading(null);
    }
  };

  const closeDetails = () => {
    if (detailsLoading || actionLoading !== null) return;

    setSelectedOrder(null);
  };

  const renderStatus = (order) => {
    const status = getStatusStyle(getOrderStatus(order));
    const StatusIcon = status.icon;

    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold ${status.style}`}
      >
        <StatusIcon size={14} />
        {status.label}
      </span>
    );
  };

  const getOrderTotal = (order) =>
    Number(
      order?.total_price ??
        order?.totalPrice ??
        order?.total ??
        0
    );

  const getOrderDate = (order) =>
    order?.created_at ||
    order?.createdAt ||
    order?.order_date ||
    order?.date;

  return (
    <div className="min-h-screen bg-[#F8F5EF] text-[#211B16]">
      <CustomerNavbar />

      <main className="mx-auto max-w-7xl px-5 pb-20 pt-10 sm:px-8 lg:px-12">
        <div className="mb-8 flex items-center gap-2 text-sm text-[#968A7D]">
          <Link to="/home" className="transition hover:text-[#8B5E3C]">
            Home
          </Link>
          <span>/</span>
          <span className="font-medium text-[#211B16]">My Orders</span>
        </div>

        <section className="relative mb-10 overflow-hidden rounded-3xl bg-[#17251D] px-7 py-10 text-white sm:px-10 sm:py-12">
          <div className="pointer-events-none absolute -right-10 -top-24 h-72 w-72 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -right-2 -top-16 h-56 w-56 rounded-full border border-white/10" />

          <div className="relative z-10 max-w-2xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#D8C2A6]">
              <Package size={14} />
              Your purchases
            </div>

            <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
              My Orders<span className="text-[#B68B60]">.</span>
            </h1>

            <p className="mt-4 max-w-xl text-sm leading-7 text-white/65 sm:text-base">
              Keep track of your furniture purchases, follow their progress,
              and revisit the pieces you've chosen for your home.
            </p>
          </div>

          <div className="absolute bottom-8 right-10 hidden opacity-15 sm:block">
            <ShoppingBag size={125} strokeWidth={0.8} />
          </div>
        </section>

        <section className="mb-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[
            {
              label: "Total Orders",
              value: stats.total,
              icon: ShoppingBag,
              color: "bg-[#F0E8DD] text-[#8B5E3C]",
            },
            {
              label: "Pending",
              value: stats.pending,
              icon: Clock,
              color: "bg-amber-50 text-amber-700",
            },
            {
              label: "Processing",
              value: stats.processing,
              icon: PackageCheck,
              color: "bg-purple-50 text-purple-700",
            },
            {
              label: "Delivered",
              value: stats.delivered,
              icon: CheckCircle2,
              color: "bg-green-50 text-green-700",
            },
          ].map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.label}
                className="rounded-2xl border border-[#EAE5DE] bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-medium text-[#968A7D] sm:text-sm">
                      {stat.label}
                    </p>
                    <p className="mt-3 text-3xl font-semibold tracking-tight">
                      {loading ? "—" : stat.value}
                    </p>
                  </div>

                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-xl ${stat.color}`}
                  >
                    <Icon size={21} />
                  </div>
                </div>
              </div>
            );
          })}
        </section>

        {successMessage && (
          <div className="mb-6 flex items-center justify-between gap-3 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
            <span className="flex items-center gap-2">
              <CheckCircle2 size={17} />
              {successMessage}
            </span>
            <button
              onClick={() => setSuccessMessage("")}
              aria-label="Dismiss message"
            >
              <X size={17} />
            </button>
          </div>
        )}

        {error && (
          <div className="mb-6 flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <span className="flex items-center gap-2">
              <AlertCircle size={17} />
              {error}
            </span>
            <button
              onClick={() => setError("")}
              aria-label="Dismiss error"
            >
              <X size={17} />
            </button>
          </div>
        )}

        <section>
          <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight">
                Your Order History
              </h2>
              <p className="mt-1 text-sm text-[#968A7D]">
                All your furniture purchases in one place.
              </p>
            </div>

            <button
              onClick={() => fetchOrders(true)}
              disabled={loading || refreshing}
              className="inline-flex items-center justify-center gap-2 self-start rounded-xl border border-[#E3DBD0] bg-white px-4 py-2.5 text-sm font-semibold transition hover:border-[#A17C50] hover:text-[#8B5E3C] disabled:cursor-not-allowed disabled:opacity-50 sm:self-auto"
            >
              <RefreshCw
                size={16}
                className={refreshing ? "animate-spin" : ""}
              />
              Refresh Orders
            </button>
          </div>

          <div className="mb-6 flex gap-2 overflow-x-auto pb-2">
            {[
              { label: "All Orders", value: "all" },
              { label: "Pending", value: "pending" },
              { label: "Processing", value: "processing" },
              { label: "Shipped", value: "shipped" },
              { label: "Delivered", value: "delivered" },
              { label: "Cancelled", value: "cancelled" },
            ].map((filter) => (
              <button
                key={filter.value}
                onClick={() => setActiveFilter(filter.value)}
                className={`whitespace-nowrap rounded-full px-5 py-2.5 text-sm font-semibold transition ${
                  activeFilter === filter.value
                    ? "bg-[#8B5E3C] text-white shadow-sm"
                    : "border border-[#EAE5DE] bg-white text-[#786D62] hover:border-[#B68B60] hover:text-[#8B5E3C]"
                }`}
              >
                {filter.label}
              </button>
            ))}
          </div>

          {loading && (
            <div className="flex min-h-[300px] flex-col items-center justify-center rounded-2xl border border-[#EAE5DE] bg-white">
              <LoaderCircle
                size={35}
                className="animate-spin text-[#8B5E3C]"
              />
              <p className="mt-4 text-sm font-medium text-[#968A7D]">
                Loading your orders...
              </p>
            </div>
          )}

          {!loading && error && orders.length === 0 && (
            <div className="rounded-2xl border border-[#EAE5DE] bg-white px-6 py-12 text-center">
              <AlertCircle size={38} className="mx-auto text-red-400" />
              <h3 className="mt-4 text-lg font-semibold">
                Unable to load orders
              </h3>
              <p className="mt-2 text-sm text-[#968A7D]">
                Please check your connection and try again.
              </p>
              <button
                onClick={() => fetchOrders()}
                className="mt-5 rounded-xl bg-[#8B5E3C] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#70472D]"
              >
                Try Again
              </button>
            </div>
          )}

          {!loading && !error && orders.length === 0 && (
            <div className="rounded-2xl border border-[#EAE5DE] bg-white px-6 py-16 text-center">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#F4EEE6] text-[#A17C50]">
                <ShoppingBag size={34} strokeWidth={1.5} />
              </div>

              <h3 className="mt-6 text-2xl font-semibold">
                No orders yet.
              </h3>

              <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-[#968A7D]">
                Your next favorite furniture piece could be just around the
                corner. Explore our collection and find something you'll love.
              </p>

              <Link
                to="/products"
                className="mt-7 inline-flex items-center gap-2 rounded-xl bg-[#8B5E3C] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#70472D]"
              >
                Explore Furniture
                <ArrowRight size={17} />
              </Link>
            </div>
          )}

          {!loading && orders.length > 0 && filteredOrders.length === 0 && (
            <div className="rounded-2xl border border-[#EAE5DE] bg-white px-6 py-14 text-center">
              <Package size={35} className="mx-auto text-[#B9AA98]" />
              <h3 className="mt-4 text-lg font-semibold">
                No orders in this category
              </h3>
              <p className="mt-2 text-sm text-[#968A7D]">
                Try selecting another order status.
              </p>
            </div>
          )}

          {!loading && filteredOrders.length > 0 && (
            <div className="space-y-5">
              {filteredOrders.map((order) => {
                const orderId = getOrderId(order);
                const items = getOrderItems(order);
                const firstItem = items[0];

                const itemCount = items.reduce(
                  (total, item) => total + getItemQuantity(item),
                  0
                );

                return (
                  <article
                    key={orderId}
                    className="overflow-hidden rounded-2xl border border-[#EAE5DE] bg-white shadow-sm transition hover:shadow-md"
                  >
                    <div className="flex flex-col gap-4 border-b border-[#EEE9E2] px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-7">
                      <div className="flex flex-wrap items-center gap-x-7 gap-y-3">
                        <div>
                          <p className="text-xs text-[#968A7D]">
                            Order number
                          </p>
                          <p className="mt-1 font-semibold">
                            #{orderId ?? "—"}
                          </p>
                        </div>

                        <div>
                          <p className="text-xs text-[#968A7D]">
                            Order date
                          </p>
                          <p className="mt-1 flex items-center gap-1.5 text-sm font-medium">
                            <CalendarDays size={14} className="text-[#A17C50]" />
                            {formatDate(getOrderDate(order))}
                          </p>
                        </div>
                      </div>

                      {renderStatus(order)}
                    </div>

                    <div className="flex flex-col gap-5 px-5 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-7">
                      <div className="flex min-w-0 items-center gap-4">
                        {firstItem && getItemImage(firstItem) ? (
                          <img
                            src={getItemImage(firstItem)}
                            alt={getItemName(firstItem)}
                            className="h-20 w-20 shrink-0 rounded-xl border border-[#EEE9E2] bg-[#F8F5EF] object-cover"
                          />
                        ) : (
                          <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl bg-[#F4EEE6] text-[#A17C50]">
                            <Package size={29} />
                          </div>
                        )}

                        <div className="min-w-0">
                          <h3 className="truncate font-semibold">
                            {firstItem
                              ? getItemName(firstItem)
                              : "Order items"}
                          </h3>

                          <p className="mt-1 text-sm text-[#968A7D]">
                            {itemCount} {itemCount === 1 ? "item" : "items"}
                            {items.length > 1
                              ? ` · ${items.length} different products`
                              : ""}
                          </p>

                          {items.length > 1 && (
                            <p className="mt-1 text-xs text-[#A17C50]">
                              And {items.length - 1} more product
                              {items.length - 1 === 1 ? "" : "s"}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#EEE9E2] pt-4 sm:justify-end sm:border-0 sm:pt-0">
                        <div className="sm:mr-5">
                          <p className="text-xs text-[#968A7D]">
                            Order total
                          </p>
                          <p className="mt-1 text-xl font-semibold tracking-tight">
                            {formatCurrency(getOrderTotal(order))}
                          </p>
                        </div>

                        <button
                          onClick={() => openOrderDetails(order)}
                          className="inline-flex items-center gap-2 rounded-xl border border-[#E3DBD0] px-4 py-3 text-sm font-semibold transition hover:border-[#8B5E3C] hover:bg-[#F8F5EF] hover:text-[#8B5E3C]"
                        >
                          <Eye size={16} />
                          View Details
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 rounded-2xl border border-[#EAE5DE] bg-[#F2ECE3] p-6 sm:flex-row sm:px-8">
          <div>
            <h3 className="font-semibold">Looking for something new?</h3>
            <p className="mt-1 text-sm text-[#968A7D]">
              Discover furniture made for the way you live.
            </p>
          </div>

          <Link
            to="/products"
            className="inline-flex items-center gap-2 rounded-xl bg-[#8B5E3C] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#70472D]"
          >
            Shop Collection
            <ArrowRight size={16} />
          </Link>
        </div>
      </main>

      {selectedOrder && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
          onClick={closeDetails}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-[#F8F5EF] shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#EAE5DE] bg-[#F8F5EF] px-6 py-5 sm:px-8">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#A17C50]">
                  Order details
                </p>
                <h2 className="mt-1 text-xl font-semibold">
                  Order #{getOrderId(selectedOrder)}
                </h2>
              </div>

              <button
                onClick={closeDetails}
                disabled={detailsLoading || actionLoading !== null}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E3DBD0] bg-white transition hover:bg-[#EFE7DC] disabled:opacity-50"
                aria-label="Close order details"
              >
                <X size={19} />
              </button>
            </div>

            <div className="space-y-6 px-6 py-6 sm:px-8">
              {detailsLoading ? (
                <div className="flex flex-col items-center py-12">
                  <LoaderCircle
                    size={32}
                    className="animate-spin text-[#8B5E3C]"
                  />
                  <p className="mt-3 text-sm text-[#968A7D]">
                    Loading order details...
                  </p>
                </div>
              ) : (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-xs text-[#968A7D]">Order date</p>
                      <p className="mt-1 text-sm font-semibold">
                        {formatDate(getOrderDate(selectedOrder))}
                      </p>
                    </div>

                    {renderStatus(selectedOrder)}
                  </div>

                  <div>
                    <h3 className="mb-3 font-semibold">Items ordered</h3>

                    <div className="space-y-3">
                      {getOrderItems(selectedOrder).map((item, index) => (
                        <div
                          key={item.id || item.product_id || index}
                          className="flex items-center gap-3 rounded-xl border border-[#EAE5DE] bg-white p-3"
                        >
                          {getItemImage(item) ? (
                            <img
                              src={getItemImage(item)}
                              alt={getItemName(item)}
                              className="h-16 w-16 shrink-0 rounded-lg bg-[#F8F5EF] object-cover"
                            />
                          ) : (
                            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg bg-[#F4EEE6] text-[#A17C50]">
                              <Package size={23} />
                            </div>
                          )}

                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold">
                              {getItemName(item)}
                            </p>
                            <p className="mt-1 text-xs text-[#968A7D]">
                              Quantity: {getItemQuantity(item)}
                            </p>
                          </div>

                          <p className="shrink-0 text-sm font-semibold">
                            {formatCurrency(
                              getItemPrice(item) * getItemQuantity(item)
                            )}
                          </p>
                        </div>
                      ))}

                      {getOrderItems(selectedOrder).length === 0 && (
                        <p className="rounded-xl bg-white p-4 text-sm text-[#968A7D]">
                          No item details are available for this order.
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="rounded-xl border border-[#EAE5DE] bg-white p-5">
                    <h3 className="mb-4 flex items-center gap-2 font-semibold">
                      <MapPin size={17} className="text-[#A17C50]" />
                      Delivery address
                    </h3>

                    <div className="space-y-1 text-sm text-[#786D62]">
                      <p className="font-semibold text-[#211B16]">
                        {selectedOrder.shipping_full_name ||
                          selectedOrder.shippingAddress?.fullName ||
                          "Not available"}
                      </p>

                      <p>
                        {selectedOrder.shipping_line1 ||
                          selectedOrder.shippingAddress?.line1 ||
                          ""}
                      </p>

                      {(selectedOrder.shipping_line2 ||
                        selectedOrder.shippingAddress?.line2) && (
                        <p>
                          {selectedOrder.shipping_line2 ||
                            selectedOrder.shippingAddress?.line2}
                        </p>
                      )}

                      <p>
                        {[
                          selectedOrder.shipping_city ||
                            selectedOrder.shippingAddress?.city,
                          selectedOrder.shipping_region ||
                            selectedOrder.shippingAddress?.region,
                          selectedOrder.shipping_postal_code ||
                            selectedOrder.shippingAddress?.postalCode,
                        ]
                          .filter(Boolean)
                          .join(", ")}
                      </p>

                      <p>
                        {selectedOrder.shipping_country ||
                          selectedOrder.shippingAddress?.country ||
                          ""}
                      </p>

                      <p>
                        {selectedOrder.shipping_phone ||
                          selectedOrder.shippingAddress?.phone ||
                          ""}
                      </p>
                    </div>
                  </div>

                  <div className="rounded-xl border border-[#EAE5DE] bg-white p-5">
                    <h3 className="mb-4 flex items-center gap-2 font-semibold">
                      <CreditCard size={17} className="text-[#A17C50]" />
                      Payment summary
                    </h3>

                    <div className="space-y-3 text-sm">
                      <div className="flex justify-between text-[#786D62]">
                        <span>Items price</span>
                        <span>
                          {formatCurrency(
                            selectedOrder.items_price ??
                              selectedOrder.itemsPrice ??
                              0
                          )}
                        </span>
                      </div>

                      <div className="flex justify-between text-[#786D62]">
                        <span>Shipping</span>
                        <span>
                          {formatCurrency(
                            selectedOrder.shipping_price ??
                              selectedOrder.shippingPrice ??
                              0
                          )}
                        </span>
                      </div>

                      <div className="flex justify-between text-[#786D62]">
                        <span>Tax</span>
                        <span>
                          {formatCurrency(
                            selectedOrder.tax_price ??
                              selectedOrder.taxPrice ??
                              0
                          )}
                        </span>
                      </div>

                      <div className="flex justify-between border-t border-[#EEE9E2] pt-3 text-base font-semibold">
                        <span>Total</span>
                        <span className="text-[#8B5E3C]">
                          {formatCurrency(getOrderTotal(selectedOrder))}
                        </span>
                      </div>

                      <div className="flex justify-between pt-1 text-xs text-[#968A7D]">
                        <span>Payment method</span>
                        <span className="font-medium text-[#211B16]">
                          {selectedOrder.payment_method ||
                            selectedOrder.paymentMethod ||
                            "Not specified"}
                        </span>
                      </div>
                    </div>
                  </div>

                  {canCancelOrder(selectedOrder) && (
                    <div className="border-t border-[#EAE5DE] pt-5">
                      <p className="mb-3 text-xs leading-5 text-[#968A7D]">
                        You can cancel this order while it has not yet been
                        shipped.
                      </p>

                      <button
                        onClick={() => handleCancelOrder(selectedOrder)}
                        disabled={
                          actionLoading !== null ||
                          detailsLoading
                        }
                        className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-5 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {actionLoading === getOrderId(selectedOrder) ? (
                          <LoaderCircle size={17} className="animate-spin" />
                        ) : (
                          <XCircle size={17} />
                        )}
                        {actionLoading === getOrderId(selectedOrder)
                          ? "Cancelling Order..."
                          : "Cancel Order"}
                      </button>
                    </div>
                  )}

                  {!canCancelOrder(selectedOrder) && (
                    <div className="rounded-xl border border-[#EAE5DE] bg-white p-4 text-sm text-[#786D62]">
                      {getOrderStatus(selectedOrder) === "cancelled"
                        ? "This order has already been cancelled."
                        : "This order can no longer be cancelled because it has already been shipped or completed."}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
};

export default Orders;