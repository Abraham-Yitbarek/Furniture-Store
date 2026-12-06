
import { useEffect, useMemo, useState, useCallback } from "react";
import axios from "axios";

import {
  ArrowRight,
  Check,
  Minus,
  Plus,
  ShoppingBag,
  ShieldCheck,
  Truck,
  X,
  PackageCheck,
  Sparkles,
  Star,
  Send,
  Pencil,
  Trash2,
  UserRound,
  MessageSquare,
  LoaderCircle,
} from "lucide-react";

import { getProductVariants } from "../../services/productApi.js";
import { addToCart } from "../../services/cartApi.js";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const SERVER_URL = API_URL.replace(/\/api\/?$/, "");

const imageUrl = (image) => {
  if (!image) return null;

  if (image.startsWith("http")) return image;

  return `${SERVER_URL}${image.startsWith("/") ? "" : "/"}${image}`;
};

const formatPrice = (price) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(Number(price || 0));

const formatDate = (date) => {
  if (!date) return "";

  return new Date(date).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
};

// ============================================================
// AUTHENTICATION HELPERS
// ============================================================

const getStoredUser = () => {
  try {
    const stored = localStorage.getItem("fernwood_user");

    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
};

const getAuthToken = () => {
  const stored = getStoredUser();

  return stored?.token || null;
};

const getCurrentUserId = () => {
  const stored = getStoredUser();

  return Number(stored?.id || stored?.user?.id || 0);
};

const getAuthHeaders = () => {
  const token = getAuthToken();

  if (!token) {
    throw new Error("Please sign in to continue.");
  }

  return {
    Authorization: `Bearer ${token}`,
  };
};

// ============================================================
// STAR DISPLAY
// ============================================================

function RatingStars({
  rating = 0,
  size = 17,
  interactive = false,
  onChange,
}) {
  const [hoveredRating, setHoveredRating] = useState(0);

  const displayedRating = interactive
    ? hoveredRating || rating
    : rating;

  return (
    <div
      className="flex items-center gap-1"
      onMouseLeave={() => {
        if (interactive) setHoveredRating(0);
      }}
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          disabled={!interactive}
          onMouseEnter={() => {
            if (interactive) setHoveredRating(star);
          }}
          onClick={() => {
            if (interactive) onChange?.(star);
          }}
          aria-label={`${star} star${star > 1 ? "s" : ""}`}
          className={`transition ${
            interactive
              ? "cursor-pointer hover:scale-110"
              : "cursor-default"
          }`}
        >
          <Star
            size={size}
            fill={
              star <= displayedRating
                ? "#A17C50"
                : "transparent"
            }
            color={
              star <= displayedRating
                ? "#A17C50"
                : "#D8CFC3"
            }
            strokeWidth={1.7}
          />
        </button>
      ))}
    </div>
  );
}

// ============================================================
// PRODUCT DETAILS COMPONENT
// ============================================================

function ProductDetails({ product, onClose }) {
  // Product variants
  const [variants, setVariants] = useState([]);
  const [selectedVariantId, setSelectedVariantId] = useState("");
  const [selectedImage, setSelectedImage] = useState("");
  const [quantity, setQuantity] = useState(1);

  // Product loading
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Reviews
  const [reviews, setReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [reviewsError, setReviewsError] = useState("");

  const [averageRating, setAverageRating] = useState(
    Number(product.rating || 0)
  );

  const [reviewCount, setReviewCount] = useState(
    Number(product.num_reviews || 0)
  );

  const [reviewRating, setReviewRating] = useState(0);
  const [reviewComment, setReviewComment] = useState("");

  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewSuccess, setReviewSuccess] = useState("");
  const [reviewError, setReviewError] = useState("");

  const [editingReview, setEditingReview] = useState(false);
  const [deletingReview, setDeletingReview] = useState(false);

  const currentUserId = getCurrentUserId();

  const myReview = useMemo(
    () =>
      reviews.find(
        (review) =>
          Number(review.user_id) === currentUserId &&
          currentUserId > 0
      ) || null,
    [reviews, currentUserId]
  );

  // ============================================================
  // CLOSE MODAL WITH ESCAPE
  // ============================================================

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;

      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

  // ============================================================
  // LOAD PRODUCT VARIANTS
  // ============================================================

  useEffect(() => {
    let active = true;

    const loadVariants = async () => {
      setLoading(true);
      setError("");
      setSuccess("");
      setVariants([]);
      setSelectedVariantId("");
      setSelectedImage("");
      setQuantity(1);

      try {
        const variantData = await getProductVariants(product.id);

        if (!active) return;

        const availableVariants = (variantData || []).filter(
          (variant) => variant.is_active !== false
        );

        setVariants(availableVariants);

        const defaultVariant =
          availableVariants.find(
            (variant) => Number(variant.count_in_stock) > 0
          ) || availableVariants[0];

        setSelectedVariantId(String(defaultVariant?.id || ""));

        const productImages = Array.isArray(product.images)
          ? product.images
          : product.images
            ? [product.images]
            : [];

        const allImages = [
          ...new Set([
            ...productImages,
            ...availableVariants.map(
              (variant) => variant.image_url
            ),
          ].filter(Boolean)),
        ];

        setSelectedImage(allImages[0] || "");
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message ||
              "Unable to load product options."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadVariants();

    return () => {
      active = false;
    };
  }, [product.id]);

  // ============================================================
  // LOAD PRODUCT REVIEWS
  // ============================================================

  const loadReviews = useCallback(async () => {
    setReviewsLoading(true);
    setReviewsError("");

    try {
      const response = await axios.get(
        `${API_URL}/reviews/product/${product.id}`
      );

      const data = response.data;

      setReviews(data.reviews || []);
      setAverageRating(Number(data.averageRating || 0));
      setReviewCount(Number(data.count || 0));
    } catch (err) {
      setReviewsError(
        err.response?.data?.message ||
          "Unable to load customer reviews."
      );
    } finally {
      setReviewsLoading(false);
    }
  }, [product.id]);

  useEffect(() => {
    setReviews([]);
    setAverageRating(Number(product.rating || 0));
    setReviewCount(Number(product.num_reviews || 0));

    setReviewRating(0);
    setReviewComment("");
    setReviewSuccess("");
    setReviewError("");
    setEditingReview(false);

    loadReviews();
  }, [product.id, loadReviews]);

  // ============================================================
  // SELECTED VARIANT
  // ============================================================

  const selectedVariant = useMemo(
    () =>
      variants.find(
        (variant) => String(variant.id) === selectedVariantId
      ) || null,
    [variants, selectedVariantId]
  );

  // ============================================================
  // PRODUCT IMAGES
  // ============================================================

  const images = useMemo(() => {
    const productImages = Array.isArray(product.images)
      ? product.images
      : product.images
        ? [product.images]
        : [];

    return [
      ...new Set([
        ...productImages,
        ...variants.map((variant) => variant.image_url),
      ].filter(Boolean)),
    ];
  }, [product, variants]);

  // ============================================================
  // PRICE AND STOCK
  // ============================================================

  const price = Number(
    selectedVariant?.discount_price > 0
      ? selectedVariant.discount_price
      : selectedVariant?.price ??
          (Number(product.discount_price) > 0
            ? product.discount_price
            : product.price) ?? 0
  );

  const originalPrice = Number(
    selectedVariant?.price ?? product.price ?? 0
  );

  const stock = Number(
    selectedVariant?.count_in_stock ??
      product.count_in_stock ??
      0
  );

  const hasDiscount = originalPrice > price;

  // ============================================================
  // AVAILABLE OPTIONS
  // ============================================================

  const availableColors = [
    ...new Set(
      variants.map((variant) => variant.color).filter(Boolean)
    ),
  ];

  const availableMaterials = [
    ...new Set(
      variants.map((variant) => variant.material).filter(Boolean)
    ),
  ];

  // ============================================================
  // CHANGE VARIANT
  // ============================================================

  const changeVariant = (field, value) => {
    const matchingVariant = variants.find((variant) => {
      const matchesField =
        String(variant[field] || "").toLowerCase() ===
        String(value).toLowerCase();

      const otherField =
        field === "color" ? "material" : "color";

      const matchesOther =
        !selectedVariant?.[otherField] ||
        !variant[otherField] ||
        String(variant[otherField]).toLowerCase() ===
          String(selectedVariant[otherField]).toLowerCase();

      return matchesField && matchesOther;
    });

    if (matchingVariant) {
      setSelectedVariantId(String(matchingVariant.id));
      setQuantity(1);
      setError("");
      setSuccess("");

      if (matchingVariant.image_url) {
        setSelectedImage(matchingVariant.image_url);
      }
    }
  };

  // ============================================================
  // ADD TO CART
  // ============================================================

  const handleAddToCart = async () => {
    if (!selectedVariant) {
      setError("No available product variant was found.");
      return;
    }

    if (stock < 1) {
      setError("This variant is currently out of stock.");
      return;
    }

    if (quantity > stock) {
      setError(`Only ${stock} items are currently available.`);
      return;
    }

    setAdding(true);
    setError("");
    setSuccess("");

    try {
      await addToCart({
        product_variant_id: selectedVariant.id,
        quantity,
        unit_price: price,
      });

      setSuccess("Successfully added to your shopping bag.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to add this product to your cart."
      );
    } finally {
      setAdding(false);
    }
  };

  // ============================================================
  // SUBMIT REVIEW
  // ============================================================

  const handleSubmitReview = async (event) => {
    event.preventDefault();

    setReviewError("");
    setReviewSuccess("");

    if (!getAuthToken()) {
      setReviewError(
        "Please sign in to submit a product review."
      );
      return;
    }

    if (reviewRating < 1 || reviewRating > 5) {
      setReviewError("Please select a star rating.");
      return;
    }

    if (!reviewComment.trim()) {
      setReviewError("Please write your review.");
      return;
    }

    if (reviewComment.trim().length > 2000) {
      setReviewError(
        "Your review cannot exceed 2000 characters."
      );
      return;
    }

    setSubmittingReview(true);

    try {
      const headers = getAuthHeaders();

      if (editingReview && myReview) {
        await axios.put(
          `${API_URL}/reviews/${myReview.id}`,
          {
            rating: reviewRating,
            comment: reviewComment.trim(),
          },
          { headers }
        );

        setReviewSuccess("Your review has been updated.");
      } else {
        await axios.post(
          `${API_URL}/reviews/product/${product.id}`,
          {
            rating: reviewRating,
            comment: reviewComment.trim(),
          },
          { headers }
        );

        setReviewSuccess("Thank you! Your review was submitted.");
      }

      setReviewRating(0);
      setReviewComment("");
      setEditingReview(false);

      await loadReviews();
    } catch (err) {
      setReviewError(
        err.response?.data?.message ||
          err.message ||
          "Unable to submit your review."
      );
    } finally {
      setSubmittingReview(false);
    }
  };

  // ============================================================
  // EDIT REVIEW
  // ============================================================

  const handleEditReview = () => {
    if (!myReview) return;

    setReviewRating(Number(myReview.rating));
    setReviewComment(myReview.comment || "");

    setEditingReview(true);
    setReviewError("");
    setReviewSuccess("");

    document.getElementById("fernwood-review-form")?.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
  };

  // ============================================================
  // CANCEL REVIEW EDIT
  // ============================================================

  const cancelReviewEdit = () => {
    setEditingReview(false);
    setReviewRating(0);
    setReviewComment("");
    setReviewError("");
    setReviewSuccess("");
  };

  // ============================================================
  // DELETE OWN REVIEW
  // ============================================================

  const handleDeleteReview = async () => {
    if (!myReview) return;

    const confirmed = window.confirm(
      "Are you sure you want to delete your review?"
    );

    if (!confirmed) return;

    setDeletingReview(true);
    setReviewError("");
    setReviewSuccess("");

    try {
      await axios.delete(
        `${API_URL}/reviews/${myReview.id}`,
        {
          headers: getAuthHeaders(),
        }
      );

      setReviewRating(0);
      setReviewComment("");
      setEditingReview(false);

      setReviewSuccess("Your review has been deleted.");

      await loadReviews();
    } catch (err) {
      setReviewError(
        err.response?.data?.message ||
          "Unable to delete your review."
      );
    } finally {
      setDeletingReview(false);
    }
  };

  // ============================================================
  // REVIEW SECTION
  // ============================================================

  const renderReviews = () => (
    <section className="mt-9 border-t border-[#E5DED4] pt-7">
      {/* Heading */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#A17C50]">
            Customer experiences
          </p>

          <h3 className="mt-2 text-2xl font-semibold tracking-tight text-[#211B16]">
            Reviews & Ratings
          </h3>

          <p className="mt-2 text-sm text-[#82776B]">
            Discover what customers think about this piece.
          </p>
        </div>

        <div className="flex items-center gap-3 rounded-xl border border-[#E5DED4] bg-white/60 px-4 py-3">
          <div className="text-center">
            <p className="text-3xl font-semibold text-[#211B16]">
              {averageRating.toFixed(1)}
            </p>

            <RatingStars rating={averageRating} size={13} />

            <p className="mt-1 text-[10px] uppercase tracking-wider text-[#82776B]">
              {reviewCount} reviews
            </p>
          </div>
        </div>
      </div>

      {/* Rating summary */}
      <div className="mt-5 rounded-xl bg-[#EEE8DF] p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-[#211B16]">
              Overall customer rating
            </p>

            <p className="mt-1 text-xs text-[#82776B]">
              Based on customer feedback
            </p>
          </div>

          <div className="flex items-center gap-2">
            <RatingStars rating={averageRating} size={19} />

            <span className="text-sm font-semibold text-[#A17C50]">
              {averageRating.toFixed(1)} / 5
            </span>
          </div>
        </div>
      </div>

      {/* Review feedback */}
      {reviewError && (
        <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {reviewError}
        </div>
      )}

      {reviewSuccess && (
        <div className="mt-4 flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-800">
          <Check size={17} />
          {reviewSuccess}
        </div>
      )}

      {/* Customer review form */}
      {!myReview && getAuthToken() ? (
        <form
          id="fernwood-review-form"
          onSubmit={handleSubmitReview}
          className="mt-6 rounded-xl border border-[#E5DED4] bg-white/60 p-4 sm:p-5"
        >
          <div className="flex items-center gap-2">
            <MessageSquare
              size={18}
              className="text-[#A17C50]"
            />

            <h4 className="text-sm font-semibold text-[#211B16]">
              Share your experience
            </h4>
          </div>

          <p className="mt-2 text-xs text-[#82776B]">
            How would you rate this furniture piece?
          </p>

          <div className="mt-3">
            <RatingStars
              rating={reviewRating}
              interactive
              size={25}
              onChange={setReviewRating}
            />

            <p className="mt-2 text-xs text-[#A17C50]">
              {reviewRating === 0
                ? "Select your rating"
                : [
                    "",
                    "Poor",
                    "Fair",
                    "Good",
                    "Very good",
                    "Excellent",
                  ][reviewRating]}
            </p>
          </div>

          <div className="mt-5">
            <label
              htmlFor="fernwood-review-comment"
              className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#82776B]"
            >
              Your review
            </label>

            <textarea
              id="fernwood-review-comment"
              value={reviewComment}
              onChange={(event) =>
                setReviewComment(event.target.value)
              }
              placeholder="Tell us about the quality, comfort, and design..."
              rows={4}
              maxLength={2000}
              className="w-full resize-y rounded-lg border border-[#DED5C9] bg-[#F8F5EF] px-4 py-3 text-sm leading-6 text-[#211B16] outline-none transition placeholder:text-[#A99D90] focus:border-[#A17C50] focus:ring-2 focus:ring-[#A17C50]/10"
            />

            <p className="mt-1 text-right text-[11px] text-[#968A7D]">
              {reviewComment.length}/2000
            </p>
          </div>

          <button
            type="submit"
            disabled={submittingReview}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-[#211B16] px-5 py-3 text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-[#A17C50] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
          >
            {submittingReview ? (
              <>
                <LoaderCircle
                  size={16}
                  className="animate-spin"
                />
                Submitting...
              </>
            ) : (
              <>
                <Send size={15} />
                Submit review
              </>
            )}
          </button>
        </form>
      ) : myReview ? (
        <div className="mt-6 rounded-xl border border-[#D9C8AE] bg-[#F1EADF] p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#A17C50]">
                Your review
              </p>

              <p className="mt-1 text-sm font-semibold text-[#211B16]">
                Thank you for sharing your experience.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleEditReview}
                className="flex items-center gap-1.5 rounded-md border border-[#D8C8B5] bg-[#F8F5EF] px-3 py-2 text-xs font-semibold text-[#211B16] transition hover:border-[#A17C50] hover:text-[#A17C50]"
              >
                <Pencil size={13} />
                Edit
              </button>

              <button
                type="button"
                onClick={handleDeleteReview}
                disabled={deletingReview}
                className="flex items-center gap-1.5 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-100 disabled:opacity-50"
              >
                {deletingReview ? (
                  <LoaderCircle
                    size={13}
                    className="animate-spin"
                  />
                ) : (
                  <Trash2 size={13} />
                )}

                Delete
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="mt-6 rounded-xl border border-[#E5DED4] bg-white/60 p-5">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#EEE8DF]">
              <UserRound
                size={19}
                className="text-[#A17C50]"
              />
            </div>

            <div>
              <p className="text-sm font-semibold text-[#211B16]">
                Want to share your experience?
              </p>

              <p className="mt-1 text-sm leading-6 text-[#82776B]">
                Sign in to leave a rating and review for this product.
              </p>

              <p className="mt-2 text-xs text-[#A17C50]">
                Your feedback helps other customers make informed choices.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Edit review form */}
      {editingReview && myReview && (
        <form
          id="fernwood-review-form"
          onSubmit={handleSubmitReview}
          className="mt-5 rounded-xl border border-[#D9C8AE] bg-white/70 p-4 sm:p-5"
        >
          <h4 className="text-sm font-semibold text-[#211B16]">
            Update your review
          </h4>

          <div className="mt-4">
            <RatingStars
              rating={reviewRating}
              interactive
              size={25}
              onChange={setReviewRating}
            />
          </div>

          <textarea
            value={reviewComment}
            onChange={(event) =>
              setReviewComment(event.target.value)
            }
            rows={4}
            maxLength={2000}
            placeholder="Update your experience..."
            className="mt-4 w-full resize-y rounded-lg border border-[#DED5C9] bg-[#F8F5EF] px-4 py-3 text-sm text-[#211B16] outline-none transition focus:border-[#A17C50]"
          />

          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="submit"
              disabled={submittingReview}
              className="flex items-center gap-2 rounded-md bg-[#211B16] px-4 py-3 text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-[#A17C50] disabled:opacity-50"
            >
              {submittingReview ? (
                <LoaderCircle
                  size={14}
                  className="animate-spin"
                />
              ) : (
                <Check size={14} />
              )}

              Save changes
            </button>

            <button
              type="button"
              onClick={cancelReviewEdit}
              className="rounded-md border border-[#DED5C9] px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#82776B] transition hover:bg-[#EEE8DF]"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Reviews list */}
      <div className="mt-7">
        <div className="mb-4 flex items-center justify-between">
          <h4 className="text-sm font-semibold uppercase tracking-wider text-[#211B16]">
            Customer feedback
          </h4>

          <span className="text-xs text-[#82776B]">
            {reviewCount} {reviewCount === 1 ? "review" : "reviews"}
          </span>
        </div>

        {reviewsLoading ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-[#E5DED4] bg-white/40 py-10">
            <LoaderCircle
              size={25}
              className="animate-spin text-[#A17C50]"
            />

            <p className="mt-3 text-sm text-[#82776B]">
              Loading customer reviews...
            </p>
          </div>
        ) : reviewsError ? (
          <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-center">
            <p className="text-sm text-red-700">
              {reviewsError}
            </p>

            <button
              type="button"
              onClick={loadReviews}
              className="mt-3 text-xs font-semibold uppercase tracking-wider text-[#A17C50] underline"
            >
              Try again
            </button>
          </div>
        ) : reviews.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#D8CFC3] bg-white/40 px-5 py-10 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#EEE8DF]">
              <MessageSquare
                size={21}
                className="text-[#A17C50]"
              />
            </div>

            <h5 className="mt-4 text-sm font-semibold text-[#211B16]">
              No reviews yet
            </h5>

            <p className="mx-auto mt-2 max-w-xs text-sm leading-6 text-[#82776B]">
              Be the first to share your experience with this furniture piece.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {reviews.map((review) => {
              const isOwnReview =
                Number(review.user_id) === currentUserId &&
                currentUserId > 0;

              return (
                <article
                  key={review.id}
                  className="rounded-xl border border-[#E5DED4] bg-white/60 p-4 transition hover:border-[#D8C5AC] sm:p-5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      {review.profile_picture ? (
                        <img
                          src={imageUrl(review.profile_picture)}
                          alt={review.name}
                          className="h-10 w-10 shrink-0 rounded-full object-cover"
                        />
                      ) : (
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#EEE8DF] text-sm font-semibold text-[#A17C50]">
                          {review.name?.charAt(0)?.toUpperCase() || "C"}
                        </div>
                      )}

                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="truncate text-sm font-semibold text-[#211B16]">
                            {review.name || "Customer"}
                          </p>

                          {isOwnReview && (
                            <span className="rounded-full bg-[#EEE8DF] px-2 py-1 text-[9px] font-bold uppercase tracking-wider text-[#A17C50]">
                              You
                            </span>
                          )}
                        </div>

                        <p className="mt-1 text-[11px] text-[#968A7D]">
                          {formatDate(review.created_at)}

                          {review.updated_at &&
                            new Date(review.updated_at).getTime() >
                              new Date(review.created_at).getTime() + 1000 &&
                            " · Edited"}
                        </p>
                      </div>
                    </div>

                    <div className="shrink-0">
                      <RatingStars
                        rating={Number(review.rating)}
                        size={14}
                      />
                    </div>
                  </div>

                  <p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-[#665C52]">
                    {review.comment}
                  </p>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );

  // ============================================================
  // MAIN RENDER
  // ============================================================

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#171411]/80 p-2 backdrop-blur-md sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="relative flex h-[96vh] w-full max-w-[1320px] flex-col overflow-hidden rounded-2xl bg-[#F8F5EF] shadow-[0_30px_100px_rgba(0,0,0,0.3)] animate-in fade-in zoom-in-95 duration-300">

        {/* HEADER */}
        <div className="flex shrink-0 items-center justify-between border-b border-[#E8E0D5] px-5 py-4 sm:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#EDE5D9]">
              <Sparkles
                size={18}
                className="text-[#A17C50]"
              />
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#A17C50]">
                Fernwood
              </p>

              <p className="mt-1 text-xs tracking-wide text-[#82776B]">
                Thoughtfully designed living
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close product details"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#DED5C9] text-[#211B16] transition duration-300 hover:rotate-90 hover:border-[#211B16] hover:bg-[#211B16] hover:text-white"
          >
            <X size={18} />
          </button>
        </div>

        {/* MAIN CONTENT */}
        <div className="grid min-h-0 flex-1 grid-cols-1 overflow-hidden p-4 sm:p-6 lg:grid-cols-[1.08fr_0.92fr] lg:gap-8 lg:p-8">

          {/* LEFT IMAGE SECTION */}
          <section className="hidden min-h-0 overflow-hidden lg:flex lg:flex-col">
            <div className="group relative min-h-0 flex-1 overflow-hidden rounded-xl bg-[#EAE5DE]">
              {selectedImage ? (
                <img
                  src={imageUrl(selectedImage)}
                  alt={product.name}
                  className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.03]"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-sm text-[#968A7D]">
                  Product image coming soon
                </div>
              )}

              <span className="absolute left-4 top-4 rounded-full bg-[#F8F5EF]/95 px-3 py-2 text-xs font-semibold uppercase tracking-wider text-[#A17C50] shadow-sm">
                Curated collection
              </span>

              {hasDiscount && (
                <span className="absolute right-4 top-4 rounded-full bg-[#211B16] px-3 py-2 text-xs font-semibold uppercase tracking-wider text-white">
                  Special price
                </span>
              )}
            </div>

            {images.length > 1 && (
              <div className="mt-4 flex shrink-0 gap-3 overflow-x-auto pb-1">
                {images.map((image, index) => (
                  <button
                    key={`${image}-${index}`}
                    type="button"
                    onClick={() => setSelectedImage(image)}
                    className={`h-[70px] w-[70px] shrink-0 overflow-hidden rounded-lg border-2 transition duration-300 ${
                      selectedImage === image
                        ? "border-[#A17C50] opacity-100"
                        : "border-transparent opacity-60 hover:opacity-100"
                    }`}
                  >
                    <img
                      src={imageUrl(image)}
                      alt={`${product.name} view ${index + 1}`}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}

            <div className="mt-5 grid shrink-0 grid-cols-2 gap-3">
              <div className="flex items-center gap-3 rounded-lg bg-[#EEE8DF] p-3">
                <ShieldCheck
                  size={20}
                  className="shrink-0 text-[#A17C50]"
                />

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#211B16]">
                    Quality
                  </p>

                  <p className="mt-1 text-xs text-[#82776B]">
                    Thoughtfully selected
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-lg bg-[#EEE8DF] p-3">
                <Truck
                  size={20}
                  className="shrink-0 text-[#A17C50]"
                />

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#211B16]">
                    Delivery
                  </p>

                  <p className="mt-1 text-xs text-[#82776B]">
                    Delivery available
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* RIGHT PRODUCT DETAILS AND REVIEWS */}
          <section className="flex min-h-0 flex-col overflow-y-auto pr-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">

            {/* MOBILE IMAGE */}
            <div className="group relative mb-5 aspect-[4/3] shrink-0 overflow-hidden rounded-xl bg-[#EAE5DE] lg:hidden">
              {selectedImage ? (
                <img
                  src={imageUrl(selectedImage)}
                  alt={product.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-sm text-[#968A7D]">
                  Product image coming soon
                </div>
              )}

              <span className="absolute left-4 top-4 rounded-full bg-[#F8F5EF]/95 px-3 py-2 text-xs font-semibold uppercase tracking-wider text-[#A17C50]">
                Curated collection
              </span>
            </div>

            {images.length > 1 && (
              <div className="mb-5 flex shrink-0 gap-3 overflow-x-auto pb-1 lg:hidden">
                {images.map((image, index) => (
                  <button
                    key={`${image}-${index}`}
                    type="button"
                    onClick={() => setSelectedImage(image)}
                    className={`h-[60px] w-[60px] shrink-0 overflow-hidden rounded-lg border-2 ${
                      selectedImage === image
                        ? "border-[#A17C50]"
                        : "border-transparent opacity-60"
                    }`}
                  >
                    <img
                      src={imageUrl(image)}
                      alt={`${product.name} view ${index + 1}`}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}

            {/* PRODUCT INFORMATION */}
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A17C50]">
              {product.brand || "Fernwood furniture"}
            </p>

            <h2 className="mt-3 text-3xl font-semibold leading-tight tracking-[-0.035em] text-[#211B16] sm:text-4xl">
              {product.name}
            </h2>

            <p className="mt-4 text-sm leading-7 text-[#82776B]">
              {product.description ||
                "A thoughtfully selected furniture piece designed to bring comfort and character into your home."}
            </p>

            {/* PRODUCT RATING SHORTCUT */}
            <button
              type="button"
              onClick={() =>
                document
                  .getElementById("fernwood-reviews")
                  ?.scrollIntoView({
                    behavior: "smooth",
                    block: "start",
                  })
              }
              className="mt-4 flex w-fit items-center gap-2 rounded-full border border-[#E5DED4] bg-white/50 px-3 py-2 transition hover:border-[#A17C50]"
            >
              <RatingStars
                rating={averageRating}
                size={14}
              />

              <span className="text-xs font-semibold text-[#211B16]">
                {averageRating.toFixed(1)}
              </span>

              <span className="text-xs text-[#82776B]">
                ({reviewCount} reviews)
              </span>

              <ArrowRight
                size={13}
                className="text-[#A17C50]"
              />
            </button>

            {/* PRICE */}
            <div className="mt-5 flex flex-wrap items-center gap-3 border-b border-[#E5DED4] pb-5">
              <span className="text-3xl font-semibold tracking-tight text-[#A17C50]">
                {formatPrice(price)}
              </span>

              {hasDiscount && (
                <span className="text-sm text-[#968A7D] line-through">
                  {formatPrice(originalPrice)}
                </span>
              )}
            </div>

            {/* PRODUCT VARIANTS */}
            <div className="py-5">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-sm font-semibold uppercase tracking-[0.15em] text-[#211B16]">
                  Make it yours
                </h3>

                <span className="text-xs uppercase tracking-wider text-[#A17C50]">
                  Personalize
                </span>
              </div>

              {loading ? (
                <div className="rounded-lg border border-[#E5DED4] bg-white/50 p-6 text-center">
                  <div className="mx-auto h-6 w-6 animate-spin rounded-full border-2 border-[#D9C9B5] border-t-[#A17C50]" />

                  <p className="mt-3 text-sm text-[#82776B]">
                    Preparing product options...
                  </p>
                </div>
              ) : variants.length === 0 ? (
                <div className="rounded-lg border border-[#E5DED4] bg-white/50 p-4 text-sm text-[#82776B]">
                  No purchasable variants are currently available for this product.
                </div>
              ) : (
                <div className="space-y-4 rounded-xl border border-[#E5DED4] bg-white/50 p-4 sm:p-5">

                  {availableColors.length > 0 && (
                    <div>
                      <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#82776B]">
                        Color
                      </label>

                      <select
                        value={selectedVariant?.color || ""}
                        onChange={(event) =>
                          changeVariant("color", event.target.value)
                        }
                        className="w-full rounded-md border border-[#DED5C9] bg-[#F8F5EF] px-4 py-3 text-sm text-[#211B16] outline-none transition focus:border-[#A17C50] focus:ring-2 focus:ring-[#A17C50]/10"
                      >
                        {availableColors.map((color) => (
                          <option key={color} value={color}>
                            {color}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {availableMaterials.length > 0 && (
                    <div>
                      <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#82776B]">
                        Material
                      </label>

                      <select
                        value={selectedVariant?.material || ""}
                        onChange={(event) =>
                          changeVariant("material", event.target.value)
                        }
                        className="w-full rounded-md border border-[#DED5C9] bg-[#F8F5EF] px-4 py-3 text-sm text-[#211B16] outline-none transition focus:border-[#A17C50] focus:ring-2 focus:ring-[#A17C50]/10"
                      >
                        {availableMaterials.map((material) => (
                          <option key={material} value={material}>
                            {material}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {selectedVariant?.size && (
                    <div>
                      <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#82776B]">
                        Size
                      </label>

                      <div className="rounded-md border border-[#DED5C9] bg-[#F8F5EF] px-4 py-3 text-sm text-[#211B16]">
                        {selectedVariant.size}
                      </div>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#E8E0D5] pt-4">
                    <div>
                      <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#82776B]">
                        Quantity
                      </label>

                      <div className="flex items-center rounded-md border border-[#DED5C9] bg-[#F8F5EF]">
                        <button
                          type="button"
                          onClick={() =>
                            setQuantity((current) =>
                              Math.max(1, current - 1)
                            )
                          }
                          disabled={quantity <= 1}
                          className="p-3 text-[#211B16] transition hover:text-[#A17C50] disabled:opacity-30"
                        >
                          <Minus size={15} />
                        </button>

                        <span className="min-w-10 text-center text-sm font-semibold text-[#211B16]">
                          {quantity}
                        </span>

                        <button
                          type="button"
                          onClick={() =>
                            setQuantity((current) =>
                              Math.min(stock, current + 1)
                            )
                          }
                          disabled={quantity >= stock || stock < 1}
                          className="p-3 text-[#211B16] transition hover:text-[#A17C50] disabled:opacity-30"
                        >
                          <Plus size={15} />
                        </button>
                      </div>
                    </div>

                    <div className="text-right">
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#82776B]">
                        Availability
                      </p>

                      <p
                        className={`mt-2 flex items-center justify-end gap-2 text-sm font-semibold ${
                          stock > 0
                            ? "text-[#66805D]"
                            : "text-red-600"
                        }`}
                      >
                        <span
                          className={`h-2 w-2 rounded-full ${
                            stock > 0
                              ? "bg-[#66805D]"
                              : "bg-red-500"
                          }`}
                        />

                        {stock > 0
                          ? `${stock} available`
                          : "Out of stock"}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* SUBTOTAL */}
            {selectedVariant && (
              <div className="mb-4 flex items-center justify-between rounded-lg bg-[#EEE8DF] px-4 py-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#82776B]">
                  Order subtotal
                </span>

                <span className="text-lg font-semibold text-[#211B16]">
                  {formatPrice(price * quantity)}
                </span>
              </div>
            )}

            {/* CART ERRORS */}
            {error && (
              <p className="mb-3 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                {error}
              </p>
            )}

            {/* CART SUCCESS */}
            {success && (
              <div className="mb-3 flex items-center gap-2 rounded-md border border-green-200 bg-green-50 p-3 text-sm text-green-800">
                <Check size={17} />
                {success}
              </div>
            )}

            {/* ADD TO CART */}
            <button
              type="button"
              onClick={handleAddToCart}
              disabled={
                loading ||
                adding ||
                stock < 1 ||
                !selectedVariant
              }
              className="group flex w-full shrink-0 items-center justify-center gap-3 rounded-md bg-[#211B16] px-6 py-3.5 text-sm font-semibold uppercase tracking-wider text-white transition duration-300 hover:bg-[#A17C50] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <ShoppingBag size={18} />

              {adding
                ? "Adding to bag..."
                : "Add to shopping bag"}

              {!adding && (
                <ArrowRight
                  size={17}
                  className="transition-transform group-hover:translate-x-1"
                />
              )}
            </button>

            {/* PRODUCT DETAILS */}
            <div className="mt-5 border-t border-[#E5DED4] pt-4">
              <div className="mb-3 flex items-center gap-2">
                <PackageCheck
                  size={17}
                  className="text-[#A17C50]"
                />

                <h3 className="text-sm font-semibold uppercase tracking-wider text-[#211B16]">
                  Product details
                </h3>
              </div>

              <div className="grid grid-cols-2 gap-x-5 gap-y-4 text-sm">
                {[
                  ["Brand", product.brand],
                  [
                    "Material",
                    selectedVariant?.material || product.material,
                  ],
                  [
                    "Color",
                    selectedVariant?.color || product.color,
                  ],
                  [
                    "Dimensions",
                    [
                      selectedVariant?.width ?? product.width,
                      selectedVariant?.height ?? product.height,
                      selectedVariant?.depth ?? product.depth,
                    ].every((value) => value != null)
                      ? `${selectedVariant?.width ?? product.width} × ${selectedVariant?.height ?? product.height} × ${selectedVariant?.depth ?? product.depth} ${selectedVariant?.dimension_unit || product.dimension_unit || "cm"}`
                      : null,
                  ],
                ]
                  .filter(([, value]) => value)
                  .map(([label, value]) => (
                    <div key={label}>
                      <p className="mb-1 text-xs font-medium uppercase tracking-wider text-[#968A7D]">
                        {label}
                      </p>

                      <p className="text-sm font-medium text-[#211B16]">
                        {value}
                      </p>
                    </div>
                  ))}
              </div>
            </div>

            {/* ==================================================
                REVIEWS AND RATINGS
            ================================================== */}

            <div id="fernwood-reviews">
              {renderReviews()}
            </div>

            {/* BOTTOM SPACING */}
            <div className="h-6 shrink-0" />
          </section>
        </div>
      </div>
    </div>
  );
}

export default ProductDetails;