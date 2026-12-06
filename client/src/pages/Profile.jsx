
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ChevronRight,
  Clock3,
  CreditCard,
  Edit3,
  Eye,
  House,
  LoaderCircle,
  LogOut,
  Mail,
  MapPin,
  Package,
  PackageCheck,
  Phone,
  Plus,
  Save,
  ShieldCheck,
  ShoppingBag,
  Star,
  Trash2,
  User,
  UserRound,
  Wallet,
  X,
  XCircle,
  AlertCircle,
  Truck,
} from "lucide-react";

import CustomerNavbar from "../components/layout/CustomerNavbar.jsx";
import { useAuth } from "../context/AuthContext.jsx";

import {
  getCustomerProfile,
  updateCustomerProfile,
  getCustomerAddresses,
  createCustomerAddress,
  updateCustomerAddress,
  deleteCustomerAddress,
  setDefaultCustomerAddress,
} from "../services/customerApi.js";

import {
  getCustomerOrders,
  getOrderById,
  cancelOrder,
} from "../services/orderApi.js";

import {
  getEligibleProducts,
  createReview,
  updateReview,
} from "../services/reviewApi.js";

// ============================================================
// CONSTANTS
// ============================================================

const emptyAddress = {
  label: "Home",
  fullName: "",
  phone: "",
  line1: "",
  line2: "",
  city: "",
  region: "",
  postalCode: "",
  country: "",
  isDefault: false,
};

const tabs = [
  { id: "overview", label: "Overview", icon: House },
  { id: "personal", label: "Personal information", icon: UserRound },
  { id: "addresses", label: "My addresses", icon: MapPin },
  { id: "orders", label: "My orders", icon: Package },
];

// ============================================================
// GENERAL HELPERS
// ============================================================

const formatPrice = (value) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);

const formatDate = (value) => {
  if (!value) return "Date unavailable";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Date unavailable";

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

const getInitials = (firstName = "", lastName = "") => {
  const first = firstName.trim().charAt(0);
  const last = lastName.trim().charAt(0);

  return `${first}${last}`.toUpperCase() || "FW";
};

const normalizeAddress = (address = {}) => ({
  ...emptyAddress,
  ...address,
  fullName: address.fullName ?? address.full_name ?? "",
  postalCode: address.postalCode ?? address.postal_code ?? "",
  isDefault: Boolean(address.isDefault ?? address.is_default),
});

const getOrderStatus = (status = "") => {
  const normalized = String(status).toLowerCase().replaceAll(" ", "_");

  if (["delivered", "completed"].includes(normalized)) {
    return {
      label: "Delivered",
      className: "bg-emerald-50 text-emerald-700 border-emerald-100",
      dot: "bg-emerald-500",
    };
  }

  if (["cancelled", "canceled"].includes(normalized)) {
    return {
      label: "Cancelled",
      className: "bg-red-50 text-red-700 border-red-100",
      dot: "bg-red-500",
    };
  }

  if (
    ["shipped", "in_transit", "out_for_delivery"].includes(normalized)
  ) {
    return {
      label: "On its way",
      className: "bg-blue-50 text-blue-700 border-blue-100",
      dot: "bg-blue-500",
    };
  }

  if (["processing", "confirmed"].includes(normalized)) {
    return {
      label: "Processing",
      className: "bg-amber-50 text-amber-700 border-amber-100",
      dot: "bg-amber-500",
    };
  }

  return {
    label: status ? status.replaceAll("_", " ") : "Pending",
    className: "bg-stone-100 text-stone-600 border-stone-200",
    dot: "bg-stone-400",
  };
};

const canRateOrder = (order) => {
  const status = String(order?.status || "")
    .toLowerCase()
    .trim()
    .replaceAll(" ", "_");

  return ["delivered", "completed"].includes(status);
};

const getOrderId = (order) =>
  order?.order_number || order?.orderNumber || order?.id || "—";

const getOrderDatabaseId = (order) =>
  order?.id || order?.order_id || order?.orderId;

const getOrderTotal = (order) =>
  order?.total_price ?? order?.totalPrice ?? order?.total ?? 0;

const getOrderDate = (order) =>
  order?.created_at || order?.createdAt || order?.order_date;

const getOrderItems = (order) =>
  order?.items ||
  order?.order_items ||
  order?.orderItems ||
  [];

const getItemName = (item) =>
  item?.product_name ||
  item?.productName ||
  item?.name ||
  item?.product?.name ||
  "Furniture item";

const getItemQuantity = (item) =>
  Number(item?.quantity || item?.qty || 1);

const getItemPrice = (item) =>
  Number(
    item?.price ??
      item?.unit_price ??
      item?.unitPrice ??
      item?.product?.price ??
      0
  );

const getItemImage = (item) => {
  const image =
    item?.image ||
    item?.image_url ||
    item?.imageUrl ||
    item?.product_image ||
    item?.product?.image ||
    item?.product?.images?.[0];

  if (!image) return "";

  if (image.startsWith("http")) return image;

  const serverURL = (
    import.meta.env.VITE_API_URL || "http://localhost:5000/api"
  ).replace(/\/api\/?$/, "");

  return `${serverURL}${image.startsWith("/") ? "" : "/"}${image}`;
};

const getOrderAddress = (order) =>
  order?.shipping_address ||
  order?.shippingAddress ||
  order?.delivery_address ||
  order?.deliveryAddress ||
  order?.address ||
  {};

const getPaymentMethod = (order) =>
  order?.payment_method ||
  order?.paymentMethod ||
  order?.payment?.method ||
  "Not specified";

const canCancelOrder = (status = "") =>
  ["pending", "processing"].includes(
    String(status).toLowerCase().replaceAll(" ", "_")
  );

// ============================================================
// REVIEW HELPERS
// ============================================================

const getEligibleProductId = (product) =>
  product?.product_id ||
  product?.productId ||
  product?.id;

const getEligibleProductName = (product) =>
  product?.name ||
  product?.product_name ||
  "Furniture item";

const getEligibleProductImage = (product) => {
  const image = product?.image || product?.images?.[0];

  if (!image) return "";

  if (image.startsWith("http")) return image;

  const serverURL = (
    import.meta.env.VITE_API_URL || "http://localhost:5000/api"
  ).replace(/\/api\/?$/, "");

  return `${serverURL}${image.startsWith("/") ? "" : "/"}${image}`;
};

// ============================================================
// SECTION HEADING
// ============================================================

function SectionHeading({ eyebrow, title, description, action }) {
  return (
    <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div>
        <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.28em] text-[#A17C50]">
          {eyebrow}
        </p>

        <h2 className="font-serif text-3xl font-medium tracking-tight text-[#211B16] sm:text-[2.45rem]">
          {title}
        </h2>

        {description && (
          <p className="mt-2 max-w-xl text-sm leading-6 text-[#8B8177]">
            {description}
          </p>
        )}
      </div>

      {action}
    </div>
  );
}

// ============================================================
// EMPTY STATE
// ============================================================

function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex min-h-[270px] flex-col items-center justify-center rounded-2xl border border-dashed border-[#DED3C6] bg-[#FCFAF7] px-6 py-12 text-center">
      <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-[#F0E7DC] text-[#8B5E3C]">
        <Icon size={27} strokeWidth={1.5} />
      </div>

      <h3 className="font-serif text-2xl text-[#211B16]">{title}</h3>

      <p className="mt-2 max-w-sm text-sm leading-6 text-[#8B8177]">
        {description}
      </p>

      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

// ============================================================
// STAT CARD
// ============================================================

function StatCard({ icon: Icon, label, value, note }) {
  return (
    <div className="group relative overflow-hidden rounded-2xl border border-[#E9E2D8] bg-white p-5 transition duration-300 hover:-translate-y-1 hover:border-[#C9AE91] hover:shadow-[0_15px_35px_rgba(53,39,25,0.07)] sm:p-6">
      <div className="absolute -right-5 -top-5 h-24 w-24 rounded-full bg-[#F8F3EC] transition-transform duration-500 group-hover:scale-125" />

      <div className="relative flex items-start justify-between gap-3">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#9A8D80]">
            {label}
          </p>

          <p className="mt-3 font-serif text-3xl font-medium tracking-tight text-[#211B16] sm:text-4xl">
            {value}
          </p>

          <p className="mt-2 text-xs text-[#A0968B]">{note}</p>
        </div>

        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F2EADF] text-[#8B5E3C]">
          <Icon size={20} strokeWidth={1.6} />
        </div>
      </div>
    </div>
  );
}

// ============================================================
// FORM FIELD
// ============================================================

function Field({ label, value, onChange, placeholder, type = "text" }) {
  return (
    <label className="block">
      <span className="mb-2 block text-[10px] font-bold uppercase tracking-[0.17em] text-[#76695D]">
        {label}
      </span>

      <input
        type={type}
        value={value ?? ""}
        onChange={onChange}
        placeholder={placeholder || `Enter ${label.toLowerCase()}`}
        className="w-full rounded-xl border border-[#E8E0D6] bg-[#FCFAF7] px-4 py-3.5 text-sm text-[#211B16] outline-none transition placeholder:text-[#B5AAA0] focus:border-[#A17C50] focus:bg-white focus:ring-4 focus:ring-[#A17C50]/10"
      />
    </label>
  );
}

// ============================================================
// ADDRESS CARD
// ============================================================

function AddressCard({ address, onEdit, onDelete, onSetDefault }) {
  return (
    <article className="group relative overflow-hidden rounded-2xl border border-[#E9E2D8] bg-white p-5 transition duration-300 hover:border-[#C9AE91] hover:shadow-[0_15px_35px_rgba(53,39,25,0.06)] sm:p-6">
      <div className="absolute right-0 top-0 h-24 w-24 rounded-bl-[70px] bg-[#FAF6F0] transition-all duration-300 group-hover:h-28 group-hover:w-28" />

      <div className="relative flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F1E9DE] text-[#8B5E3C]">
            <MapPin size={19} />
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-semibold text-[#211B16]">
                {address.label || "Address"}
              </h3>

              {address.isDefault && (
                <span className="rounded-full border border-[#D8C3A9] bg-[#F8F2E9] px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.13em] text-[#8B5E3C]">
                  Default
                </span>
              )}
            </div>

            <p className="mt-1 text-xs text-[#9A8D80]">Delivery address</p>
          </div>
        </div>

        <div className="relative flex items-center gap-1">
          <button
            type="button"
            onClick={onEdit}
            aria-label="Edit address"
            className="rounded-lg p-2 text-[#8B8177] transition hover:bg-[#F4EEE6] hover:text-[#6D452B]"
          >
            <Edit3 size={16} />
          </button>

          <button
            type="button"
            onClick={onDelete}
            aria-label="Delete address"
            className="rounded-lg p-2 text-[#A0968B] transition hover:bg-red-50 hover:text-red-600"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>

      <div className="relative mt-6 space-y-2.5 border-t border-[#F0EBE5] pt-5 text-sm text-[#6F655B]">
        <p className="font-semibold text-[#30271F]">{address.fullName}</p>
        <p>{address.line1}</p>
        {address.line2 && <p>{address.line2}</p>}

        <p>
          {[address.city, address.region, address.postalCode]
            .filter(Boolean)
            .join(", ")}
        </p>

        <p>{address.country}</p>

        {address.phone && (
          <p className="flex items-center gap-2 pt-1 text-xs text-[#918579]">
            <Phone size={13} />
            {address.phone}
          </p>
        )}
      </div>

      {!address.isDefault && (
        <button
          type="button"
          onClick={onSetDefault}
          className="relative mt-5 inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.16em] text-[#8B5E3C] transition hover:gap-3 hover:text-[#211B16]"
        >
          Make default <ArrowRight size={13} />
        </button>
      )}
    </article>
  );
}

// ============================================================
// ADDRESS MODAL
// ============================================================

function AddressModal({
  open,
  onClose,
  addressForm,
  setAddressForm,
  onSubmit,
  saving,
  editing,
}) {
  if (!open) return null;

  const updateField = (field, value) => {
    setAddressForm((previous) => ({ ...previous, [field]: value }));
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-[#17120E]/65 px-4 py-8 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="my-auto w-full max-w-2xl overflow-hidden rounded-3xl border border-white/20 bg-[#FCFAF7] shadow-2xl">
        <div className="relative overflow-hidden bg-[#211B16] px-6 py-7 text-white sm:px-9">
          <div className="absolute -right-12 -top-20 h-52 w-52 rounded-full border border-white/10" />
          <div className="absolute -right-3 -top-10 h-36 w-36 rounded-full border border-white/10" />

          <div className="relative flex items-start justify-between gap-4">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-[#C49A6C]">
                Your delivery details
              </p>

              <h3 className="mt-2 font-serif text-3xl">
                {editing ? "Edit address" : "Add a new address"}
              </h3>

              <p className="mt-2 text-sm text-white/55">
                Keep your delivery information up to date.
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-white/15 p-2.5 text-white/70 transition hover:bg-white/10 hover:text-white"
              aria-label="Close address form"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        <form onSubmit={onSubmit} className="space-y-5 p-6 sm:p-9">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field
              label="Address label"
              value={addressForm.label}
              onChange={(e) => updateField("label", e.target.value)}
              placeholder="Home, Office..."
            />

            <Field
              label="Full name"
              value={addressForm.fullName}
              onChange={(e) => updateField("fullName", e.target.value)}
            />

            <Field
              label="Phone number"
              value={addressForm.phone}
              onChange={(e) => updateField("phone", e.target.value)}
            />

            <Field
              label="Country"
              value={addressForm.country}
              onChange={(e) => updateField("country", e.target.value)}
            />

            <div className="sm:col-span-2">
              <Field
                label="Address line 1"
                value={addressForm.line1}
                onChange={(e) => updateField("line1", e.target.value)}
                placeholder="Street address"
              />
            </div>

            <div className="sm:col-span-2">
              <Field
                label="Address line 2 (optional)"
                value={addressForm.line2}
                onChange={(e) => updateField("line2", e.target.value)}
                placeholder="Apartment, suite, unit..."
              />
            </div>

            <Field
              label="City"
              value={addressForm.city}
              onChange={(e) => updateField("city", e.target.value)}
            />

            <Field
              label="Region / State"
              value={addressForm.region}
              onChange={(e) => updateField("region", e.target.value)}
            />

            <Field
              label="Postal code"
              value={addressForm.postalCode}
              onChange={(e) => updateField("postalCode", e.target.value)}
            />
          </div>

          <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-[#E9E2D8] bg-white px-4 py-3.5">
            <input
              type="checkbox"
              checked={Boolean(addressForm.isDefault)}
              onChange={(e) => updateField("isDefault", e.target.checked)}
              className="h-4 w-4 accent-[#8B5E3C]"
            />

            <span className="text-sm text-[#5F554B]">
              Set as my default delivery address
            </span>
          </label>

          <div className="flex flex-col-reverse gap-3 border-t border-[#EAE3DA] pt-5 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[#DED4C8] px-6 py-3 text-xs font-bold uppercase tracking-[0.13em] text-[#76695D] transition hover:bg-[#F4EEE6]"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#211B16] px-7 py-3 text-xs font-bold uppercase tracking-[0.13em] text-white transition hover:bg-[#493526] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? (
                <LoaderCircle size={16} className="animate-spin" />
              ) : (
                <Save size={15} />
              )}

              {editing ? "Save changes" : "Save address"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ============================================================
// ORDER DETAILS MODAL
// ============================================================

function OrderDetailsModal({
  order,
  loading,
  cancelling,
  onClose,
  onCancel,
}) {
  if (!order) return null;

  const items = getOrderItems(order);
  const address = getOrderAddress(order);
  const status = getOrderStatus(order.status);

  const addressName =
    address?.full_name ||
    address?.fullName ||
    address?.recipient_name ||
    address?.recipientName ||
    address?.name ||
    "";

  const subtotal = Number(
    order.items_price ??
      order.itemsPrice ??
      order.subtotal ??
      order.sub_total ??
      0
  );

  const shipping = Number(
    order.shipping_price ??
      order.shippingPrice ??
      order.shipping_cost ??
      0
  );

  const tax = Number(
    order.tax_price ??
      order.taxPrice ??
      order.tax ??
      0
  );

  const total = Number(getOrderTotal(order));

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center overflow-y-auto bg-[#17120E]/70 px-4 py-6 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="my-auto max-h-[92vh] w-full max-w-3xl overflow-hidden rounded-3xl border border-white/20 bg-[#FCFAF7] shadow-2xl">
        <div className="relative overflow-hidden bg-[#211B16] px-6 py-7 text-white sm:px-8">
          <div className="absolute -right-12 -top-20 h-52 w-52 rounded-full border border-white/10" />
          <div className="absolute -right-3 -top-10 h-36 w-36 rounded-full border border-white/10" />

          <div className="relative flex items-start justify-between gap-4">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#C49A6C]">
                Fernwood order details
              </p>

              <h2 className="mt-2 font-serif text-3xl">
                Order #{getOrderId(order)}
              </h2>

              <p className="mt-2 text-xs text-white/55">
                Placed on {formatDate(getOrderDate(order))}
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              disabled={cancelling}
              className="rounded-full border border-white/15 p-2.5 text-white/70 transition hover:bg-white/10 hover:text-white"
              aria-label="Close order details"
            >
              <X size={18} />
            </button>
          </div>

          <div className="relative mt-5 flex flex-wrap items-center gap-3">
            <span
              className={`inline-flex items-center gap-2 rounded-full border px-3 py-2 text-[10px] font-semibold ${status.className}`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${status.dot}`} />
              {status.label}
            </span>

            <span className="text-[10px] text-white/50">
              Order #{getOrderId(order)}
            </span>
          </div>
        </div>

        <div className="max-h-[calc(92vh-190px)] overflow-y-auto p-5 sm:p-8">
          {loading ? (
            <div className="flex min-h-[280px] flex-col items-center justify-center text-center">
              <LoaderCircle
                size={32}
                className="animate-spin text-[#8B5E3C]"
              />

              <p className="mt-4 font-serif text-xl text-[#211B16]">
                Loading your order.
              </p>

              <p className="mt-2 text-xs text-[#94877B]">
                Gathering your order information...
              </p>
            </div>
          ) : (
            <div className="space-y-7">
              <section>
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <p className="text-[9px] font-bold uppercase tracking-[0.22em] text-[#A17C50]">
                      Your selection
                    </p>

                    <h3 className="mt-1 font-serif text-2xl text-[#211B16]">
                      Ordered items
                    </h3>
                  </div>

                  <span className="rounded-full bg-[#F1E9DE] px-3 py-1.5 text-[10px] font-semibold text-[#805638]">
                    {items.length} {items.length === 1 ? "Item" : "Items"}
                  </span>
                </div>

                {items.length > 0 ? (
                  <div className="divide-y divide-[#EEE7DE] rounded-2xl border border-[#E9E2D8] bg-white px-4">
                    {items.map((item, index) => {
                      const image = getItemImage(item);
                      const quantity = getItemQuantity(item);
                      const price = getItemPrice(item);

                      return (
                        <div
                          key={item.id || item.product_id || index}
                          className="flex items-center gap-4 py-4"
                        >
                          <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#F5F0E9]">
                            {image ? (
                              <img
                                src={image}
                                alt={getItemName(item)}
                                className="h-full w-full object-cover"
                                onError={(event) => {
                                  event.currentTarget.style.display = "none";
                                }}
                              />
                            ) : (
                              <Package
                                size={25}
                                className="text-[#A17C50]"
                              />
                            )}
                          </div>

                          <div className="min-w-0 flex-1">
                            <h4 className="text-sm font-semibold text-[#30271F]">
                              {getItemName(item)}
                            </h4>

                            <p className="mt-1 text-xs text-[#96897D]">
                              Quantity: {quantity}
                            </p>

                            <p className="mt-2 text-xs text-[#8B5E3C]">
                              {formatPrice(price)} each
                            </p>
                          </div>

                          <p className="shrink-0 text-sm font-semibold text-[#30271F]">
                            {formatPrice(price * quantity)}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="rounded-xl border border-dashed border-[#DED3C6] bg-white p-6 text-center text-sm text-[#8B8177]">
                    Item information is not available for this order.
                  </div>
                )}
              </section>

              <section className="grid gap-5 sm:grid-cols-2">
                <div className="rounded-2xl border border-[#E9E2D8] bg-white p-5">
                  <div className="flex items-center gap-2 text-[#8B5E3C]">
                    <MapPin size={17} />

                    <p className="text-[10px] font-bold uppercase tracking-[0.16em]">
                      Delivery information
                    </p>
                  </div>

                  <div className="mt-4 space-y-2 text-sm text-[#766B60]">
                    {addressName && (
                      <p className="font-semibold text-[#30271F]">
                        {addressName}
                      </p>
                    )}

                    <p>
                      {address?.phone ||
                        address?.recipient_phone ||
                        address?.recipientPhone ||
                        ""}
                    </p>

                    <p>
                      {[
                        address?.address_line_1 ||
                          address?.addressLine1 ||
                          address?.line1 ||
                          address?.street,
                        address?.address_line_2 ||
                          address?.addressLine2 ||
                          address?.line2,
                        address?.city,
                        address?.region || address?.state,
                        address?.postal_code ||
                          address?.postalCode ||
                          address?.zip,
                        address?.country,
                      ]
                        .filter(Boolean)
                        .join(", ") || "Address information unavailable"}
                    </p>

                    {(address?.delivery_notes ||
                      address?.deliveryNotes) && (
                      <p className="border-t border-[#F0EBE5] pt-3 text-xs text-[#94877B]">
                        Delivery notes:{" "}
                        {address.delivery_notes || address.deliveryNotes}
                      </p>
                    )}
                  </div>
                </div>

                <div className="rounded-2xl border border-[#E9E2D8] bg-white p-5">
                  <div className="flex items-center gap-2 text-[#8B5E3C]">
                    <CreditCard size={17} />

                    <p className="text-[10px] font-bold uppercase tracking-[0.16em]">
                      Payment information
                    </p>
                  </div>

                  <p className="mt-4 text-sm font-semibold text-[#30271F]">
                    {getPaymentMethod(order)}
                  </p>

                  <p className="mt-2 text-xs leading-5 text-[#94877B]">
                    Payment details associated with this order.
                  </p>

                  {(order.payment_status || order.paymentStatus) && (
                    <p className="mt-3 text-xs text-[#766B60]">
                      Payment status:{" "}
                      {order.payment_status || order.paymentStatus}
                    </p>
                  )}

                  {(order.transaction_id || order.transactionId) && (
                    <p className="mt-2 break-all text-xs text-[#94877B]">
                      Transaction:{" "}
                      {order.transaction_id || order.transactionId}
                    </p>
                  )}
                </div>
              </section>

              <section className="rounded-2xl border border-[#E9E2D8] bg-white p-5 sm:p-6">
                <div className="mb-5 flex items-center gap-2">
                  <Wallet size={17} className="text-[#8B5E3C]" />

                  <h3 className="font-serif text-xl text-[#211B16]">
                    Order summary
                  </h3>
                </div>

                <div className="space-y-3 text-sm">
                  <div className="flex justify-between gap-4 text-[#81766B]">
                    <span>Subtotal</span>
                    <span>{formatPrice(subtotal)}</span>
                  </div>

                  <div className="flex justify-between gap-4 text-[#81766B]">
                    <span>Shipping</span>
                    <span>{formatPrice(shipping)}</span>
                  </div>

                  <div className="flex justify-between gap-4 text-[#81766B]">
                    <span>Tax</span>
                    <span>{formatPrice(tax)}</span>
                  </div>

                  <div className="flex justify-between gap-4 border-t border-[#EEE7DE] pt-4">
                    <span className="font-semibold text-[#30271F]">
                      Total
                    </span>

                    <span className="font-serif text-2xl font-semibold text-[#8B5E3C]">
                      {formatPrice(total)}
                    </span>
                  </div>
                </div>
              </section>

              {canCancelOrder(order.status) && (
                <div className="flex flex-col gap-4 rounded-2xl border border-amber-200 bg-amber-50 p-5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-3">
                    <AlertCircle
                      size={19}
                      className="mt-0.5 shrink-0 text-amber-700"
                    />

                    <div>
                      <p className="text-sm font-semibold text-amber-900">
                        Need to cancel this order?
                      </p>

                      <p className="mt-1 text-xs leading-5 text-amber-800/75">
                        This order is still eligible for cancellation.
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={onCancel}
                    disabled={cancelling}
                    className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-5 py-3 text-[10px] font-bold uppercase tracking-[0.13em] text-red-700 transition hover:bg-red-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {cancelling ? (
                      <LoaderCircle size={15} className="animate-spin" />
                    ) : (
                      <XCircle size={15} />
                    )}

                    Cancel order
                  </button>
                </div>
              )}

              {!canCancelOrder(order.status) && (
                <div className="flex items-start gap-3 rounded-xl bg-[#F5F0E9] p-4">
                  <Truck
                    size={18}
                    className="mt-0.5 shrink-0 text-[#8B5E3C]"
                  />

                  <p className="text-xs leading-5 text-[#766B60]">
                    This order is no longer eligible for cancellation. You can
                    continue checking its status from your order history.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ============================================================
// PRODUCT REVIEW MODAL - COMPACT, NO INTERNAL SCROLL
// ============================================================

function RateProductModal({
  open,
  order,
  products,
  selectedProductId,
  onSelectProduct,
  rating,
  setRating,
  comment,
  setComment,
  loading,
  saving,
  error,
  onClearError,
  onClose,
  onSubmit,
}) {
  if (!open) return null;

  const selectedProduct = products.find(
    (product) =>
      String(getEligibleProductId(product)) === String(selectedProductId)
  );

  const image = selectedProduct
    ? getEligibleProductImage(selectedProduct)
    : "";

  const existingReview = Boolean(selectedProduct?.review_id);

  return (
    <div
      className="fixed inset-0 z-[150] flex items-center justify-center bg-[#17120E]/75 px-3 py-3 backdrop-blur-md sm:px-5 sm:py-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !saving) onClose();
      }}
    >
      <div className="relative flex max-h-[calc(100dvh-24px)] w-full max-w-2xl flex-col overflow-hidden rounded-[26px] border border-white/30 bg-[#FCFAF7] shadow-[0_30px_100px_rgba(0,0,0,0.35)] sm:max-h-[calc(100dvh-40px)]">
        {/* Decorative top line */}
        <div className="h-1.5 shrink-0 bg-gradient-to-r from-[#8B5E3C] via-[#C49A6C] to-[#E5D2B9]" />

        {/* Modal header */}
        <div className="relative shrink-0 overflow-hidden bg-[#211B16] px-5 py-5 text-white sm:px-8 sm:py-6">
          <div className="pointer-events-none absolute -right-10 -top-24 h-56 w-56 rounded-full border border-white/[0.09]" />
          <div className="pointer-events-none absolute -right-1 -top-16 h-40 w-40 rounded-full border border-white/[0.08]" />
          <div className="pointer-events-none absolute bottom-0 right-0 h-36 w-36 bg-[radial-gradient(circle_at_bottom_right,rgba(196,154,108,0.2),transparent_70%)]" />

          <div className="relative flex items-center justify-between gap-4">
            <div className="flex min-w-0 items-center gap-3 sm:gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[#C49A6C]/40 bg-[#C49A6C]/10 text-[#D7B58E] sm:h-12 sm:w-12">
                <Star size={22} />
              </div>

              <div className="min-w-0">
                <p className="text-[9px] font-bold uppercase tracking-[0.25em] text-[#C49A6C] sm:text-[10px]">
                  The Fernwood experience
                </p>

                <h2 className="mt-1 truncate font-serif text-2xl sm:text-3xl">
                  Share your thoughts.
                </h2>

                <p className="mt-1 text-[11px] text-white/50 sm:text-xs">
                  {order
                    ? `Your experience with order #${getOrderId(order)}`
                    : "Your product review"}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/15 text-white/65 transition hover:border-white/40 hover:bg-white/10 hover:text-white disabled:opacity-50 sm:h-10 sm:w-10"
              aria-label="Close review form"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Modal content - no internal scrolling */}
        <div className="min-h-0 flex-1 overflow-hidden p-4 sm:p-7">
          {error && (
            <div className="mb-3 flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-red-700">
              <div className="flex min-w-0 items-center gap-2">
                <AlertCircle size={16} className="shrink-0" />
                <span>{error}</span>
              </div>

              <button
                type="button"
                onClick={onClearError}
                aria-label="Dismiss review error"
                className="shrink-0 rounded-md p-1 transition hover:bg-red-100"
              >
                <X size={14} />
              </button>
            </div>
          )}

          {loading ? (
            <div className="flex min-h-[280px] flex-col items-center justify-center text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F1E9DE]">
                <LoaderCircle
                  size={27}
                  className="animate-spin text-[#8B5E3C]"
                />
              </div>

              <p className="mt-4 font-serif text-xl text-[#211B16]">
                Preparing your review.
              </p>

              <p className="mt-1 text-xs text-[#94877B]">
                Finding your delivered purchases...
              </p>
            </div>
          ) : products.length === 0 ? (
            <div className="flex min-h-[270px] flex-col items-center justify-center px-3 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#F1E9DE] text-[#8B5E3C]">
                <Package size={28} strokeWidth={1.5} />
              </div>

              <h3 className="mt-4 font-serif text-2xl text-[#211B16]">
                No products available to review.
              </h3>

              <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-[#8B8177]">
                We couldn't find eligible products for this order. Only
                products from delivered purchases can be reviewed.
              </p>

              <button
                type="button"
                onClick={onClose}
                className="mt-5 rounded-xl bg-[#211B16] px-7 py-3 text-[10px] font-bold uppercase tracking-[0.15em] text-white transition hover:bg-[#493526]"
              >
                Close window
              </button>
            </div>
          ) : (
            <form
              onSubmit={onSubmit}
              className="flex h-full flex-col justify-between gap-3 sm:gap-4"
            >
              <div className="space-y-3 sm:space-y-4">
                {/* Product selector */}
                {products.length > 1 && (
                  <label className="block">
                    <span className="mb-1.5 block text-[9px] font-bold uppercase tracking-[0.18em] text-[#8B5E3C]">
                      Choose a purchased product
                    </span>

                    <select
                      value={selectedProductId || ""}
                      onChange={(event) =>
                        onSelectProduct(event.target.value)
                      }
                      className="w-full rounded-xl border border-[#E5DACE] bg-white px-3.5 py-2.5 text-sm font-medium text-[#30271F] outline-none transition focus:border-[#A17C50] focus:ring-4 focus:ring-[#A17C50]/10"
                    >
                      {products.map((product) => (
                        <option
                          key={getEligibleProductId(product)}
                          value={getEligibleProductId(product)}
                        >
                          {getEligibleProductName(product)}
                          {product.review_id ? " (Edit review)" : ""}
                        </option>
                      ))}
                    </select>
                  </label>
                )}

                {/* Product card */}
                {selectedProduct && (
                  <div className="flex items-center gap-3 rounded-2xl border border-[#E9E2D8] bg-white p-3 sm:gap-4 sm:p-4">
                    <div className="relative flex h-[66px] w-[66px] shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#F3ECE2] sm:h-[76px] sm:w-[76px]">
                      {image ? (
                        <img
                          src={image}
                          alt={getEligibleProductName(selectedProduct)}
                          className="h-full w-full object-cover"
                          onError={(event) => {
                            event.currentTarget.style.display = "none";
                          }}
                        />
                      ) : (
                        <Package
                          size={25}
                          className="text-[#A17C50]"
                        />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-[9px] font-bold uppercase tracking-[0.17em] text-[#A17C50]">
                        Your purchased piece
                      </p>

                      <h3 className="mt-1 truncate font-serif text-lg text-[#211B16] sm:text-xl">
                        {getEligibleProductName(selectedProduct)}
                      </h3>

                      <div className="mt-1.5 flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#F3ECE2] px-2.5 py-1 text-[9px] font-semibold text-[#805638]">
                          <CheckCircle2 size={11} />
                          Verified purchase
                        </span>

                        {existingReview && (
                          <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[9px] font-semibold text-emerald-700">
                            Editing review
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* Star rating */}
                <div className="rounded-2xl border border-[#E9E2D8] bg-[#F8F4EE] px-4 py-3 sm:px-5 sm:py-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-[9px] font-bold uppercase tracking-[0.17em] text-[#8B5E3C]">
                        Your rating
                      </p>

                      <p className="mt-1 font-serif text-lg text-[#30271F]">
                        How was your experience?
                      </p>
                    </div>

                    <div className="rounded-full border border-[#E4D5C3] bg-white px-3 py-1.5">
                      <span className="font-serif text-lg font-semibold text-[#8B5E3C]">
                        {rating}
                      </span>
                      <span className="ml-1 text-[10px] text-[#A0968B]">
                        / 5
                      </span>
                    </div>
                  </div>

                  <div className="mt-2 flex items-center gap-1.5 sm:gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        aria-label={`Rate ${star} out of 5`}
                        aria-pressed={star <= rating}
                        className="flex h-9 w-9 items-center justify-center rounded-lg transition duration-200 hover:scale-110 hover:bg-white focus:outline-none focus:ring-2 focus:ring-[#A17C50]/40 sm:h-10 sm:w-10"
                      >
                        <Star
                          size={25}
                          strokeWidth={1.7}
                          className={
                            star <= rating
                              ? "fill-[#C49A6C] text-[#C49A6C]"
                              : "text-[#D8CFC4]"
                          }
                        />
                      </button>
                    ))}

                    <span className="ml-2 text-[10px] font-semibold text-[#8B8177]">
                      {rating === 5
                        ? "Excellent"
                        : rating === 4
                          ? "Very good"
                          : rating === 3
                            ? "Good"
                            : rating === 2
                              ? "Fair"
                              : "Needs improvement"}
                    </span>
                  </div>
                </div>

                {/* Comment */}
                <label className="block">
                  <span className="mb-1.5 flex items-center justify-between gap-3">
                    <span className="text-[9px] font-bold uppercase tracking-[0.17em] text-[#8B5E3C]">
                      Your review
                    </span>

                    <span className="text-[9px] text-[#A0968B]">
                      {comment.length}/2000
                    </span>
                  </span>

                  <textarea
                    value={comment}
                    onChange={(event) => setComment(event.target.value)}
                    rows={3}
                    maxLength={2000}
                    required
                    placeholder="What did you love about this piece? Share your experience..."
                    className="block w-full resize-none rounded-xl border border-[#E5DACE] bg-white px-4 py-3 text-sm leading-5 text-[#30271F] outline-none transition placeholder:text-[#B5AAA0] focus:border-[#A17C50] focus:ring-4 focus:ring-[#A17C50]/10"
                  />
                </label>
              </div>

              {/* Footer actions */}
              <div className="flex flex-col-reverse gap-2 border-t border-[#EAE3DA] pt-3 sm:flex-row sm:items-center sm:justify-between sm:pt-4">
                <p className="hidden text-[10px] text-[#A0968B] sm:block">
                  Thank you for choosing Fernwood.
                </p>

                <div className="flex flex-col-reverse gap-2 sm:flex-row">
                  <button
                    type="button"
                    onClick={onClose}
                    disabled={saving}
                    className="rounded-xl border border-[#DED4C8] px-5 py-3 text-[10px] font-bold uppercase tracking-[0.13em] text-[#76695D] transition hover:border-[#C9AE91] hover:bg-[#F4EEE6] disabled:opacity-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={saving || !selectedProduct}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#8B5E3C] px-6 py-3 text-[10px] font-bold uppercase tracking-[0.14em] text-white shadow-[0_6px_16px_rgba(139,94,60,0.2)] transition hover:-translate-y-0.5 hover:bg-[#211B16] hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {saving ? (
                      <LoaderCircle size={15} className="animate-spin" />
                    ) : (
                      <Star size={14} />
                    )}

                    {existingReview ? "Update review" : "Submit review"}
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

// ============================================================
// PROFILE PAGE
// ============================================================

export default function Profile() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("overview");
  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingAddress, setSavingAddress] = useState(false);

  const [profile, setProfile] = useState(null);

  const [profileForm, setProfileForm] = useState({
    first_name: "",
    last_name: "",
    email: "",
    phone: "",
  });

  const [addresses, setAddresses] = useState([]);
  const [orders, setOrders] = useState([]);

  const [selectedOrder, setSelectedOrder] = useState(null);
  const [loadingOrderDetails, setLoadingOrderDetails] = useState(false);
  const [cancellingOrder, setCancellingOrder] = useState(false);

  const [addressModalOpen, setAddressModalOpen] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState(null);
  const [addressForm, setAddressForm] = useState({ ...emptyAddress });

  // Review modal state
  const [rateModalOpen, setRateModalOpen] = useState(false);
  const [rateOrder, setRateOrder] = useState(null);
  const [rateProducts, setRateProducts] = useState([]);
  const [selectedReviewProductId, setSelectedReviewProductId] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [loadingEligibleProducts, setLoadingEligibleProducts] = useState(false);
  const [savingReview, setSavingReview] = useState(false);
  const [reviewError, setReviewError] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const showSuccess = (message) => {
    setError("");
    setSuccess(message);
  };

  const showError = (message) => {
    setSuccess("");
    setError(message);
  };

  // ============================================================
  // LOAD PROFILE, ADDRESSES AND ORDERS
  // ============================================================

  const loadPageData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const results = await Promise.allSettled([
        getCustomerProfile(),
        getCustomerAddresses(),
        getCustomerOrders(),
      ]);

      const profileResult = results[0];
      const addressResult = results[1];
      const orderResult = results[2];

      if (profileResult.status === "rejected") {
        throw profileResult.reason;
      }

      const profileResponse = profileResult.value;

      const customer =
        profileResponse?.customer ||
        profileResponse?.data?.customer ||
        profileResponse?.data ||
        profileResponse;

      setProfile(customer);

      setProfileForm({
        first_name: customer?.first_name || "",
        last_name: customer?.last_name || "",
        email: customer?.email || "",
        phone: customer?.address_phone || customer?.phone || "",
      });

      if (addressResult.status === "fulfilled") {
        const addressResponse = addressResult.value;

        const addressList =
          addressResponse?.addresses ||
          addressResponse?.data?.addresses ||
          addressResponse?.data ||
          addressResponse ||
          [];

        setAddresses(
          Array.isArray(addressList)
            ? addressList.map(normalizeAddress)
            : []
        );
      } else {
        setAddresses([]);
      }

      if (orderResult.status === "fulfilled") {
        const orderResponse = orderResult.value;

        const orderList =
          orderResponse?.orders ||
          orderResponse?.data?.orders ||
          orderResponse?.data ||
          orderResponse ||
          [];

        setOrders(Array.isArray(orderList) ? orderList : []);
      } else {
        setOrders([]);
      }
    } catch (err) {
      console.error("Load profile error:", err);

      setError(
        err?.response?.data?.message ||
          err?.message ||
          "We couldn't load your profile. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPageData();
  }, [loadPageData]);

  // ============================================================
  // DERIVED PROFILE DATA
  // ============================================================

  const fullName = useMemo(() => {
    const first = profileForm.first_name?.trim();
    const last = profileForm.last_name?.trim();

    return [first, last].filter(Boolean).join(" ") || "Fernwood customer";
  }, [profileForm.first_name, profileForm.last_name]);

  const initials = useMemo(
    () => getInitials(profileForm.first_name, profileForm.last_name),
    [profileForm.first_name, profileForm.last_name]
  );

  const totalSpent = useMemo(
    () =>
      orders.reduce(
        (total, order) => total + Number(getOrderTotal(order) || 0),
        0
      ),
    [orders]
  );

  const pendingOrders = useMemo(
    () =>
      orders.filter(
        (order) =>
          !["delivered", "completed", "cancelled", "canceled"].includes(
            String(order.status || "").toLowerCase()
          )
      ).length,
    [orders]
  );

  const defaultAddress = useMemo(
    () => addresses.find((address) => address.isDefault) || addresses[0],
    [addresses]
  );

  const recentOrders = useMemo(
    () =>
      [...orders]
        .sort(
          (a, b) =>
            new Date(getOrderDate(b) || 0) -
            new Date(getOrderDate(a) || 0)
        )
        .slice(0, 4),
    [orders]
  );

  // ============================================================
  // PROFILE HANDLERS
  // ============================================================

  const handleProfileChange = (field, value) => {
    setProfileForm((previous) => ({ ...previous, [field]: value }));
  };

  const handleProfileSubmit = async (event) => {
    event.preventDefault();

    setSavingProfile(true);
    setError("");
    setSuccess("");

    try {
      const response = await updateCustomerProfile(profileForm);

      const updatedCustomer =
        response?.customer ||
        response?.data?.customer ||
        response?.data ||
        response;

      setProfile((previous) => ({
        ...previous,
        ...(updatedCustomer && typeof updatedCustomer === "object"
          ? updatedCustomer
          : {}),
        ...profileForm,
      }));

      const storedUser = localStorage.getItem("fernwood_user");

      if (storedUser) {
        try {
          const parsedUser = JSON.parse(storedUser);

          localStorage.setItem(
            "fernwood_user",
            JSON.stringify({
              ...parsedUser,
              ...(updatedCustomer && typeof updatedCustomer === "object"
                ? updatedCustomer
                : {}),
              ...profileForm,
            })
          );
        } catch (storageError) {
          console.warn("Could not update stored user:", storageError);
        }
      }

      showSuccess("Your personal information has been updated.");
    } catch (err) {
      console.error("Update profile error:", err);

      showError(
        err?.response?.data?.message ||
          err?.message ||
          "We couldn't update your information. Please try again."
      );
    } finally {
      setSavingProfile(false);
    }
  };

  // ============================================================
  // ADDRESS HANDLERS
  // ============================================================

  const openAddAddress = () => {
    setEditingAddressId(null);
    setAddressForm({ ...emptyAddress });
    setAddressModalOpen(true);
  };

  const openEditAddress = (address) => {
    setEditingAddressId(address.id);
    setAddressForm(normalizeAddress(address));
    setAddressModalOpen(true);
  };

  const closeAddressModal = () => {
    if (savingAddress) return;

    setAddressModalOpen(false);
    setEditingAddressId(null);
    setAddressForm({ ...emptyAddress });
  };

  const handleAddressSubmit = async (event) => {
    event.preventDefault();

    setSavingAddress(true);
    setError("");
    setSuccess("");

    const payload = {
      ...addressForm,
      fullName: addressForm.fullName,
      postalCode: addressForm.postalCode,
      isDefault: Boolean(addressForm.isDefault),
    };

    try {
      if (editingAddressId) {
        await updateCustomerAddress(editingAddressId, payload);
      } else {
        await createCustomerAddress(payload);
      }

      const response = await getCustomerAddresses();

      const addressList =
        response?.addresses ||
        response?.data?.addresses ||
        response?.data ||
        response ||
        [];

      setAddresses(
        Array.isArray(addressList)
          ? addressList.map(normalizeAddress)
          : []
      );

      setAddressModalOpen(false);
      setEditingAddressId(null);
      setAddressForm({ ...emptyAddress });

      showSuccess(
        editingAddressId
          ? "Your address has been updated."
          : "Your new address has been saved."
      );
    } catch (err) {
      console.error("Save address error:", err);

      showError(
        err?.response?.data?.message ||
          err?.message ||
          "We couldn't save this address. Please try again."
      );
    } finally {
      setSavingAddress(false);
    }
  };

  const handleDeleteAddress = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this address?"
    );

    if (!confirmed) return;

    try {
      await deleteCustomerAddress(id);

      setAddresses((previous) =>
        previous.filter((address) => address.id !== id)
      );

      showSuccess("The address has been removed.");
    } catch (err) {
      console.error("Delete address error:", err);

      showError(
        err?.response?.data?.message ||
          err?.message ||
          "We couldn't delete this address. Please try again."
      );
    }
  };

  const handleSetDefaultAddress = async (id) => {
    try {
      await setDefaultCustomerAddress(id);

      const response = await getCustomerAddresses();

      const addressList =
        response?.addresses ||
        response?.data?.addresses ||
        response?.data ||
        response ||
        [];

      setAddresses(
        Array.isArray(addressList)
          ? addressList.map(normalizeAddress)
          : []
      );

      showSuccess("Your default delivery address has been changed.");
    } catch (err) {
      console.error("Set default address error:", err);

      showError(
        err?.response?.data?.message ||
          err?.message ||
          "We couldn't change your default address. Please try again."
      );
    }
  };

  // ============================================================
  // ORDER HANDLERS
  // ============================================================

  const openOrderDetails = async (order) => {
    const orderId = getOrderDatabaseId(order);

    if (!orderId) {
      showError("We couldn't identify this order.");
      return;
    }

    setError("");
    setSuccess("");
    setLoadingOrderDetails(true);
    setSelectedOrder({ ...order, _loading: true });

    try {
      const response = await getOrderById(orderId);

      const detailedOrder =
        response?.order ||
        response?.data?.order ||
        response?.data ||
        response;

      setSelectedOrder(detailedOrder);
    } catch (err) {
      console.error("Load order details error:", err);

      setSelectedOrder(null);

      showError(
        err?.response?.data?.message ||
          err?.message ||
          "We couldn't load this order's details."
      );
    } finally {
      setLoadingOrderDetails(false);
    }
  };

  const closeOrderDetails = () => {
    if (cancellingOrder) return;

    setSelectedOrder(null);
  };

  const handleCancelOrder = async () => {
    if (!selectedOrder) return;

    const orderId = getOrderDatabaseId(selectedOrder);

    if (!orderId) {
      showError("We couldn't identify this order.");
      return;
    }

    if (!canCancelOrder(selectedOrder.status)) {
      showError("This order can no longer be cancelled.");
      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to cancel this order?"
    );

    if (!confirmed) return;

    setCancellingOrder(true);

    try {
      await cancelOrder(orderId);

      setOrders((previous) =>
        previous.map((order) =>
          Number(getOrderDatabaseId(order)) === Number(orderId)
            ? { ...order, status: "Cancelled" }
            : order
        )
      );

      setSelectedOrder((previous) =>
        previous ? { ...previous, status: "Cancelled" } : null
      );

      showSuccess("Your order has been cancelled successfully.");
    } catch (err) {
      console.error("Cancel order error:", err);

      showError(
        err?.response?.data?.message ||
          err?.message ||
          "We couldn't cancel this order. Please try again."
      );
    } finally {
      setCancellingOrder(false);
    }
  };

  // ============================================================
  // PRODUCT REVIEW HANDLERS
  // ============================================================

  const openRateOrder = async (order) => {
    const orderId = getOrderDatabaseId(order);

    if (!orderId) {
      showError("We couldn't identify this order.");
      return;
    }

    setError("");
    setSuccess("");
    setReviewError("");

    setRateOrder(order);
    setRateProducts([]);
    setSelectedReviewProductId("");
    setReviewRating(5);
    setReviewComment("");
    setRateModalOpen(true);
    setLoadingEligibleProducts(true);

    try {
      const response = await getEligibleProducts();

      const eligibleProducts =
        response?.products ||
        response?.data?.products ||
        [];

      const matchingProducts = eligibleProducts.filter(
        (product) =>
          String(product.order_id ?? product.orderId) === String(orderId)
      );

      setRateProducts(matchingProducts);

      if (matchingProducts.length > 0) {
        const firstProduct = matchingProducts[0];

        setSelectedReviewProductId(
          String(getEligibleProductId(firstProduct))
        );

        setReviewRating(Number(firstProduct.rating) || 5);
        setReviewComment(firstProduct.comment || "");
      }
    } catch (err) {
      console.error("Load eligible review products error:", err);

      setRateProducts([]);

      setReviewError(
        err?.response?.data?.message ||
          err?.message ||
          "We couldn't load products available for review."
      );
    } finally {
      setLoadingEligibleProducts(false);
    }
  };

  const handleSelectReviewProduct = (productId) => {
    setSelectedReviewProductId(String(productId));
    setReviewError("");

    const product = rateProducts.find(
      (item) =>
        String(getEligibleProductId(item)) === String(productId)
    );

    setReviewRating(Number(product?.rating) || 5);
    setReviewComment(product?.comment || "");
  };

  const closeRateModal = () => {
    if (savingReview) return;

    setRateModalOpen(false);
    setRateOrder(null);
    setRateProducts([]);
    setSelectedReviewProductId("");
    setReviewRating(5);
    setReviewComment("");
    setReviewError("");
  };

  const handleReviewSubmit = async (event) => {
    event.preventDefault();
    setReviewError("");

    const selectedProduct = rateProducts.find(
      (product) =>
        String(getEligibleProductId(product)) ===
        String(selectedReviewProductId)
    );

    if (!selectedProduct) {
      setReviewError("Please select a product to review.");
      return;
    }

    if (!reviewComment.trim()) {
      setReviewError("Please enter a comment for your review.");
      return;
    }

    if (
      !Number.isInteger(Number(reviewRating)) ||
      reviewRating < 1 ||
      reviewRating > 5
    ) {
      setReviewError("Please select a rating between 1 and 5 stars.");
      return;
    }

    const productId = getEligibleProductId(selectedProduct);

    if (!productId) {
      setReviewError("We couldn't identify this product.");
      return;
    }

    setSavingReview(true);

    try {
      const reviewData = {
        rating: Number(reviewRating),
        comment: reviewComment.trim(),
      };

      if (selectedProduct.review_id) {
        await updateReview(selectedProduct.review_id, reviewData);
      } else {
        await createReview(productId, reviewData);
      }

      setRateModalOpen(false);
      setRateOrder(null);
      setRateProducts([]);
      setSelectedReviewProductId("");
      setReviewRating(5);
      setReviewComment("");
      setReviewError("");

      showSuccess(
        selectedProduct.review_id
          ? "Your product review has been updated successfully."
          : "Thank you! Your product review has been submitted."
      );
    } catch (err) {
      console.error("Submit product review error:", err);

      setReviewError(
        err?.response?.data?.message ||
          err?.message ||
          "We couldn't submit your review. Please try again."
      );
    } finally {
      setSavingReview(false);
    }
  };

  // ============================================================
  // LOGOUT AND NAVIGATION
  // ============================================================

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login");
    } catch (err) {
      console.error("Logout error:", err);
      navigate("/login");
    }
  };

  const changeTab = (tab) => {
    setActiveTab(tab);
    setError("");
    setSuccess("");

    const contentPanel = document.getElementById("profile-content-scroll");

    if (contentPanel) {
      contentPanel.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  // ============================================================
  // OVERVIEW
  // ============================================================

  const renderOverview = () => (
    <div className="space-y-9">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={ShoppingBag}
          label="Total orders"
          value={orders.length}
          note="Your shopping history"
        />

        <StatCard
          icon={Clock3}
          label="In progress"
          value={pendingOrders}
          note="Orders still on their way"
        />

        <StatCard
          icon={Wallet}
          label="Total spent"
          value={formatPrice(totalSpent)}
          note="Across your orders"
        />

        <StatCard
          icon={MapPin}
          label="Saved addresses"
          value={addresses.length}
          note="Your delivery destinations"
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.35fr_0.85fr]">
        <section className="overflow-hidden rounded-2xl border border-[#E9E2D8] bg-white">
          <div className="flex items-center justify-between gap-4 border-b border-[#EFE9E1] px-5 py-5 sm:px-7">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#A17C50]">
                Latest activity
              </p>

              <h3 className="mt-1 font-serif text-2xl text-[#211B16]">
                Recent orders
              </h3>
            </div>

            <button
              type="button"
              onClick={() => changeTab("orders")}
              className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.13em] text-[#8B5E3C] transition hover:gap-3"
            >
              View all <ArrowUpRight size={14} />
            </button>
          </div>

          {recentOrders.length > 0 ? (
            <div className="divide-y divide-[#F0EBE5]">
              {recentOrders.map((order, index) => {
                const status = getOrderStatus(order.status);

                return (
                  <div
                    key={getOrderDatabaseId(order) || index}
                    className="flex flex-col gap-4 px-5 py-5 transition hover:bg-[#FCFAF7] sm:flex-row sm:items-center sm:justify-between sm:px-7"
                  >
                    <div className="flex items-center gap-4">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F3ECE2] text-[#8B5E3C]">
                        <Package size={19} />
                      </div>

                      <div>
                        <p className="text-sm font-semibold text-[#30271F]">
                          Order #{getOrderId(order)}
                        </p>

                        <p className="mt-1 text-xs text-[#9A8D80]">
                          {formatDate(getOrderDate(order))}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-4 sm:justify-end">
                      <p className="text-sm font-semibold text-[#30271F]">
                        {formatPrice(getOrderTotal(order))}
                      </p>

                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[10px] font-semibold ${status.className}`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${status.dot}`}
                        />
                        {status.label}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="px-5 py-10 text-center sm:px-7">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#F4EEE6] text-[#8B5E3C]">
                <ShoppingBag size={23} />
              </div>

              <h4 className="font-serif text-xl text-[#211B16]">
                Your story starts here.
              </h4>

              <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-[#94877B]">
                You haven't placed an order yet. Explore the collection and
                discover pieces made for your home.
              </p>

              <Link
                to="/products"
                className="mt-5 inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.15em] text-[#8B5E3C] hover:text-[#211B16]"
              >
                Explore the collection <ArrowRight size={14} />
              </Link>
            </div>
          )}
        </section>

        <section className="relative flex min-h-[300px] flex-col justify-between overflow-hidden rounded-2xl bg-[#211B16] p-7 text-white sm:p-8">
          <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full border border-white/[0.08]" />
          <div className="absolute -right-5 -top-5 h-44 w-44 rounded-full border border-white/[0.08]" />
          <div className="absolute bottom-0 right-0 h-44 w-44 bg-[radial-gradient(circle_at_bottom_right,rgba(196,154,108,0.22),transparent_70%)]" />

          <div className="relative">
            <div className="mb-6 flex h-11 w-11 items-center justify-center rounded-full border border-[#C49A6C]/40 text-[#D7B58E]">
              <ShieldCheck size={20} />
            </div>

            <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#C49A6C]">
              The Fernwood experience
            </p>

            <h3 className="mt-3 max-w-xs font-serif text-3xl leading-tight sm:text-[2.1rem]">
              Thoughtful details. A home that feels like yours.
            </h3>

            <p className="mt-3 max-w-sm text-sm leading-6 text-white/55">
              Keep your account information current for a smoother shopping
              and delivery experience.
            </p>
          </div>

          <button
            type="button"
            onClick={() => changeTab("personal")}
            className="relative mt-8 inline-flex w-fit items-center gap-3 rounded-full border border-[#C49A6C]/50 px-5 py-3 text-[10px] font-bold uppercase tracking-[0.15em] text-[#E6D1B8] transition hover:bg-[#C49A6C] hover:text-[#211B16]"
          >
            Review your details <ArrowUpRight size={14} />
          </button>
        </section>
      </div>

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#E9E2D8] bg-white p-6 sm:p-7">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#A17C50]">
                Your information
              </p>

              <h3 className="mt-1 font-serif text-2xl text-[#211B16]">
                Personal details
              </h3>
            </div>

            <button
              type="button"
              onClick={() => changeTab("personal")}
              className="rounded-full border border-[#E9E2D8] p-2.5 text-[#8B5E3C] transition hover:bg-[#F5EFE7]"
              aria-label="Edit personal details"
            >
              <Edit3 size={16} />
            </button>
          </div>

          <div className="mt-6 space-y-4">
            <div className="flex items-center gap-3">
              <User size={16} className="text-[#A17C50]" />

              <div>
                <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-[#A0968B]">
                  Full name
                </p>

                <p className="mt-1 text-sm font-medium text-[#30271F]">
                  {fullName}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Mail size={16} className="text-[#A17C50]" />

              <div>
                <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-[#A0968B]">
                  Email address
                </p>

                <p className="mt-1 text-sm font-medium text-[#30271F]">
                  {profileForm.email || "Not provided"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Phone size={16} className="text-[#A17C50]" />

              <div>
                <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-[#A0968B]">
                  Phone number
                </p>

                <p className="mt-1 text-sm font-medium text-[#30271F]">
                  {profileForm.phone || "Not provided"}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-[#E9E2D8] bg-white p-6 sm:p-7">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#A17C50]">
                Ready when you are
              </p>

              <h3 className="mt-1 font-serif text-2xl text-[#211B16]">
                Default address
              </h3>
            </div>

            <button
              type="button"
              onClick={() => changeTab("addresses")}
              className="rounded-full border border-[#E9E2D8] p-2.5 text-[#8B5E3C] transition hover:bg-[#F5EFE7]"
              aria-label="View addresses"
            >
              <ArrowUpRight size={17} />
            </button>
          </div>

          {defaultAddress ? (
            <div className="mt-6 rounded-xl bg-[#F8F4EE] p-5">
              <div className="flex items-center gap-2 text-[#8B5E3C]">
                <MapPin size={16} />

                <span className="text-[10px] font-bold uppercase tracking-[0.16em]">
                  {defaultAddress.label || "Saved address"}
                </span>
              </div>

              <p className="mt-3 text-sm font-semibold text-[#30271F]">
                {defaultAddress.fullName}
              </p>

              <p className="mt-1 text-sm leading-6 text-[#84786C]">
                {[
                  defaultAddress.line1,
                  defaultAddress.line2,
                  defaultAddress.city,
                  defaultAddress.region,
                  defaultAddress.postalCode,
                  defaultAddress.country,
                ]
                  .filter(Boolean)
                  .join(", ")}
              </p>

              {defaultAddress.phone && (
                <p className="mt-3 text-xs text-[#94877B]">
                  {defaultAddress.phone}
                </p>
              )}
            </div>
          ) : (
            <div className="mt-6 rounded-xl bg-[#F8F4EE] px-5 py-7 text-center">
              <MapPin className="mx-auto text-[#A17C50]" size={23} />

              <p className="mt-3 text-sm font-medium text-[#30271F]">
                No saved address yet
              </p>

              <button
                type="button"
                onClick={openAddAddress}
                className="mt-3 text-[10px] font-bold uppercase tracking-[0.14em] text-[#8B5E3C] hover:text-[#211B16]"
              >
                Add an address
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );

  // ============================================================
  // PERSONAL INFORMATION
  // ============================================================

  const renderPersonal = () => (
    <div>
      <SectionHeading
        eyebrow="A little about you"
        title="Personal information."
        description="Manage the details connected to your Fernwood account."
      />

      <div className="overflow-hidden rounded-2xl border border-[#E9E2D8] bg-white">
        <div className="relative overflow-hidden bg-[#211B16] px-6 py-8 text-white sm:px-9 sm:py-10">
          <div className="absolute -right-10 -top-24 h-64 w-64 rounded-full border border-white/[0.08]" />
          <div className="absolute -right-2 -top-14 h-44 w-44 rounded-full border border-white/[0.08]" />

          <div className="relative flex flex-col items-start gap-5 sm:flex-row sm:items-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-full border border-[#D7B58E]/40 bg-[#A17C50]/20 font-serif text-3xl text-[#E8D4BD] shadow-inner">
              {initials}
            </div>

            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#C49A6C]">
                Your account profile
              </p>

              <h3 className="mt-1 font-serif text-3xl">{fullName}</h3>

              <p className="mt-1 text-sm text-white/55">
                {profileForm.email || "Your Fernwood account"}
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={handleProfileSubmit} className="p-6 sm:p-9">
          <div className="mb-7">
            <h3 className="font-serif text-2xl text-[#211B16]">
              Your details
            </h3>

            <p className="mt-1 text-sm text-[#94877B]">
              Make sure your contact information is correct.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <Field
              label="First name"
              value={profileForm.first_name}
              onChange={(e) =>
                handleProfileChange("first_name", e.target.value)
              }
            />

            <Field
              label="Last name"
              value={profileForm.last_name}
              onChange={(e) =>
                handleProfileChange("last_name", e.target.value)
              }
            />

            <Field
              label="Email address"
              type="email"
              value={profileForm.email}
              onChange={(e) => handleProfileChange("email", e.target.value)}
            />

            <Field
              label="Phone number"
              type="tel"
              value={profileForm.phone}
              onChange={(e) => handleProfileChange("phone", e.target.value)}
            />
          </div>

          <div className="mt-8 flex flex-col gap-4 border-t border-[#F0EBE5] pt-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="max-w-md text-xs leading-5 text-[#A0968B]">
              Your information is used to help manage your account and keep
              your orders and deliveries up to date.
            </p>

            <button
              type="submit"
              disabled={savingProfile}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#211B16] px-7 py-3.5 text-[10px] font-bold uppercase tracking-[0.16em] text-white transition hover:bg-[#493526] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {savingProfile ? (
                <LoaderCircle size={16} className="animate-spin" />
              ) : (
                <Save size={15} />
              )}

              Save changes
            </button>
          </div>
        </form>
      </div>

      <div className="mt-6 flex items-start gap-4 rounded-2xl border border-[#E9E2D8] bg-[#F8F4EE] p-5 sm:p-6">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-[#8B5E3C]">
          <ShieldCheck size={19} />
        </div>

        <div>
          <h4 className="text-sm font-semibold text-[#30271F]">
            Your account security
          </h4>

          <p className="mt-1 text-xs leading-5 text-[#8F8377]">
            Keep your email address and phone number current so your account
            information remains accurate.
          </p>
        </div>
      </div>
    </div>
  );

  // ============================================================
  // ADDRESSES
  // ============================================================

  const renderAddresses = () => (
    <div>
      <SectionHeading
        eyebrow="Where should we deliver?"
        title="My addresses."
        description="Save the places you love receiving your Fernwood pieces."
        action={
          <button
            type="button"
            onClick={openAddAddress}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#211B16] px-5 py-3 text-[10px] font-bold uppercase tracking-[0.14em] text-white transition hover:bg-[#493526]"
          >
            <Plus size={15} /> Add address
          </button>
        }
      />

      {addresses.length > 0 ? (
        <>
          <div className="mb-6 flex items-center gap-3 rounded-xl border border-[#E9E2D8] bg-[#F8F4EE] px-4 py-3.5">
            <CheckCircle2 size={17} className="shrink-0 text-[#A17C50]" />

            <p className="text-xs leading-5 text-[#776B5F]">
              Your saved addresses make it easier to manage your delivery
              details at checkout.
            </p>
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            {addresses.map((address) => (
              <AddressCard
                key={address.id}
                address={address}
                onEdit={() => openEditAddress(address)}
                onDelete={() => handleDeleteAddress(address.id)}
                onSetDefault={() => handleSetDefaultAddress(address.id)}
              />
            ))}
          </div>
        </>
      ) : (
        <EmptyState
          icon={MapPin}
          title="A place for your next delivery."
          description="You haven't saved an address yet. Add your first address to make future deliveries easier."
          action={
            <button
              type="button"
              onClick={openAddAddress}
              className="inline-flex items-center gap-2 rounded-xl bg-[#211B16] px-6 py-3 text-[10px] font-bold uppercase tracking-[0.14em] text-white transition hover:bg-[#493526]"
            >
              <Plus size={15} /> Add your first address
            </button>
          }
        />
      )}
    </div>
  );

  // ============================================================
  // ORDERS
  // ============================================================

  const renderOrders = () => {
    const sortedOrders = [...orders].sort(
      (a, b) =>
        new Date(getOrderDate(b) || 0) -
        new Date(getOrderDate(a) || 0)
    );

    return (
      <div>
        <SectionHeading
          eyebrow="Your shopping history"
          title="My orders."
          description="Keep track of your Fernwood purchases, view order details, and follow your deliveries."
        />

        {orders.length > 0 ? (
          <>
            <div className="mb-6 grid gap-4 sm:grid-cols-3">
              <StatCard
                icon={Package}
                label="Total orders"
                value={orders.length}
                note="Your purchases"
              />

              <StatCard
                icon={Clock3}
                label="In progress"
                value={pendingOrders}
                note="Orders being fulfilled"
              />

              <StatCard
                icon={Wallet}
                label="Total spent"
                value={formatPrice(totalSpent)}
                note="Across your orders"
              />
            </div>

            <div className="overflow-hidden rounded-2xl border border-[#E9E2D8] bg-white">
              <div className="flex flex-col gap-2 border-b border-[#EFE9E1] bg-[#F9F6F1] px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#A17C50]">
                    Your purchases
                  </p>

                  <h3 className="mt-1 font-serif text-xl text-[#211B16]">
                    Order history
                  </h3>
                </div>

                <span className="w-fit rounded-full border border-[#E5D8C8] bg-white px-3 py-1.5 text-[10px] font-semibold text-[#8B5E3C]">
                  {orders.length} {orders.length === 1 ? "Order" : "Orders"}
                </span>
              </div>

              <div className="hidden grid-cols-[1.2fr_1fr_1fr_1fr_auto] gap-4 border-b border-[#EFE9E1] bg-[#FCFAF7] px-6 py-4 text-[9px] font-bold uppercase tracking-[0.15em] text-[#96897D] lg:grid">
                <span>Order</span>
                <span>Date placed</span>
                <span>Amount</span>
                <span>Status</span>
                <span>Details</span>
              </div>

              <div className="divide-y divide-[#F0EBE5]">
                {sortedOrders.map((order, index) => {
                  const status = getOrderStatus(order.status);

                  return (
                    <article
                      key={getOrderDatabaseId(order) || index}
                      className="grid gap-4 px-5 py-5 transition hover:bg-[#FCFAF7] lg:grid-cols-[1.2fr_1fr_1fr_1fr_auto] lg:items-center lg:px-6"
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F3ECE2] text-[#8B5E3C]">
                          <PackageCheck size={19} />
                        </div>

                        <div>
                          <p className="text-sm font-semibold text-[#30271F]">
                            Order #{getOrderId(order)}
                          </p>

                          <p className="mt-1 text-[10px] text-[#A0968B]">
                            Fernwood purchase
                          </p>
                        </div>
                      </div>

                      <div>
                        <p className="mb-1 text-[9px] font-bold uppercase tracking-[0.15em] text-[#A0968B] lg:hidden">
                          Date placed
                        </p>

                        <p className="text-sm text-[#6F655B]">
                          {formatDate(getOrderDate(order))}
                        </p>
                      </div>

                      <div>
                        <p className="mb-1 text-[9px] font-bold uppercase tracking-[0.15em] text-[#A0968B] lg:hidden">
                          Amount
                        </p>

                        <p className="text-sm font-semibold text-[#30271F]">
                          {formatPrice(getOrderTotal(order))}
                        </p>
                      </div>

                      <div>
                        <p className="mb-2 text-[9px] font-bold uppercase tracking-[0.15em] text-[#A0968B] lg:hidden">
                          Status
                        </p>

                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[10px] font-semibold ${status.className}`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${status.dot}`}
                          />

                          {status.label}
                        </span>
                      </div>

                      <div className="flex flex-col gap-2 sm:flex-row lg:flex-col xl:flex-row">
                        <button
                          type="button"
                          onClick={() => openOrderDetails(order)}
                          className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#DCCBB8] bg-[#F8F4EE] px-4 py-2.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[#805638] transition hover:border-[#8B5E3C] hover:bg-[#211B16] hover:text-white"
                        >
                          <Eye size={14} />
                          View details
                        </button>

                        {canRateOrder(order) && (
                          <button
                            type="button"
                            onClick={() => openRateOrder(order)}
                            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#8B5E3C] px-4 py-2.5 text-[10px] font-bold uppercase tracking-[0.12em] text-white transition hover:bg-[#211B16]"
                          >
                            <Star size={14} />
                            Rate me
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </>
        ) : (
          <EmptyState
            icon={ShoppingBag}
            title="Nothing in your order history just yet."
            description="When you place an order, you'll be able to follow its progress and find its details here."
            action={
              <Link
                to="/products"
                className="inline-flex items-center gap-2 rounded-xl bg-[#211B16] px-6 py-3 text-[10px] font-bold uppercase tracking-[0.14em] text-white transition hover:bg-[#493526]"
              >
                Explore furniture <ArrowRight size={15} />
              </Link>
            }
          />
        )}
      </div>
    );
  };

  // ============================================================
  // LOADING SCREEN
  // ============================================================

  if (loading) {
    return (
      <>
        <CustomerNavbar />

        <main className="flex min-h-[75vh] items-center justify-center bg-[#F8F5EF] px-5">
          <div className="text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-[#DCCAB5] bg-white">
              <LoaderCircle
                size={27}
                className="animate-spin text-[#8B5E3C]"
              />
            </div>

            <p className="mt-5 font-serif text-2xl text-[#211B16]">
              Preparing your account.
            </p>

            <p className="mt-2 text-xs tracking-wide text-[#9A8D80]">
              Loading your Fernwood account...
            </p>
          </div>
        </main>
      </>
    );
  }

  // ============================================================
  // MAIN PAGE
  // ============================================================

  return (
    <>
      <CustomerNavbar />

      <main className="min-h-screen bg-[#F8F5EF] pb-8 lg:h-[calc(100vh-80px)] lg:min-h-0 lg:overflow-hidden lg:pb-0">
        <div className="mx-auto flex max-w-[1400px] flex-col px-5 sm:px-8 lg:h-full lg:px-12">
          {(error || success) && (
            <div
              className={`mt-7 flex shrink-0 items-start justify-between gap-4 rounded-xl border px-4 py-4 text-sm ${
                error
                  ? "border-red-200 bg-red-50 text-red-700"
                  : "border-emerald-200 bg-emerald-50 text-emerald-700"
              }`}
            >
              <div className="flex items-start gap-2.5">
                {error ? (
                  <X size={17} className="mt-0.5 shrink-0" />
                ) : (
                  <CheckCircle2 size={17} className="mt-0.5 shrink-0" />
                )}

                <span>{error || success}</span>
              </div>

              <button
                type="button"
                onClick={() => {
                  setError("");
                  setSuccess("");
                }}
                className="shrink-0 opacity-70 transition hover:opacity-100"
                aria-label="Dismiss message"
              >
                <X size={17} />
              </button>
            </div>
          )}

          <div className="grid gap-7 py-8 lg:min-h-0 lg:flex-1 lg:grid-cols-[270px_minmax(0,1fr)] lg:gap-9 lg:overflow-hidden lg:py-8">
            <aside className="self-stretch overflow-visible lg:flex lg:min-h-0 lg:flex-col">
              <div className="overflow-hidden rounded-2xl border border-[#E9E2D8] bg-white shadow-[0_8px_30px_rgba(53,39,25,0.035)] lg:shrink-0">
                <div className="border-b border-[#EFE9E1] px-6 py-6">
                  <p className="text-[9px] font-bold uppercase tracking-[0.25em] text-[#A17C50]">
                    Account menu
                  </p>

                  <h2 className="mt-2 font-serif text-2xl text-[#211B16]">
                    My account
                  </h2>
                </div>

                <nav className="space-y-1 p-3">
                  {tabs.map((tab) => {
                    const Icon = tab.icon;
                    const selected = activeTab === tab.id;

                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => changeTab(tab.id)}
                        className={`group flex w-full items-center justify-between rounded-xl px-4 py-3.5 text-left transition duration-200 ${
                          selected
                            ? "bg-[#211B16] text-white shadow-[0_7px_18px_rgba(33,27,22,0.15)]"
                            : "text-[#74695F] hover:bg-[#F7F2EB] hover:text-[#211B16]"
                        }`}
                      >
                        <span className="flex items-center gap-3">
                          <Icon
                            size={17}
                            strokeWidth={selected ? 2 : 1.7}
                            className={
                              selected
                                ? "text-[#D7B58E]"
                                : "text-[#A17C50]"
                            }
                          />

                          <span className="text-xs font-semibold">
                            {tab.label}
                          </span>
                        </span>

                        <ChevronRight
                          size={15}
                          className={`transition ${
                            selected
                              ? "translate-x-0 text-[#D7B58E]"
                              : "-translate-x-1 text-[#C2B7AB] opacity-0 group-hover:translate-x-0 group-hover:opacity-100"
                          }`}
                        />
                      </button>
                    );
                  })}
                </nav>

                <div className="mx-5 border-t border-[#EFE9E1]" />

                <div className="p-3">
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="group flex w-full items-center gap-3 rounded-xl px-4 py-3.5 text-left text-[#9B6B5E] transition hover:bg-red-50 hover:text-red-700"
                  >
                    <LogOut size={17} />

                    <span className="text-xs font-semibold">Sign out</span>

                    <ArrowUpRight
                      size={14}
                      className="ml-auto opacity-0 transition group-hover:opacity-100"
                    />
                  </button>
                </div>
              </div>

              <div className="relative mt-5 overflow-hidden rounded-2xl bg-[#EDE3D6] p-6 lg:min-h-0 lg:flex-1">
                <div className="absolute -bottom-10 -right-8 h-32 w-32 rounded-full border border-[#A17C50]/20" />
                <div className="absolute -bottom-5 -right-3 h-20 w-20 rounded-full border border-[#A17C50]/20" />

                <p className="relative text-[9px] font-bold uppercase tracking-[0.22em] text-[#96704B]">
                  Made for living
                </p>

                <h3 className="relative mt-3 font-serif text-2xl leading-tight text-[#30271F]">
                  Make room for the things you love.
                </h3>

                <Link
                  to="/products"
                  className="relative mt-5 inline-flex items-center gap-2 text-[9px] font-bold uppercase tracking-[0.15em] text-[#805638] transition hover:gap-3"
                >
                  Discover furniture <ArrowUpRight size={13} />
                </Link>
              </div>
            </aside>

            <section
              id="profile-content-scroll"
              className="profile-content-scroll min-w-0 rounded-2xl border border-[#E9E2D8] bg-[#FFFEFC] p-5 shadow-[0_8px_30px_rgba(53,39,25,0.025)] sm:p-7 lg:min-h-0 lg:overflow-y-auto lg:overscroll-contain lg:p-9"
            >
              {activeTab === "overview" && renderOverview()}
              {activeTab === "personal" && renderPersonal()}
              {activeTab === "addresses" && renderAddresses()}
              {activeTab === "orders" && renderOrders()}
            </section>
          </div>
        </div>
      </main>

      <AddressModal
        open={addressModalOpen}
        onClose={closeAddressModal}
        addressForm={addressForm}
        setAddressForm={setAddressForm}
        onSubmit={handleAddressSubmit}
        saving={savingAddress}
        editing={Boolean(editingAddressId)}
      />

      <OrderDetailsModal
        order={selectedOrder}
        loading={loadingOrderDetails}
        cancelling={cancellingOrder}
        onClose={closeOrderDetails}
        onCancel={handleCancelOrder}
      />

      <RateProductModal
        open={rateModalOpen}
        order={rateOrder}
        products={rateProducts}
        selectedProductId={selectedReviewProductId}
        onSelectProduct={handleSelectReviewProduct}
        rating={reviewRating}
        setRating={setReviewRating}
        comment={reviewComment}
        setComment={setReviewComment}
        loading={loadingEligibleProducts}
        saving={savingReview}
        error={reviewError}
        onClearError={() => setReviewError("")}
        onClose={closeRateModal}
        onSubmit={handleReviewSubmit}
      />
    </>
  );
}