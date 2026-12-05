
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

// Convert image paths into usable image URLs.
const imageUrl = (url) => {
  if (!url || typeof url !== "string") return null;

  const cleanUrl = url.trim();

  if (!cleanUrl) return null;

  // Cloudinary and other complete image URLs.
  if (/^https?:\/\//i.test(cleanUrl)) {
    return cleanUrl;
  }

  // Local backend image paths.
  return `${API_URL.replace(/\/api\/?$/, "")}${
    cleanUrl.startsWith("/") ? "" : "/"
  }${cleanUrl}`;
};

// Extract an image URL from different possible image formats.
const getImageValue = (value) => {
  if (!value) return null;

  if (Array.isArray(value)) {
    return getImageValue(value[0]);
  }

  if (typeof value === "string") {
    const cleanValue = value.trim();

    if (!cleanValue) return null;

    // Handle images stored as JSON strings.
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
        value.src ||
        value.path
    );
  }

  return null;
};

// Find the product image from the cart item.
const getCartItemImage = (item) => {
  const possibleImages = [
    item.product_image_url,
    item.productImageUrl,
    item.product_image,
    item.image_url,
    item.image,
    item.images,

    item.product?.product_image_url,
    item.product?.productImageUrl,
    item.product?.image_url,
    item.product?.image,
    item.product?.images,

    item.variant?.image_url,
    item.variant?.image,
  ];

  for (const candidate of possibleImages) {
    const image = getImageValue(candidate);

    if (image) {
      return imageUrl(image);
    }
  }

  return null;
};

const formatPrice = (price) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(Number(price) || 0);

function Cart() {
  const navigate = useNavigate();

  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingItems, setUpdatingItems] = useState([]);
  const [removingItems, setRemovingItems] = useState([]);
  const [clearing, setClearing] = useState(false);
  const [notice, setNotice] = useState("");

  // Load cart.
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

  // Calculate subtotal.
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

  // Calculate total quantity.
  const totalQuantity = useMemo(
    () =>
      items.reduce(
        (total, item) =>
          total + Number(item.quantity || 0),
        0
      ),
    [items]
  );

  // Update quantity.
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

  // Remove item.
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

  // Clear cart.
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

  // Checkout.
  const handleCheckout = () => {
    navigate("/checkout");
  };

  // Product variants.
  const getVariantDetails = (item) =>
    [item.color, item.material, item.size].filter(Boolean);

  return (
    <div className="min-h-screen bg-[#F8F5EF]">
      <CustomerNavbar />

      <main className="mx-auto min-h-[65vh] max-w-[1400px] px-5 py-10 sm:px-8 lg:px-12 lg:py-14">

        {/* Page heading */}
        <div className="mb-9">
          <Link
            to="/products"
            className="mb-5 inline-flex items-center gap-2 text-xs font-semibold tracking-wide text-[#968A7D] transition hover:text-[#A17C50]"
          >
            <ArrowLeft size={15} />
            CONTINUE SHOPPING
          </Link>

          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="mb-2 text-xs font-bold uppercase tracking-[0.25em] text-[#A17C50]">
                Your Selection
              </p>

              <h1 className="text-3xl font-semibold tracking-tight text-[#211B16] sm:text-4xl">
                Shopping Cart
                <span className="text-[#A17C50]">.</span>
              </h1>

              <p className="mt-2 text-sm text-[#968A7D]">
                Review your selected pieces before checkout.
              </p>
            </div>

            {!loading && items.length > 0 && (
              <p className="text-sm text-[#796D61]">
                {totalQuantity}{" "}
                {totalQuantity === 1 ? "item" : "items"} in your cart
              </p>
            )}
          </div>
        </div>

        {/* Notice */}
        {notice && (
          <div className="mb-6 flex items-center gap-3 rounded-xl border border-[#E6DED3] bg-white px-5 py-4 text-sm text-[#796D61]">
            <AlertCircle
              size={17}
              className="shrink-0 text-[#A17C50]"
            />
            {notice}
          </div>
        )}

        {/* Loading */}
        {loading ? (
          <div className="flex min-h-[350px] flex-col items-center justify-center">
            <RefreshCw
              size={27}
              className="animate-spin text-[#A17C50]"
            />

            <p className="mt-4 text-sm text-[#968A7D]">
              Loading your cart...
            </p>
          </div>
        ) : error ? (
          /* Error */
          <div className="flex min-h-[350px] flex-col items-center justify-center rounded-2xl border border-[#EAE5DE] bg-white px-6 text-center">
            <AlertCircle
              size={34}
              className="text-[#A17C50]"
            />

            <h2 className="mt-4 text-xl font-semibold text-[#211B16]">
              Something went wrong
            </h2>

            <p className="mt-2 max-w-md text-sm text-[#968A7D]">
              {error}
            </p>

            <button
              onClick={loadCart}
              className="mt-6 rounded-full bg-[#211B16] px-7 py-3 text-sm font-semibold text-white transition hover:bg-[#A17C50]"
            >
              Try Again
            </button>
          </div>
        ) : items.length === 0 ? (
          /* Empty cart */
          <div className="flex min-h-[400px] flex-col items-center justify-center rounded-2xl border border-[#EAE5DE] bg-white px-6 py-14 text-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#F3EDE4] text-[#A17C50]">
              <ShoppingBag size={33} strokeWidth={1.3} />
            </div>

            <p className="mt-6 text-xs font-bold uppercase tracking-[0.25em] text-[#A17C50]">
              Nothing here yet
            </p>

            <h2 className="mt-3 text-2xl font-semibold text-[#211B16] sm:text-3xl">
              Your cart is waiting.
            </h2>

            <p className="mt-3 max-w-md text-sm leading-6 text-[#968A7D]">
              Discover thoughtfully designed furniture and find
              the perfect pieces to make your space feel like home.
            </p>

            <Link
              to="/products"
              className="mt-7 inline-flex items-center gap-3 rounded-full bg-[#211B16] px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-[#A17C50]"
            >
              Explore Furniture
              <ArrowRight size={16} />
            </Link>
          </div>
        ) : (
          /* Cart content */
          <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-[1fr_350px] xl:gap-9">

            {/* Cart items */}
            <section className="overflow-hidden rounded-2xl border border-[#EAE5DE] bg-white">

              {/* Items heading */}
              <div className="flex items-center justify-between border-b border-[#EEE9E2] px-5 py-5 sm:px-7">
                <div>
                  <h2 className="text-lg font-semibold text-[#211B16]">
                    Your Items
                  </h2>

                  <p className="mt-1 text-sm text-[#968A7D]">
                    {items.length} unique{" "}
                    {items.length === 1 ? "product" : "products"}
                  </p>
                </div>

                <button
                  onClick={handleClearCart}
                  disabled={clearing}
                  className="flex items-center gap-2 text-xs font-semibold text-[#968A7D] transition hover:text-red-600 disabled:opacity-50"
                >
                  <Trash2 size={15} />
                  {clearing ? "Clearing..." : "Clear Cart"}
                </button>
              </div>

              {/* Product list */}
              <div className="divide-y divide-[#EEE9E2]">
                {items.map((item) => {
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
                      className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:gap-6 sm:p-6"
                    >

                      {/* Product image */}
                      <div className="mx-auto h-32 w-32 shrink-0 overflow-hidden rounded-xl bg-[#F5F1EB] sm:mx-0 sm:h-32 sm:w-32 lg:h-36 lg:w-36">
                        {productImage ? (
                          <>
                            <img
                              src={productImage}
                              alt={item.product_name || "Furniture"}
                              loading="lazy"
                              className="h-full w-full object-cover transition duration-500 hover:scale-105"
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

                            <div className="hidden h-full w-full items-center justify-center text-[#B8AA99]">
                              <PackageCheck
                                size={34}
                                strokeWidth={1.2}
                              />
                            </div>
                          </>
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-[#B8AA99]">
                            <PackageCheck
                              size={34}
                              strokeWidth={1.2}
                            />
                          </div>
                        )}
                      </div>

                      {/* Product details */}
                      <div className="flex min-w-0 flex-1 flex-col justify-between gap-4">
                        <div>
                          <h3 className="text-base font-semibold leading-snug text-[#211B16] sm:text-lg">
                            {item.product_name}
                          </h3>

                          {item.variant_name && (
                            <p className="mt-1 text-sm text-[#796D61]">
                              {item.variant_name}
                            </p>
                          )}

                          {variants.length > 0 && (
                            <div className="mt-3 flex flex-wrap gap-2">
                              {variants.map((value) => (
                                <span
                                  key={value}
                                  className="rounded-full border border-[#EAE5DE] bg-[#FAF8F4] px-3 py-1.5 text-xs text-[#796D61]"
                                >
                                  {value}
                                </span>
                              ))}
                            </div>
                          )}

                          {item.sku && (
                            <p className="mt-3 text-xs tracking-wide text-[#A99D90]">
                              SKU: {item.sku}
                            </p>
                          )}
                        </div>

                        {/* Quantity and remove */}
                        <div className="flex flex-wrap items-center gap-4">
                          <div className="flex h-10 items-center rounded-full border border-[#E6DED3]">
                            <button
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
                              className="flex h-10 w-10 items-center justify-center text-[#796D61] transition hover:text-[#A17C50] disabled:opacity-30"
                              aria-label="Decrease quantity"
                            >
                              <Minus size={15} />
                            </button>

                            <span className="min-w-8 text-center text-sm font-semibold text-[#211B16]">
                              {isUpdating ? "..." : item.quantity}
                            </span>

                            <button
                              onClick={() =>
                                updateQuantity(
                                  item,
                                  Number(item.quantity) + 1
                                )
                              }
                              disabled={isUpdating}
                              className="flex h-10 w-10 items-center justify-center text-[#796D61] transition hover:text-[#A17C50] disabled:opacity-30"
                              aria-label="Increase quantity"
                            >
                              <Plus size={15} />
                            </button>
                          </div>

                          <button
                            onClick={() => handleRemove(item.id)}
                            disabled={isRemoving}
                            className="flex items-center gap-2 text-xs font-semibold text-[#A99D90] transition hover:text-red-600 disabled:opacity-40"
                          >
                            <Trash2 size={15} />
                            {isRemoving ? "Removing..." : "Remove"}
                          </button>
                        </div>
                      </div>

                      {/* Price details */}
                      <div className="flex shrink-0 items-center justify-between gap-5 border-t border-[#F0ECE6] pt-4 sm:block sm:border-0 sm:pt-0 sm:text-right">
                        <div>
                          <p className="text-xs text-[#A99D90]">
                            Unit Price
                          </p>

                          <p className="mt-1 text-sm font-medium text-[#796D61]">
                            {formatPrice(item.unit_price)}
                          </p>
                        </div>

                        <div className="sm:mt-4">
                          <p className="text-xs text-[#A99D90]">
                            Subtotal
                          </p>

                          <p className="mt-1 text-base font-bold text-[#211B16]">
                            {formatPrice(itemSubtotal)}
                          </p>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>

              {/* Continue shopping */}
              <div className="border-t border-[#EEE9E2] bg-[#FAF8F4] px-5 py-5 sm:px-7">
                <Link
                  to="/products"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#796D61] transition hover:text-[#A17C50]"
                >
                  <ArrowLeft size={16} />
                  Continue Shopping
                </Link>
              </div>
            </section>

            {/* Order summary */}
            <aside className="rounded-2xl border border-[#EAE5DE] bg-white p-6 sm:p-7 lg:sticky lg:top-28">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#A17C50]">
                Your Order
              </p>

              <h2 className="mt-2 text-xl font-semibold text-[#211B16] sm:text-2xl">
                Order Summary
              </h2>

              <div className="mt-7 space-y-4 border-b border-[#EEE9E2] pb-6">
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="text-[#968A7D]">
                    Subtotal ({totalQuantity} items)
                  </span>

                  <span className="font-semibold text-[#39332D]">
                    {formatPrice(subtotal)}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="text-[#968A7D]">
                    Shipping
                  </span>

                  <span className="text-xs font-semibold text-[#A17C50]">
                    Calculated at checkout
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="text-[#968A7D]">
                    Tax
                  </span>

                  <span className="text-xs text-[#968A7D]">
                    Calculated at checkout
                  </span>
                </div>
              </div>

              {/* Total */}
              <div className="flex items-center justify-between gap-3 py-5">
                <span className="text-sm font-semibold text-[#211B16]">
                  Estimated Total
                </span>

                <span className="text-xl font-bold tracking-tight text-[#211B16]">
                  {formatPrice(subtotal)}
                </span>
              </div>

              {/* Checkout button */}
              <button
                onClick={handleCheckout}
                className="flex w-full items-center justify-center gap-3 rounded-full bg-[#211B16] px-5 py-4 text-sm font-semibold text-white transition hover:bg-[#A17C50]"
              >
                Proceed to Checkout
                <ArrowRight size={16} />
              </button>

              {/* Shopping information */}
              <div className="mt-6 space-y-4 border-t border-[#EEE9E2] pt-5">

                <div className="flex items-start gap-3">
                  <ShieldCheck
                    size={19}
                    className="mt-0.5 shrink-0 text-[#A17C50]"
                  />

                  <div>
                    <p className="text-sm font-semibold text-[#39332D]">
                      Secure Shopping
                    </p>

                    <p className="mt-1 text-xs leading-5 text-[#A99D90]">
                      Your account and shopping information are protected.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Truck
                    size={19}
                    className="mt-0.5 shrink-0 text-[#A17C50]"
                  />

                  <div>
                    <p className="text-sm font-semibold text-[#39332D]">
                      Delivery Information
                    </p>

                    <p className="mt-1 text-xs leading-5 text-[#A99D90]">
                      Delivery options and charges will be shown during checkout.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <PackageCheck
                    size={19}
                    className="mt-0.5 shrink-0 text-[#A17C50]"
                  />

                  <div>
                    <p className="text-sm font-semibold text-[#39332D]">
                      Carefully Selected
                    </p>

                    <p className="mt-1 text-xs leading-5 text-[#A99D90]">
                      Thoughtful furniture for meaningful spaces.
                    </p>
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