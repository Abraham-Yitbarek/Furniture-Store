
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Heart,
  ShoppingBag,
  ShoppingCart,
  Trash2,
  RefreshCw,
  PackageCheck,
  ShieldCheck,
  AlertCircle,
  Sparkles,
  Bookmark,
} from "lucide-react";

import CustomerNavbar from "../components/layout/CustomerNavbar.jsx";
import Footer from "../components/layout/Footer.jsx";

import {
  getWishlists,
  getWishlistById,
  createWishlist,
  removeFromWishlist,
} from "../services/wishlistApi.js";

import { addToCart } from "../services/cartApi.js";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

// ============================================================
// IMAGE HELPERS
// ============================================================

const imageUrl = (url) => {
  if (!url || typeof url !== "string") return null;

  const cleanUrl = url.trim();

  if (!cleanUrl) return null;

  if (/^https?:\/\//i.test(cleanUrl)) return cleanUrl;

  if (cleanUrl.startsWith("//")) return `https:${cleanUrl}`;

  const serverUrl = API_URL.replace(/\/api\/?$/, "").replace(/\/$/, "");

  return `${serverUrl}${cleanUrl.startsWith("/") ? "" : "/"}${cleanUrl}`;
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

    if (cleanValue.startsWith("[") || cleanValue.startsWith("{")) {
      try {
        return getImageValue(JSON.parse(cleanValue));
      } catch {
        return cleanValue;
      }
    }

    return cleanValue;
  }

  if (typeof value === "object") {
    const possibleKeys = [
      "url",
      "secure_url",
      "image_url",
      "imageUrl",
      "src",
      "path",
      "image",
      "thumbnail",
      "original_url",
    ];

    for (const key of possibleKeys) {
      if (value[key]) {
        const result = getImageValue(value[key]);
        if (result) return result;
      }
    }
  }

  return null;
};

const getWishlistItemImage = (item) => {
  if (!item) return null;

  const possibleImages = [
    item.product_image_url,
    item.productImageUrl,
    item.product_image,
    item.productImage,
    item.image_url,
    item.imageUrl,
    item.image,
    item.images,
    item.product_images,
    item.productImages,
    item.thumbnail,

    item.product?.product_image_url,
    item.product?.productImageUrl,
    item.product?.product_image,
    item.product?.productImage,
    item.product?.image_url,
    item.product?.imageUrl,
    item.product?.image,
    item.product?.images,
    item.product?.thumbnail,

    item.variant?.image_url,
    item.variant?.imageUrl,
    item.variant?.image,
    item.variant?.images,

    item.product_variant?.image_url,
    item.product_variant?.imageUrl,
    item.product_variant?.image,
    item.product_variant?.images,
  ];

  for (const candidate of possibleImages) {
    const image = getImageValue(candidate);

    if (image) return imageUrl(image);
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

const getStoredToken = () => {
  try {
    const storedUser = localStorage.getItem("fernwood_user");
    const user = storedUser ? JSON.parse(storedUser) : null;

    return user?.token || null;
  } catch {
    return null;
  }
};

const isDefaultWishlist = (wishlist) =>
  wishlist?.is_default === true ||
  wishlist?.is_default === "true";

// ============================================================
// WISHLIST COMPONENT
// ============================================================

const Wishlist = () => {
  const [wishlist, setWishlist] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [authRequired, setAuthRequired] = useState(false);

  const [removingId, setRemovingId] = useState(null);
  const [addingId, setAddingId] = useState(null);

  const [successMessage, setSuccessMessage] = useState("");

  // ============================================================
  // LOAD WISHLIST
  // ============================================================

  const loadWishlist = useCallback(async () => {
    setLoading(true);
    setError("");
    setSuccessMessage("");

    if (!getStoredToken()) {
      setAuthRequired(true);
      setWishlist(null);
      setLoading(false);
      return;
    }

    setAuthRequired(false);

    try {
      const wishlists = await getWishlists();

      let selectedWishlist = Array.isArray(wishlists)
        ? wishlists.find(isDefaultWishlist)
        : null;

      if (
        !selectedWishlist &&
        Array.isArray(wishlists) &&
        wishlists.length > 0
      ) {
        selectedWishlist = wishlists[0];
      }

      if (!selectedWishlist) {
        selectedWishlist = await createWishlist({
          name: "My Wishlist",
          isDefault: true,
        });
      }

      if (!selectedWishlist?.id) {
        throw new Error("Unable to identify your wishlist.");
      }

      const fullWishlist = await getWishlistById(selectedWishlist.id);

      console.log("WISHLIST API RESPONSE:", fullWishlist);
      console.log("WISHLIST ITEMS:", fullWishlist?.items);

      console.table(
        (fullWishlist?.items || []).map((item) => ({
          id: item.id,
          product_name: item.product_name,
          product_image_url: item.product_image_url,
          product_image: item.product_image,
          image_url: item.image_url,
          image: item.image,
          images: JSON.stringify(item.images),
          product: JSON.stringify(item.product),
          variant: JSON.stringify(item.variant),
          product_variant: JSON.stringify(item.product_variant),
        }))
      );

      (fullWishlist?.items || []).forEach((item) => {
        console.log(
          `IMAGE DETECTED FOR ${item.product_name || item.id}:`,
          getWishlistItemImage(item)
        );
      });

      setWishlist(fullWishlist);
    } catch (err) {
      console.error("WISHLIST LOADING ERROR:", err);

      const message = err.message?.toLowerCase() || "";

      if (
        message.includes("unauthorized") ||
        message.includes("token") ||
        message.includes("not authorized")
      ) {
        setAuthRequired(true);
      } else {
        setError(err.message || "Unable to load your wishlist.");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadWishlist();
  }, [loadWishlist]);

  // ============================================================
  // REMOVE SAVED ITEM
  // ============================================================

  const handleRemove = async (itemId) => {
    setRemovingId(itemId);
    setError("");
    setSuccessMessage("");

    try {
      await removeFromWishlist(itemId);

      setWishlist((previous) => ({
        ...previous,
        items: (previous?.items || []).filter(
          (item) => Number(item.id) !== Number(itemId)
        ),
      }));

      setSuccessMessage("Item removed from your wishlist.");
    } catch (err) {
      setError(err.message || "Unable to remove this item.");
    } finally {
      setRemovingId(null);
    }
  };

  // ============================================================
  // ADD TO CART AND REMOVE FROM WISHLIST
  // ============================================================

  const handleAddToCart = async (item) => {
    setAddingId(item.id);
    setError("");
    setSuccessMessage("");

    try {
      await addToCart({
        product_variant_id: item.product_variant_id,
        quantity: 1,
      });
    } catch (err) {
      setError(err.message || "Unable to add this item to your cart.");
      setAddingId(null);
      return;
    }

    try {
      await removeFromWishlist(item.id);

      setWishlist((previous) => ({
        ...previous,
        items: (previous?.items || []).filter(
          (savedItem) => Number(savedItem.id) !== Number(item.id)
        ),
      }));

      setSuccessMessage(
        `${item.product_name} has been added to your cart and removed from your wishlist.`
      );
    } catch (err) {
      console.error(
        "PRODUCT ADDED TO CART BUT WISHLIST REMOVAL FAILED:",
        err
      );

      setError(
        `${item.product_name} was added to your cart, but could not be removed from your wishlist. Please try removing it again.`
      );
    } finally {
      setAddingId(null);
    }
  };

  // ============================================================
  // SUMMARY
  // ============================================================

  const items = wishlist?.items || [];
  const totalItems = items.length;

  const totalValue = items.reduce((total, item) => {
    const regularPrice = Number(item.price || 0);
    const discountPrice = Number(item.discount_price || 0);

    const effectivePrice =
      discountPrice > 0 && discountPrice < regularPrice
        ? discountPrice
        : regularPrice;

    return total + effectivePrice;
  }, 0);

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
                  Your Personal Collection
                </p>

                <h1 className="text-4xl font-semibold tracking-tight text-[#211B16] sm:text-5xl lg:text-[56px]">
                  My Wishlist
                  <span className="text-[#A17C50]">.</span>
                </h1>

                <p className="mt-4 max-w-lg text-sm leading-7 text-[#968A7D] sm:text-base">
                  Keep your favorite furniture pieces close until
                  you're ready to make them yours.
                </p>

                <div className="mt-6 flex items-center gap-2 text-xs font-medium text-[#A17C50]">
                  <Bookmark size={15} />
                  A place for the pieces you love
                </div>
              </div>

              {!loading && !authRequired && !error && (
                <div className="grid min-w-0 grid-cols-2 gap-3 sm:w-[300px] sm:shrink-0">
                  <div className="min-w-0 rounded-xl bg-[#F8F5EF] p-4 sm:p-5">
                    <div className="flex items-center gap-2 text-[#A17C50]">
                      <Heart size={15} className="shrink-0" />
                      <p className="text-[10px] font-bold uppercase tracking-[0.15em]">
                        Saved Pieces
                      </p>
                    </div>

                    <p className="mt-3 text-3xl font-semibold tracking-tight text-[#211B16]">
                      {String(totalItems).padStart(2, "0")}
                    </p>
                  </div>

                  <div className="min-w-0 rounded-xl bg-[#F8F5EF] p-4 sm:p-5">
                    <div className="flex items-center gap-2 text-[#A17C50]">
                      <ShoppingBag size={15} className="shrink-0" />
                      <p className="text-[10px] font-bold uppercase tracking-[0.15em]">
                        Total Value
                      </p>
                    </div>

                    <p className="mt-3 break-words text-lg font-semibold leading-tight tracking-tight text-[#211B16] sm:text-xl lg:text-2xl">
                      {formatPrice(totalValue)}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* SUCCESS MESSAGE */}
        {successMessage && (
          <div className="mb-6 flex items-center gap-3 rounded-xl border border-[#E6DED3] bg-white px-5 py-4 text-sm text-[#796D61] shadow-sm">
            <ShieldCheck
              size={19}
              className="shrink-0 text-[#A17C50]"
            />
            {successMessage}
          </div>
        )}

        {/* ERROR MESSAGE */}
        {error && (
          <div className="mb-6 flex items-center gap-3 rounded-xl border border-red-200 bg-white px-5 py-4 text-sm text-red-700">
            <AlertCircle size={18} className="shrink-0" />
            <span>{error}</span>

            <button
              type="button"
              onClick={loadWishlist}
              className="ml-auto shrink-0 font-semibold underline"
            >
              Try Again
            </button>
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
              Loading your wishlist...
            </p>
          </div>
        ) : authRequired ? (
          <section className="flex min-h-[420px] flex-col items-center justify-center rounded-2xl border border-[#EAE5DE] bg-white px-6 py-14 text-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#F3EDE4] text-[#A17C50]">
              <Heart size={34} strokeWidth={1.3} />
            </div>

            <p className="mt-6 text-xs font-bold uppercase tracking-[0.25em] text-[#A17C50]">
              Your Collection
            </p>

            <h2 className="mt-3 text-2xl font-semibold text-[#211B16] sm:text-3xl">
              Your wishlist is waiting.
            </h2>

            <p className="mt-3 max-w-md text-sm leading-6 text-[#968A7D]">
              Sign in to view and manage your saved furniture
              pieces. Your collection will be available whenever
              you return.
            </p>

            <Link
              to="/login"
              className="mt-7 inline-flex items-center gap-3 rounded-full bg-[#211B16] px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-[#A17C50]"
            >
              Sign In
              <ArrowRight size={16} />
            </Link>

            <Link
              to="/register"
              className="mt-5 text-sm font-medium text-[#A17C50] transition hover:text-[#796D61]"
            >
              Create an account
            </Link>
          </section>
        ) : !error && totalItems === 0 ? (
          <section className="relative flex min-h-[420px] flex-col items-center justify-center overflow-hidden rounded-2xl border border-[#EAE5DE] bg-white px-6 py-14 text-center">
            <div className="pointer-events-none absolute -right-12 -top-16 h-52 w-52 rounded-full border border-[#F0E9DF]" />
            <div className="pointer-events-none absolute -bottom-20 -left-12 h-56 w-56 rounded-full border border-[#F0E9DF]" />

            <div className="relative flex h-20 w-20 items-center justify-center rounded-full bg-[#F3EDE4] text-[#A17C50]">
              <Heart size={35} strokeWidth={1.3} />
            </div>

            <p className="relative mt-6 text-xs font-bold uppercase tracking-[0.25em] text-[#A17C50]">
              Nothing Saved Yet
            </p>

            <h2 className="relative mt-3 text-2xl font-semibold text-[#211B16] sm:text-3xl">
              Your wishlist is waiting.
            </h2>

            <p className="relative mt-3 max-w-md text-sm leading-6 text-[#968A7D]">
              Discover thoughtfully designed furniture and save
              the pieces you love. They'll be waiting here when
              you're ready.
            </p>

            <Link
              to="/products"
              className="relative mt-7 inline-flex items-center gap-3 rounded-full bg-[#211B16] px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-[#A17C50]"
            >
              Explore Furniture
              <ArrowRight size={16} />
            </Link>
          </section>
        ) : !error ? (
          <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-[1fr_310px] xl:gap-9">

            {/* SAVED ITEMS */}
            <section className="overflow-hidden rounded-2xl border border-[#EAE5DE] bg-white shadow-[0_8px_30px_rgba(54,40,25,0.035)]">

              <div className="flex items-center justify-between border-b border-[#EEE9E2] px-5 py-6 sm:px-7">
                <div>
                  <div className="flex items-center gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F3EDE4] text-[#A17C50]">
                      <Heart size={15} />
                    </div>

                    <h2 className="text-lg font-semibold text-[#211B16]">
                      Saved Furniture
                    </h2>
                  </div>

                  <p className="mt-2 pl-10 text-xs text-[#968A7D]">
                    {totalItems} saved{" "}
                    {totalItems === 1 ? "piece" : "pieces"} in your collection
                  </p>
                </div>

                <Link
                  to="/products"
                  className="hidden items-center gap-2 rounded-full border border-[#EAE5DE] px-4 py-2.5 text-xs font-semibold text-[#796D61] transition hover:border-[#A17C50] hover:text-[#A17C50] sm:flex"
                >
                  Explore More
                  <ArrowRight size={14} />
                </Link>
              </div>

              <div className="divide-y divide-[#EEE9E2]">
                {items.map((item, index) => {
                  const regularPrice = Number(item.price || 0);
                  const discountPrice = Number(item.discount_price || 0);

                  const hasDiscount =
                    discountPrice > 0 &&
                    discountPrice < regularPrice;

                  const displayedPrice = hasDiscount
                    ? discountPrice
                    : regularPrice;

                  const productImage = getWishlistItemImage(item);

                  return (
                    <article
                      key={item.id}
                      className="group relative flex flex-col gap-5 p-5 transition-colors duration-300 hover:bg-[#FCFAF7] sm:flex-row sm:items-center sm:gap-6 sm:p-6"
                    >
                      {/* PRODUCT IMAGE */}
                      <div className="relative mx-auto h-52 w-full shrink-0 overflow-hidden rounded-xl bg-[#F5F1EB] sm:mx-0 sm:h-36 sm:w-36 lg:h-40 lg:w-40">
                        <div className="absolute inset-0 z-0 bg-gradient-to-br from-[#F5F1EB] to-[#EAE2D7]" />

                        {productImage ? (
                          <>
                            <img
                              src={productImage}
                              alt={item.product_name || "Furniture"}
                              loading="lazy"
                              className="relative z-10 h-full w-full object-cover transition duration-700 group-hover:scale-110"
                              onError={(event) => {
                                console.error(
                                  "WISHLIST IMAGE FAILED:",
                                  productImage
                                );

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
                              <PackageCheck size={38} strokeWidth={1.2} />
                            </div>
                          </>
                        ) : (
                          <div className="relative z-10 flex h-full w-full items-center justify-center text-[#B8AA99]">
                            <PackageCheck size={38} strokeWidth={1.2} />
                          </div>
                        )}

                        <div className="absolute left-3 top-3 z-20 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-[#A17C50] shadow-sm backdrop-blur">
                          <span className="text-[10px] font-bold">
                            {String(index + 1).padStart(2, "0")}
                          </span>
                        </div>

                        {hasDiscount && (
                          <span className="absolute bottom-3 left-3 z-20 rounded-full bg-[#A17C50] px-3 py-1.5 text-[10px] font-semibold text-white shadow-sm">
                            Special Price
                          </span>
                        )}
                      </div>

                      {/* PRODUCT DETAILS */}
                      <div className="flex min-w-0 flex-1 flex-col justify-between gap-5">
                        <div>
                          <div className="mb-3 flex flex-wrap items-center gap-2">
                            <span className="text-[10px] font-bold uppercase tracking-[0.17em] text-[#A17C50]">
                              {item.sku || "Fernwood Collection"}
                            </span>

                            <span className="rounded-full bg-[#F5F1EB] px-2.5 py-1 text-[10px] font-medium text-[#968A7D]">
                              Saved Item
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

                          {(item.color || item.material || item.size) && (
                            <div className="mt-4 flex flex-wrap gap-2">
                              {item.color && (
                                <span className="rounded-full border border-[#EAE5DE] bg-[#FAF8F4] px-3 py-1.5 text-xs text-[#796D61]">
                                  {item.color}
                                </span>
                              )}

                              {item.material && (
                                <span className="rounded-full border border-[#EAE5DE] bg-[#FAF8F4] px-3 py-1.5 text-xs text-[#796D61]">
                                  {item.material}
                                </span>
                              )}

                              {item.size && (
                                <span className="rounded-full border border-[#EAE5DE] bg-[#FAF8F4] px-3 py-1.5 text-xs text-[#796D61]">
                                  {item.size}
                                </span>
                              )}
                            </div>
                          )}
                        </div>

                        {/* ACTIONS */}
                        <div className="flex flex-wrap items-center gap-4">
                          <button
                            type="button"
                            onClick={() => handleAddToCart(item)}
                            disabled={
                              addingId === item.id ||
                              removingId === item.id
                            }
                            className="inline-flex items-center justify-center gap-2 rounded-full bg-[#211B16] px-5 py-3 text-xs font-semibold text-white shadow-sm transition duration-300 hover:-translate-y-0.5 hover:bg-[#A17C50] hover:shadow-md disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {addingId === item.id ? (
                              <>
                                <RefreshCw size={14} className="animate-spin" />
                                Adding...
                              </>
                            ) : (
                              <>
                                <ShoppingCart size={14} />
                                Add to Bag
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => handleRemove(item.id)}
                            disabled={
                              removingId === item.id ||
                              addingId === item.id
                            }
                            className="inline-flex items-center gap-2 rounded-full px-3 py-2.5 text-xs font-semibold text-[#A99D90] transition hover:bg-red-50 hover:text-red-600 disabled:opacity-40"
                          >
                            <Trash2 size={14} />
                            {removingId === item.id ? "Removing..." : "Remove"}
                          </button>
                        </div>
                      </div>

                      {/* PRICE */}
                      <div className="flex shrink-0 items-center justify-between gap-5 border-t border-[#F0ECE6] pt-4 sm:block sm:border-0 sm:pt-0 sm:text-right">
                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#A99D90]">
                            Your Price
                          </p>

                          <p className="mt-2 text-lg font-bold text-[#211B16]">
                            {formatPrice(displayedPrice)}
                          </p>

                          {hasDiscount && (
                            <p className="mt-1 text-xs text-[#A99D90] line-through">
                              {formatPrice(regularPrice)}
                            </p>
                          )}
                        </div>

                        <div className="hidden sm:mt-5 sm:block">
                          <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#A99D90]">
                            Collection
                          </p>

                          <p className="mt-1.5 text-xs font-semibold text-[#A17C50]">
                            Fernwood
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
                    Still looking for something special?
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

            {/* WISHLIST SUMMARY */}
            <aside className="min-w-0 overflow-hidden rounded-2xl border border-[#EAE5DE] bg-white shadow-[0_8px_30px_rgba(54,40,25,0.035)] lg:sticky lg:top-28">
              <div className="bg-[#211B16] px-6 py-7 text-white sm:px-7">
                <div className="flex items-center justify-between">
                  <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#D4B895]">
                    Your Collection
                  </p>

                  <Heart size={18} className="shrink-0 text-[#D4B895]" />
                </div>

                <h2 className="mt-3 text-2xl font-semibold">
                  Wishlist Summary
                </h2>

                <p className="mt-2 text-xs leading-5 text-[#C5B9AA]">
                  Your favorite pieces, all in one place.
                </p>

                {/* RESPONSIVE TOTAL COLLECTION VALUE */}
                <div className="mt-6 flex min-w-0 items-end justify-between gap-3 border-t border-white/15 pt-5">
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] uppercase tracking-[0.15em] text-[#C5B9AA]">
                      Total Collection Value
                    </p>

                    <p className="mt-2 break-words text-xl font-bold leading-tight tracking-tight text-white sm:text-2xl">
                      {formatPrice(totalValue)}
                    </p>
                  </div>

                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/10 text-[#D4B895]">
                    <ShoppingBag size={19} />
                  </div>
                </div>
              </div>

              <div className="min-w-0 p-6 sm:p-7">
                <div className="space-y-4 border-b border-[#EEE9E2] pb-6">
                  <div className="flex items-center justify-between gap-3 text-sm">
                    <span className="text-[#968A7D]">
                      Saved Pieces
                    </span>

                    <span className="font-semibold text-[#39332D]">
                      {String(totalItems).padStart(2, "0")}
                    </span>
                  </div>

                  <div className="flex min-w-0 items-start justify-between gap-3 text-sm">
                    <span className="shrink-0 text-[#968A7D]">
                      Collection Value
                    </span>

                    <span className="min-w-0 break-words text-right font-semibold leading-tight text-[#39332D]">
                      {formatPrice(totalValue)}
                    </span>
                  </div>
                </div>

                <div className="py-5">
                  <p className="text-xs leading-6 text-[#968A7D]">
                    These pieces are saved to your wishlist. Add any
                    item to your shopping bag whenever you're ready.
                  </p>
                </div>

                <Link
                  to="/cart"
                  className="flex w-full items-center justify-center gap-3 rounded-full bg-[#211B16] px-5 py-4 text-sm font-semibold text-white transition duration-300 hover:-translate-y-0.5 hover:bg-[#A17C50]"
                >
                  View Shopping Bag
                  <ArrowRight size={16} />
                </Link>

                <div className="mt-7 space-y-5 border-t border-[#EEE9E2] pt-6">
                  <div className="flex items-start gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F3EDE4] text-[#A17C50]">
                      <Heart size={16} />
                    </div>

                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#39332D]">
                        Your Favorite Pieces
                      </p>

                      <p className="mt-1 text-xs leading-5 text-[#A99D90]">
                        Keep your favorite furniture together in one place.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F3EDE4] text-[#A17C50]">
                      <ShieldCheck size={16} />
                    </div>

                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#39332D]">
                        Saved to Your Account
                      </p>

                      <p className="mt-1 text-xs leading-5 text-[#A99D90]">
                        Your collection stays connected to your account.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F3EDE4] text-[#A17C50]">
                      <ShoppingBag size={16} />
                    </div>

                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#39332D]">
                        Ready When You Are
                      </p>

                      <p className="mt-1 text-xs leading-5 text-[#A99D90]">
                        Move saved pieces to your cart whenever you're ready.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </aside>
          </div>
        ) : null}
      </main>

      <Footer />
    </div>
  );
};

export default Wishlist;