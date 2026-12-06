
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  ShieldCheck,
  Truck,
  RefreshCw,
  PackageCheck,
  AlertCircle,
  Sparkles,
  ShoppingCart,
} from "lucide-react";

import CustomerNavbar from "../components/layout/CustomerNavbar.jsx";
import Footer from "../components/layout/Footer.jsx";

import {
  getCart,
  updateCartItem,
  removeFromCart,
  clearCart,
} from "../services/cartApi.js";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

// ============================================================
// IMAGE HELPERS
// ============================================================

const imageUrl = (url) => {
  if (!url || typeof url !== "string") return null;

  const cleanUrl = url.trim();

  if (!cleanUrl) return null;

  if (/^https?:\/\//i.test(cleanUrl)) {
    return cleanUrl;
  }

  return `${API_URL.replace(/\/api\/?$/, "")}${
    cleanUrl.startsWith("/") ? "" : "/"
  }${cleanUrl}`;
};

const getImageValue = (value) => {
  if (!value) return null;

  if (Array.isArray(value)) {
    for (const image of value) {
      const result = getImageValue(image);
      if (result) return result;
    }

    return null;
  }

  if (typeof value === "string") {
    const cleanValue = value.trim();

    if (!cleanValue) return null;

    if (
      cleanValue.startsWith("[") ||
      cleanValue.startsWith("{")
    ) {
      try {
        return getImageValue(JSON.parse(cleanValue));
      } catch {
        return cleanValue;
      }
    }

    return cleanValue;
  }

  if (typeof value === "object") {
    return getImageValue(
      value.url ||
        value.secure_url ||
        value.image_url ||
        value.imageUrl ||
        value.src ||
        value.path ||
        value.image ||
        value.thumbnail
    );
  }

  return null;
};

const getCartItemImage = (item) => {
  if (!item) return null;

  const possibleImages = [
    item.product_image_url,
    item.productImageUrl,
    item.product_image,
    item.image_url,
    item.image,
    item.images,
    item.thumbnail,

    item.product?.product_image_url,
    item.product?.productImageUrl,
    item.product?.image_url,
    item.product?.image,
    item.product?.images,

    item.variant?.image_url,
    item.variant?.imageUrl,
    item.variant?.image,
    item.variant?.images,

    item.product_variant?.image_url,
    item.product_variant?.image,
    item.product_variant?.images,
  ];

  for (const candidate of possibleImages) {
    const image = getImageValue(candidate);

    if (image) {
      return imageUrl(image);
    }
  }

  return null;
};

// ============================================================
// GENERAL HELPERS
// ============================================================

const formatPrice = (price) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(Number(price) || 0);

// ============================================================
// CART COMPONENT
// ============================================================

function Cart() {
  const navigate = useNavigate();

  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [updatingItems, setUpdatingItems] = useState([]);
  const [removingItems, setRemovingItems] = useState([]);

  const [clearing, setClearing] = useState(false);
  const [notice, setNotice] = useState("");

  // ============================================================
  // LOAD CART
  // ============================================================

  const loadCart = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getCart();

      setCart(data || { items: [] });
    } catch (err) {
      console.error("Load cart error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load your shopping cart."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCart();
  }, [loadCart]);

  const items = cart?.items || [];

  // ============================================================
  // CART CALCULATIONS
  // ============================================================

  const subtotal = useMemo(
    () =>
      items.reduce(
        (total, item) =>
          total +
          Number(item.unit_price || 0) *
            Number(item.quantity || 0),
        0
      ),
    [items]
  );

  const totalQuantity = useMemo(
    () =>
      items.reduce(
        (total, item) =>
          total + Number(item.quantity || 0),
        0
      ),
    [items]
  );

  // ============================================================
  // UPDATE QUANTITY
  // ============================================================

  const updateQuantity = async (item, quantity) => {
    if (quantity < 1 || updatingItems.includes(item.id)) {
      return;
    }

    try {
      setUpdatingItems((prev) => [...prev, item.id]);
      setNotice("");

      const response = await updateCartItem(item.id, quantity);

      if (response.cart) {
        setCart(response.cart);
      } else {
        await loadCart();
      }
    } catch (err) {
      console.error("Update quantity error:", err);

      setNotice(
        err.response?.data?.message ||
          "Could not update item quantity."
      );
    } finally {
      setUpdatingItems((prev) =>
        prev.filter((id) => id !== item.id)
      );
    }
  };

  // ============================================================
  // REMOVE ITEM
  // ============================================================

  const handleRemove = async (itemId) => {
    try {
      setRemovingItems((prev) => [...prev, itemId]);
      setNotice("");

      const response = await removeFromCart(itemId);

      if (response.cart) {
        setCart(response.cart);
      } else {
        await loadCart();
      }

      setNotice("Item removed from your cart.");
    } catch (err) {
      console.error("Remove item error:", err);

      setNotice(
        err.response?.data?.message ||
          "Could not remove this item."
      );
    } finally {
      setRemovingItems((prev) =>
        prev.filter((id) => id !== itemId)
      );
    }
  };

  // ============================================================
  // CLEAR CART
  // ============================================================

  const handleClearCart = async () => {
    if (!window.confirm("Are you sure you want to clear your cart?")) {
      return;
    }

    try {
      setClearing(true);
      setNotice("");

      const response = await clearCart();

      if (response.cart) {
        setCart(response.cart);
      } else {
        setCart({ items: [] });
      }

      setNotice("Your cart has been cleared.");
    } catch (err) {
      console.error("Clear cart error:", err);

      setNotice(
        err.response?.data?.message ||
          "Could not clear your cart."
      );
    } finally {
      setClearing(false);
    }
  };

  // ============================================================
  // CHECKOUT
  // ============================================================

  const handleCheckout = () => {
    navigate("/checkout");
  };

  // ============================================================
  // PRODUCT DETAILS
  // ============================================================

  const getVariantDetails = (item) =>
    [item.color, item.material, item.size].filter(Boolean);

  // ============================================================
  // RENDER
  // ============================================================

  return (
    <div className="min-h-screen bg-[#F8F5EF] text-[#211B16]">
      <CustomerNavbar />

      <main className="mx-auto min-h-[65vh] w-full max-w-[1400px] px-5 py-10 sm:px-8 lg:px-12 lg:py-14">

        {/* PAGE HEADER */}
        <div className="mb-10">
          <Link
            to="/products"
            className="mb-7 inline-flex items-center gap-2 text-xs font-semibold tracking-wide text-[#968A7D] transition hover:text-[#A17C50]"
          >
            <ArrowLeft size={15} />
            CONTINUE SHOPPING
          </Link>

          <div className="relative overflow-hidden rounded-2xl border border-[#EAE5DE] bg-white px-6 py-8 sm:px-9 sm:py-10 lg:px-12">
            <div className="pointer-events-none absolute -right-10 -top-20 h-64 w-64 rounded-full border border-[#F0E9DF]" />
            <div className="pointer-events-none absolute -right-2 -top-12 h-48 w-48 rounded-full border border-[#F0E9DF]" />

            <div className="relative flex flex-col justify-between gap-8 sm:flex-row sm:items-end">
              <div className="max-w-xl">
                <p className="mb-4 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.25em] text-[#A17C50]">
                  <Sparkles size={15} />
                  Your Selection
                </p>

                <h1 className="text-4xl font-semibold tracking-tight text-[#211B16] sm:text-5xl lg:text-[56px]">
                  Shopping Cart
                  <span className="text-[#A17C50]">.</span>
                </h1>

                <p className="mt-4 max-w-lg text-sm leading-7 text-[#968A7D] sm:text-base">
                  Review your selected pieces before checkout.
                  Beautiful spaces begin with thoughtful choices.
                </p>

                <div className="mt-6 flex items-center gap-2 text-xs font-medium text-[#A17C50]">
                  <ShoppingBag size={15} />
                  Everything you love, in one place
                </div>
              </div>

              {!loading && !error && items.length > 0 && (
                <div className="grid min-w-0 grid-cols-2 gap-3 sm:w-[300px] sm:shrink-0">
                  <div className="min-w-0 rounded-xl bg-[#F8F5EF] p-4 sm:p-5">
                    <div className="flex items-center gap-2 text-[#A17C50]">
                      <ShoppingCart size={15} className="shrink-0" />
                      <p className="text-[10px] font-bold uppercase tracking-[0.15em]">
                        Cart Items
                      </p>
                    </div>

                    <p className="mt-3 text-3xl font-semibold tracking-tight text-[#211B16]">
                      {String(totalQuantity).padStart(2, "0")}
                    </p>
                  </div>

                  <div className="min-w-0 rounded-xl bg-[#F8F5EF] p-4 sm:p-5">
                    <div className="flex items-center gap-2 text-[#A17C50]">
                      <ShoppingBag size={15} className="shrink-0" />
                      <p className="text-[10px] font-bold uppercase tracking-[0.15em]">
                        Subtotal
                      </p>
                    </div>

                    <p className="mt-3 break-words text-lg font-semibold leading-tight tracking-tight text-[#211B16] sm:text-xl lg:text-2xl">
                      {formatPrice(subtotal)}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* NOTICE */}
        {notice && (
          <div className="mb-6 flex items-start gap-3 rounded-xl border border-[#E6DED3] bg-white px-5 py-4 text-sm text-[#796D61] shadow-sm">
            <AlertCircle
              size={18}
              className="mt-0.5 shrink-0 text-[#A17C50]"
            />

            <span className="min-w-0 flex-1">{notice}</span>
          </div>
        )}

        {/* LOADING */}
        {loading ? (
          <div className="flex min-h-[350px] flex-col items-center justify-center rounded-2xl border border-[#EAE5DE] bg-white">
            <RefreshCw
              size={27}
              className="animate-spin text-[#A17C50]"
            />

            <p className="mt-4 text-sm text-[#968A7D]">
              Loading your cart...
            </p>
          </div>
        ) : error ? (
          /* ERROR */
          <div className="flex min-h-[350px] flex-col items-center justify-center rounded-2xl border border-[#EAE5DE] bg-white px-6 text-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#F3EDE4] text-[#A17C50]">
              <AlertCircle size={34} strokeWidth={1.3} />
            </div>

            <h2 className="mt-5 text-2xl font-semibold text-[#211B16]">
              Something went wrong
            </h2>

            <p className="mt-3 max-w-md text-sm leading-6 text-[#968A7D]">
              {error}
            </p>

            <button
              type="button"
              onClick={loadCart}
              className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#211B16] px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-[#A17C50]"
            >
              <RefreshCw size={15} />
              Try Again
            </button>
          </div>
        ) : items.length === 0 ? (
          /* EMPTY CART */
          <section className="relative flex min-h-[420px] flex-col items-center justify-center overflow-hidden rounded-2xl border border-[#EAE5DE] bg-white px-6 py-14 text-center">
            <div className="pointer-events-none absolute -right-12 -top-16 h-52 w-52 rounded-full border border-[#F0E9DF]" />
            <div className="pointer-events-none absolute -bottom-20 -left-12 h-56 w-56 rounded-full border border-[#F0E9DF]" />

            <div className="relative flex h-20 w-20 items-center justify-center rounded-full bg-[#F3EDE4] text-[#A17C50]">
              <ShoppingBag size={35} strokeWidth={1.3} />
            </div>

            <p className="relative mt-6 text-xs font-bold uppercase tracking-[0.25em] text-[#A17C50]">
              Nothing Here Yet
            </p>

            <h2 className="relative mt-3 text-2xl font-semibold text-[#211B16] sm:text-3xl">
              Your cart is waiting.
            </h2>

            <p className="relative mt-3 max-w-md text-sm leading-6 text-[#968A7D]">
              Discover thoughtfully designed furniture and find
              the perfect pieces to make your space feel like home.
            </p>

            <Link
              to="/products"
              className="relative mt-7 inline-flex items-center gap-3 rounded-full bg-[#211B16] px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-[#A17C50]"
            >
              Explore Furniture
              <ArrowRight size={16} />
            </Link>
          </section>
        ) : (
          /* CART CONTENT */
          <div className="grid min-w-0 grid-cols-1 items-start gap-7 lg:grid-cols-[minmax(0,1fr)_330px] xl:gap-9">

            {/* CART ITEMS */}
            <section className="min-w-0 overflow-hidden rounded-2xl border border-[#EAE5DE] bg-white shadow-[0_8px_30px_rgba(54,40,25,0.035)]">

              {/* ITEMS HEADER */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#EEE9E2] px-5 py-6 sm:px-7">
                <div>
                  <div className="flex items-center gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F3EDE4] text-[#A17C50]">
                      <ShoppingBag size={15} />
                    </div>

                    <h2 className="text-lg font-semibold text-[#211B16]">
                      Your Shopping Bag
                    </h2>
                  </div>

                  <p className="mt-2 pl-10 text-xs text-[#968A7D]">
                    {items.length} unique{" "}
                    {items.length === 1 ? "product" : "products"} in your cart
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleClearCart}
                  disabled={clearing}
                  className="inline-flex items-center gap-2 rounded-full px-3 py-2 text-xs font-semibold text-[#A99D90] transition hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {clearing ? (
                    <RefreshCw size={14} className="animate-spin" />
                  ) : (
                    <Trash2 size={14} />
                  )}

                  {clearing ? "Clearing..." : "Clear Cart"}
                </button>
              </div>

              {/* PRODUCT LIST */}
              <div className="divide-y divide-[#EEE9E2]">
                {items.map((item, index) => {
                  const variants = getVariantDetails(item);

                  const itemSubtotal =
                    Number(item.unit_price || 0) *
                    Number(item.quantity || 0);

                  const productImage = getCartItemImage(item);

                  const isUpdating = updatingItems.includes(item.id);
                  const isRemoving = removingItems.includes(item.id);

                  return (
                    <article
                      key={item.id}
                      className="group relative flex min-w-0 flex-col gap-5 p-5 transition-colors duration-300 hover:bg-[#FCFAF7] sm:flex-row sm:items-center sm:gap-6 sm:p-6"
                    >
                      {/* PRODUCT IMAGE */}
                      <div className="relative mx-auto h-52 w-full shrink-0 overflow-hidden rounded-xl bg-[#F5F1EB] sm:mx-0 sm:h-36 sm:w-36 lg:h-40 lg:w-40">
                        <div className="absolute inset-0 bg-gradient-to-br from-[#F5F1EB] to-[#EAE2D7]" />

                        {productImage ? (
                          <>
                            <img
                              src={productImage}
                              alt={item.product_name || "Furniture"}
                              loading="lazy"
                              className="relative z-10 h-full w-full object-cover transition duration-700 group-hover:scale-110"
                              onError={(event) => {
                                event.currentTarget.style.display = "none";

                                const fallback =
                                  event.currentTarget.nextElementSibling;

                                if (fallback) {
                                  fallback.classList.remove("hidden");
                                  fallback.classList.add("flex");
                                }
                              }}
                            />

                            <div className="relative z-10 hidden h-full w-full items-center justify-center text-[#B8AA99]">
                              <PackageCheck
                                size={38}
                                strokeWidth={1.2}
                              />
                            </div>
                          </>
                        ) : (
                          <div className="relative z-10 flex h-full w-full items-center justify-center text-[#B8AA99]">
                            <PackageCheck
                              size={38}
                              strokeWidth={1.2}
                            />
                          </div>
                        )}

                        <div className="absolute left-3 top-3 z-20 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-[#A17C50] shadow-sm backdrop-blur">
                          <span className="text-[10px] font-bold">
                            {String(index + 1).padStart(2, "0")}
                          </span>
                        </div>
                      </div>

                      {/* PRODUCT DETAILS */}
                      <div className="flex min-w-0 flex-1 flex-col justify-between gap-5">
                        <div className="min-w-0">
                          <div className="mb-3 flex flex-wrap items-center gap-2">
                            <span className="text-[10px] font-bold uppercase tracking-[0.17em] text-[#A17C50]">
                              {item.sku || "Fernwood Collection"}
                            </span>

                            <span className="rounded-full bg-[#F5F1EB] px-2.5 py-1 text-[10px] font-medium text-[#968A7D]">
                              In Your Bag
                            </span>
                          </div>

                          <h3 className="text-lg font-semibold leading-snug text-[#211B16] transition-colors group-hover:text-[#A17C50] sm:text-xl">
                            {item.product_name}
                          </h3>

                          {item.variant_name && (
                            <p className="mt-1.5 text-sm text-[#796D61]">
                              {item.variant_name}
                            </p>
                          )}

                          {variants.length > 0 && (
                            <div className="mt-4 flex flex-wrap gap-2">
                              {variants.map((value, variantIndex) => (
                                <span
                                  key={`${value}-${variantIndex}`}
                                  className="rounded-full border border-[#EAE5DE] bg-[#FAF8F4] px-3 py-1.5 text-xs text-[#796D61]"
                                >
                                  {value}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>

                        {/* QUANTITY AND REMOVE */}
                        <div className="flex flex-wrap items-center gap-4">
                          <div className="flex h-10 items-center rounded-full border border-[#E6DED3] bg-white">
                            <button
                              type="button"
                              onClick={() =>
                                updateQuantity(
                                  item,
                                  Number(item.quantity) - 1
                                )
                              }
                              disabled={
                                isUpdating ||
                                Number(item.quantity) <= 1
                              }
                              className="flex h-10 w-10 items-center justify-center rounded-full text-[#796D61] transition hover:bg-[#F8F5EF] hover:text-[#A17C50] disabled:cursor-not-allowed disabled:opacity-30"
                              aria-label="Decrease quantity"
                            >
                              <Minus size={14} />
                            </button>

                            <span className="min-w-8 text-center text-sm font-semibold tabular-nums text-[#211B16]">
                              {isUpdating ? (
                                <RefreshCw
                                  size={13}
                                  className="mx-auto animate-spin text-[#A17C50]"
                                />
                              ) : (
                                item.quantity
                              )}
                            </span>

                            <button
                              type="button"
                              onClick={() =>
                                updateQuantity(
                                  item,
                                  Number(item.quantity) + 1
                                )
                              }
                              disabled={isUpdating}
                              className="flex h-10 w-10 items-center justify-center rounded-full text-[#796D61] transition hover:bg-[#F8F5EF] hover:text-[#A17C50] disabled:cursor-not-allowed disabled:opacity-30"
                              aria-label="Increase quantity"
                            >
                              <Plus size={14} />
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleRemove(item.id)}
                            disabled={isRemoving}
                            className="inline-flex items-center gap-2 rounded-full px-3 py-2.5 text-xs font-semibold text-[#A99D90] transition hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            {isRemoving ? (
                              <RefreshCw
                                size={14}
                                className="animate-spin"
                              />
                            ) : (
                              <Trash2 size={14} />
                            )}

                            {isRemoving ? "Removing..." : "Remove"}
                          </button>
                        </div>
                      </div>

                      {/* PRICE DETAILS */}
                      <div className="flex min-w-0 shrink-0 items-center justify-between gap-5 border-t border-[#F0ECE6] pt-4 sm:block sm:border-0 sm:pt-0 sm:text-right">
                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#A99D90]">
                            Unit Price
                          </p>

                          <p className="mt-2 text-sm font-medium text-[#796D61]">
                            {formatPrice(item.unit_price)}
                          </p>
                        </div>

                        <div className="sm:mt-5">
                          <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#A99D90]">
                            Subtotal
                          </p>

                          <p className="mt-2 break-words text-lg font-bold leading-tight text-[#211B16]">
                            {formatPrice(itemSubtotal)}
                          </p>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>

              {/* CONTINUE SHOPPING */}
              <div className="flex flex-col gap-3 border-t border-[#EEE9E2] bg-[#FAF8F4] px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-7">
                <div>
                  <p className="text-sm font-semibold text-[#39332D]">
                    Looking for something else?
                  </p>

                  <p className="mt-1 text-xs text-[#A99D90]">
                    Discover more pieces for your home.
                  </p>
                </div>

                <Link
                  to="/products"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#796D61] transition hover:text-[#A17C50]"
                >
                  <ArrowLeft size={15} />
                  Continue Shopping
                </Link>
              </div>
            </section>

            {/* ORDER SUMMARY */}
            <aside className="min-w-0 overflow-hidden rounded-2xl border border-[#EAE5DE] bg-white shadow-[0_8px_30px_rgba(54,40,25,0.035)] lg:sticky lg:top-28">
              {/* SUMMARY HEADER */}
              <div className="bg-[#211B16] px-6 py-7 text-white sm:px-7">
                <div className="flex items-center justify-between">
                  <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#D4B895]">
                    Your Selection
                  </p>

                  <ShoppingBag
                    size={19}
                    className="shrink-0 text-[#D4B895]"
                  />
                </div>

                <h2 className="mt-3 text-2xl font-semibold">
                  Order Summary
                </h2>

                <p className="mt-2 text-xs leading-5 text-[#C5B9AA]">
                  A closer look at your selected pieces.
                </p>

                {/* RESPONSIVE TOTAL */}
                <div className="mt-6 flex min-w-0 items-end justify-between gap-3 border-t border-white/15 pt-5">
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] uppercase tracking-[0.15em] text-[#C5B9AA]">
                      Estimated Total
                    </p>

                    <p className="mt-2 break-words text-xl font-bold leading-tight tracking-tight text-white sm:text-2xl">
                      {formatPrice(subtotal)}
                    </p>
                  </div>

                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/10 text-[#D4B895]">
                    <ShoppingBag size={19} />
                  </div>
                </div>
              </div>

              {/* SUMMARY DETAILS */}
              <div className="min-w-0 p-6 sm:p-7">
                <div className="space-y-4 border-b border-[#EEE9E2] pb-6">
                  <div className="flex items-center justify-between gap-3 text-sm">
                    <span className="text-[#968A7D]">
                      Products
                    </span>

                    <span className="font-semibold text-[#39332D]">
                      {items.length}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-3 text-sm">
                    <span className="text-[#968A7D]">
                      Total Quantity
                    </span>

                    <span className="font-semibold text-[#39332D]">
                      {totalQuantity}
                    </span>
                  </div>

                  <div className="flex min-w-0 items-start justify-between gap-3 text-sm">
                    <span className="shrink-0 text-[#968A7D]">
                      Subtotal
                    </span>

                    <span className="min-w-0 break-words text-right font-semibold leading-tight text-[#39332D]">
                      {formatPrice(subtotal)}
                    </span>
                  </div>

                  <div className="flex items-start justify-between gap-3 text-sm">
                    <span className="text-[#968A7D]">
                      Shipping
                    </span>

                    <span className="max-w-[150px] text-right text-xs font-semibold text-[#A17C50]">
                      Calculated at checkout
                    </span>
                  </div>

                  <div className="flex items-start justify-between gap-3 text-sm">
                    <span className="text-[#968A7D]">
                      Tax
                    </span>

                    <span className="max-w-[150px] text-right text-xs text-[#968A7D]">
                      Calculated at checkout
                    </span>
                  </div>
                </div>

                {/* TOTAL */}
                <div className="flex min-w-0 items-start justify-between gap-3 py-6">
                  <span className="pt-1 text-sm font-semibold text-[#211B16]">
                    Estimated Total
                  </span>

                  <span className="min-w-0 break-words text-right text-xl font-bold leading-tight tracking-tight text-[#211B16]">
                    {formatPrice(subtotal)}
                  </span>
                </div>

                {/* CHECKOUT */}
                <button
                  type="button"
                  onClick={handleCheckout}
                  className="flex w-full items-center justify-center gap-3 rounded-full bg-[#211B16] px-5 py-4 text-sm font-semibold text-white transition duration-300 hover:-translate-y-0.5 hover:bg-[#A17C50]"
                >
                  Proceed to Checkout
                  <ArrowRight size={16} />
                </button>

                {/* SHOPPING INFORMATION */}
                <div className="mt-7 space-y-5 border-t border-[#EEE9E2] pt-6">
                  <div className="flex items-start gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F3EDE4] text-[#A17C50]">
                      <ShieldCheck size={16} />
                    </div>

                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#39332D]">
                        Secure Shopping
                      </p>

                      <p className="mt-1 text-xs leading-5 text-[#A99D90]">
                        Your account and shopping information are protected.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F3EDE4] text-[#A17C50]">
                      <Truck size={16} />
                    </div>

                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#39332D]">
                        Delivery Information
                      </p>

                      <p className="mt-1 text-xs leading-5 text-[#A99D90]">
                        Delivery options and charges will be shown during checkout.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F3EDE4] text-[#A17C50]">
                      <PackageCheck size={16} />
                    </div>

                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#39332D]">
                        Carefully Selected
                      </p>

                      <p className="mt-1 text-xs leading-5 text-[#A99D90]">
                        Thoughtful furniture for meaningful spaces.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </aside>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}

export default Cart;