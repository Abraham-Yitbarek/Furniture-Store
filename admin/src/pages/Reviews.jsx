
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  Star,
  RefreshCw,
  Eye,
  Trash2,
  X,
  TrendingUp,
  Award,
  AlertCircle,
  User,
  CalendarDays,
  Package,
  MessageCircle,
} from "lucide-react";

import {
  getAdminReviews,
  getAdminReviewById,
  deleteAdminReview,
} from "../services/api";

// ============================================================
// HELPERS
// ============================================================

const formatDate = (date) => {
  if (!date) return "N/A";

  return new Date(date).toLocaleDateString("en-ET", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const formatRating = (rating) => Number(rating || 0).toFixed(1);

const getRatingLabel = (rating) => {
  if (rating >= 5) return "Excellent";
  if (rating >= 4) return "Very Good";
  if (rating >= 3) return "Good";
  if (rating >= 2) return "Fair";
  return "Poor";
};

const Stars = ({ rating, size = 16 }) => (
  <div className="flex items-center gap-0.5">
    {[1, 2, 3, 4, 5].map((star) => (
      <Star
        key={star}
        size={size}
        className={
          star <= Number(rating)
            ? "fill-[#D69E36] text-[#D69E36]"
            : "text-[#D8C9B6]"
        }
      />
    ))}
  </div>
);

// ============================================================
// STAT CARD
// ============================================================

const StatCard = ({
  title,
  value,
  description,
  icon: Icon,
  accent,
  label,
}) => (
  <div className="rounded-2xl border border-[#E9E2D8] bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-[#A17C50]/40 hover:shadow-md">
    <div className="flex items-center justify-between gap-4">
      <div
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${accent}`}
      >
        <Icon size={21} />
      </div>

      <span className="rounded-full bg-[#F8F5EF] px-3 py-1 text-[10px] font-medium text-[#8B5E3C]">
        {label}
      </span>
    </div>

    <p className="mt-5 text-xs font-medium uppercase tracking-[0.12em] text-[#031008]/45">
      {title}
    </p>

    <h3 className="mt-1 break-words text-3xl font-semibold tracking-tight text-[#031008]">
      {value}
    </h3>

    <p className="mt-2 text-xs text-[#031008]/45">{description}</p>
  </div>
);

// ============================================================
// REVIEWS PAGE
// ============================================================

const Reviews = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [ratingFilter, setRatingFilter] = useState("all");

  const [selectedReview, setSelectedReview] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);

  // ==========================================================
  // FETCH REVIEWS
  // ==========================================================

  const fetchReviews = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getAdminReviews();

      setReviews(Array.isArray(data.reviews) ? data.reviews : []);
    } catch (err) {
      console.error("Failed to fetch reviews:", err);

      setError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          "Failed to load reviews. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  // ==========================================================
  // SEARCH AND FILTER
  // ==========================================================

  const filteredReviews = useMemo(() => {
    const term = search.toLowerCase().trim();

    return reviews.filter((review) => {
      const searchable = [
        review.name,
        review.product_name,
        review.user_email,
        review.comment,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchesSearch = searchable.includes(term);

      const matchesRating =
        ratingFilter === "all" ||
        Number(review.rating) === Number(ratingFilter);

      return matchesSearch && matchesRating;
    });
  }, [reviews, search, ratingFilter]);

  // ==========================================================
  // STATISTICS
  // ==========================================================

  const stats = useMemo(() => {
    const total = reviews.length;

    const average =
      total > 0
        ? reviews.reduce(
            (sum, review) => sum + Number(review.rating || 0),
            0
          ) / total
        : 0;

    const fiveStars = reviews.filter(
      (review) => Number(review.rating) === 5
    ).length;

    const oneStars = reviews.filter(
      (review) => Number(review.rating) === 1
    ).length;

    return {
      total,
      average: formatRating(average),
      fiveStars,
      oneStars,
    };
  }, [reviews]);

  // ==========================================================
  // VIEW REVIEW
  // ==========================================================

  const handleViewReview = async (id) => {
    try {
      setDetailsLoading(true);
      setSelectedReview(null);
      setError("");

      const data = await getAdminReviewById(id);

      setSelectedReview(data.review);
    } catch (err) {
      console.error("Failed to load review:", err);

      setError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          "Failed to load review details."
      );
    } finally {
      setDetailsLoading(false);
    }
  };

  // ==========================================================
  // DELETE REVIEW
  // ==========================================================

  const handleDeleteReview = async () => {
    if (!deleteTarget) return;

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      await deleteAdminReview(deleteTarget.id);

      setReviews((previous) =>
        previous.filter((review) => review.id !== deleteTarget.id)
      );

      if (selectedReview?.id === deleteTarget.id) {
        setSelectedReview(null);
      }

      setDeleteTarget(null);
      setSuccess("Review deleted successfully.");
    } catch (err) {
      console.error("Failed to delete review:", err);

      setError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          "Failed to delete review."
      );
    } finally {
      setSaving(false);
    }
  };

  // ==========================================================
  // RENDER
  // ==========================================================

  return (
    <div className="min-h-screen space-y-7 bg-[#F8F5EF] p-4 sm:p-6 lg:p-8">
      {/* PAGE HEADER */}

      <div className="flex flex-col gap-5 rounded-2xl border border-[#E9E2D8] bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-7">
        <div>
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[#A17C50]" />

            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8B5E3C]">
              Customers Feedback
            </p>
          </div>

          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#031008]">
            Reviews Management
          </h1>

          <p className="mt-2 text-sm text-[#031008]/50">
            Monitor customer feedback, ratings, and product reviews.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchReviews}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#8B5E3C] px-5 py-3 text-sm font-medium text-white shadow-sm transition hover:bg-[#70482D] hover:shadow-md disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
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
            className="ml-auto text-[#B94B43]/70 transition hover:text-[#B94B43]"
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
          <Award size={18} className="mt-0.5 shrink-0" />
          <p>{success}</p>

          <button
            type="button"
            onClick={() => setSuccess("")}
            className="ml-auto text-[#647A60]/70 transition hover:text-[#647A60]"
            aria-label="Dismiss success message"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* REVIEW STATISTICS */}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Reviews"
          value={stats.total.toLocaleString()}
          description="Customer reviews submitted"
          icon={MessageCircle}
          label="Feedback"
          accent="bg-[#F3E9DF] text-[#8B5E3C]"
        />

        <StatCard
          title="Average Rating"
          value={`${stats.average} / 5`}
          description="Overall customer satisfaction"
          icon={TrendingUp}
          label="Rating"
          accent="bg-[#EAF0F5] text-[#647F9B]"
        />

        <StatCard
          title="Five-Star Reviews"
          value={stats.fiveStars.toLocaleString()}
          description="Highest-rated reviews"
          icon={Award}
          label="Excellent"
          accent="bg-[#EAF0E8] text-[#647A60]"
        />

        <StatCard
          title="One-Star Reviews"
          value={stats.oneStars.toLocaleString()}
          description="Lowest-rated reviews"
          icon={AlertCircle}
          label="Attention"
          accent="bg-red-50 text-[#B94B43]"
        />
      </section>

      {/* REVIEW RECORDS */}

      <section className="overflow-hidden rounded-2xl border border-[#E9E2D8] bg-white shadow-sm">
        {/* TABLE HEADER */}

        <div className="flex flex-col gap-4 border-b border-[#E9E2D8] p-5 sm:p-6 xl:flex-row xl:items-center xl:justify-between">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#A17C50]">
              Feedback Management
            </p>

            <div className="mt-1 flex items-center gap-2">
              <h2 className="text-xl font-semibold text-[#031008]">
                Customer Reviews
              </h2>

              <span className="rounded-full bg-[#F8F5EF] px-3 py-1 text-xs font-medium text-[#8B5E3C]">
                {filteredReviews.length}
              </span>
            </div>

            <p className="mt-1 text-xs text-[#031008]/45">
              {filteredReviews.length} records found
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative w-full sm:w-72">
              <Search
                size={18}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A17C50]"
              />

              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search reviews..."
                aria-label="Search reviews"
                className="w-full rounded-xl border border-[#E9E2D8] bg-[#F8F5EF]/60 py-3 pl-10 pr-4 text-sm text-[#031008] outline-none transition placeholder:text-[#031008]/35 hover:border-[#D8C9B6] focus:border-[#8B5E3C] focus:ring-4 focus:ring-[#8B5E3C]/10"
              />
            </div>

            <select
              value={ratingFilter}
              onChange={(event) => setRatingFilter(event.target.value)}
              aria-label="Filter reviews by rating"
              className="rounded-xl border border-[#D8C9B6] bg-white px-4 py-3 text-sm text-[#031008] outline-none transition focus:border-[#8B5E3C] focus:ring-4 focus:ring-[#8B5E3C]/10"
            >
              <option value="all">All Ratings</option>
              <option value="5">5 Stars</option>
              <option value="4">4 Stars</option>
              <option value="3">3 Stars</option>
              <option value="2">2 Stars</option>
              <option value="1">1 Star</option>
            </select>
          </div>
        </div>

        {/* TABLE CONTENT */}

        {loading ? (
          <div className="flex min-h-64 flex-col items-center justify-center">
            <div className="h-10 w-10 animate-spin rounded-full border-[3px] border-[#D8C9B6] border-t-[#8B5E3C]" />

            <p className="mt-4 text-sm text-[#031008]/50">
              Loading reviews...
            </p>
          </div>
        ) : reviews.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F8F5EF] text-[#A17C50]">
              <MessageCircle size={27} />
            </div>

            <h3 className="mt-4 font-medium text-[#031008]">
              No reviews yet
            </h3>

            <p className="mt-1 text-sm text-[#031008]/45">
              Customer reviews will appear here once submitted.
            </p>
          </div>
        ) : filteredReviews.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F8F5EF] text-[#A17C50]">
              <Search size={27} />
            </div>

            <p className="mt-4 font-medium text-[#031008]">
              No matching reviews
            </p>

            <p className="mt-1 text-sm text-[#031008]/45">
              Try changing your search or rating filter.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1050px] text-left">
              <thead className="bg-[#F8F5EF]">
                <tr>
                  {[
                    "Customer",
                    "Product",
                    "Rating",
                    "Comment",
                    "Date",
                    "Actions",
                  ].map((heading) => (
                    <th
                      key={heading}
                      className={`px-5 py-4 text-[10px] font-medium uppercase tracking-[0.13em] text-[#031008]/50 ${
                        heading === "Actions" ? "text-center" : ""
                      }`}
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="divide-y divide-[#E9E2D8]/70">
                {filteredReviews.map((review) => (
                  <tr
                    key={review.id}
                    className="transition hover:bg-[#F8F5EF]/60"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F3E9DF] text-sm font-medium uppercase text-[#8B5E3C]">
                          {(review.name || "A").charAt(0)}
                        </div>

                        <div className="min-w-0">
                          <p className="max-w-[180px] truncate font-medium text-[#031008]">
                            {review.name || "Anonymous"}
                          </p>

                          <p className="mt-1 max-w-[180px] truncate text-xs text-[#031008]/45">
                            {review.user_email || "No email"}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F8F5EF] text-[#A17C50]">
                          <Package size={19} />
                        </div>

                        <span className="max-w-[180px] truncate text-sm font-medium text-[#031008]">
                          {review.product_name || "Unknown Product"}
                        </span>
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex flex-col gap-1.5">
                        <Stars rating={review.rating} size={13} />

                        <span className="text-xs font-medium text-[#031008]/60">
                          {formatRating(review.rating)} / 5
                        </span>
                      </div>
                    </td>

                    <td className="max-w-[240px] px-5 py-4">
                      <p className="truncate text-sm text-[#031008]/60">
                        {review.comment || "No comment"}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2 text-sm text-[#031008]/55">
                        <CalendarDays
                          size={15}
                          className="shrink-0 text-[#A17C50]"
                        />
                        {formatDate(review.created_at)}
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleViewReview(review.id)}
                          title="View review"
                          aria-label={`View review by ${review.name || "customer"}`}
                          className="rounded-xl border border-transparent p-2.5 text-[#8B5E3C] transition hover:border-[#D8C9B6] hover:bg-[#F3E9DF]"
                        >
                          <Eye size={17} />
                        </button>

                        <button
                          type="button"
                          onClick={() => setDeleteTarget(review)}
                          title="Delete review"
                          aria-label={`Delete review by ${review.name || "customer"}`}
                          className="rounded-xl border border-transparent p-2.5 text-[#B94B43] transition hover:border-red-200 hover:bg-red-50"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* TABLE FOOTER */}

        {!loading && reviews.length > 0 && (
          <div className="flex flex-col gap-2 border-t border-[#E9E2D8] bg-white px-6 py-4 text-xs text-[#031008]/45 sm:flex-row sm:items-center sm:justify-between">
            <span>
              Showing {filteredReviews.length} of {reviews.length} records
            </span>

            <span className="inline-flex items-center gap-1">
              <MessageCircle size={13} />
              Customer Feedback
            </span>
          </div>
        )}
      </section>

      {/* VIEW REVIEW MODAL */}

      {(selectedReview || detailsLoading) && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#031008]/60 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (
              event.target === event.currentTarget &&
              !detailsLoading
            ) {
              setSelectedReview(null);
            }
          }}
        >
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#E9E2D8] bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E9E2D8] p-5">
              <div>
                <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-[#A17C50]">
                  Customers Feedback
                </p>

                <h2 className="mt-1 text-xl font-semibold text-[#031008]">
                  Review Details
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setSelectedReview(null)}
                disabled={detailsLoading}
                aria-label="Close modal"
                className="rounded-xl p-2.5 text-[#031008]/45 transition hover:bg-[#F8F5EF] hover:text-[#8B5E3C] disabled:opacity-50"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-6">
              {detailsLoading ? (
                <div className="flex min-h-48 flex-col items-center justify-center">
                  <div className="h-9 w-9 animate-spin rounded-full border-[3px] border-[#D8C9B6] border-t-[#8B5E3C]" />

                  <p className="mt-4 text-sm text-[#031008]/50">
                    Loading review details...
                  </p>
                </div>
              ) : selectedReview ? (
                <div className="space-y-5">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#F3E9DF] text-[#8B5E3C]">
                      <User size={22} />
                    </div>

                    <div className="min-w-0">
                      <p className="font-medium text-[#031008]">
                        {selectedReview.name || "Anonymous"}
                      </p>

                      <p className="break-all text-sm text-[#031008]/50">
                        {selectedReview.user_email || "No email"}
                      </p>
                    </div>
                  </div>

                  <div className="rounded-xl border border-[#E9E2D8] bg-[#F8F5EF] p-4">
                    <div className="mb-3 flex items-center gap-2">
                      <Package size={17} className="text-[#A17C50]" />

                      <span className="text-sm font-medium text-[#031008]">
                        {selectedReview.product_name || "Unknown Product"}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <Stars rating={selectedReview.rating} />

                      <span className="text-sm font-medium text-[#031008]">
                        {formatRating(selectedReview.rating)} / 5
                      </span>

                      <span className="rounded-full bg-white px-3 py-1 text-xs font-medium text-[#8B5E3C]">
                        {getRatingLabel(
                          Number(selectedReview.rating || 0)
                        )}
                      </span>
                    </div>
                  </div>

                  <div>
                    <h3 className="mb-2 text-sm font-medium text-[#031008]">
                      Customer Comment
                    </h3>

                    <p className="whitespace-pre-wrap rounded-xl border border-[#E9E2D8] bg-white p-4 text-sm leading-6 text-[#031008]/65">
                      {selectedReview.comment || "No comment provided."}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 text-xs text-[#031008]/50">
                    <CalendarDays size={15} className="text-[#A17C50]" />
                    Submitted {formatDate(selectedReview.created_at)}
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedReview(null)}
                    className="w-full rounded-xl bg-[#8B5E3C] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#70482D]"
                  >
                    Close
                  </button>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}

      {deleteTarget && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-[#031008]/60 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !saving) {
              setDeleteTarget(null);
            }
          }}
        >
          <div className="w-full max-w-md rounded-2xl border border-[#E9E2D8] bg-white p-6 shadow-2xl">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-[#B94B43]">
                <Trash2 size={22} />
              </div>

              <div>
                <h2 className="font-semibold text-[#031008]">
                  Delete Review
                </h2>

                <p className="text-sm text-[#031008]/45">
                  This action cannot be undone.
                </p>
              </div>
            </div>

            <p className="mb-6 text-sm leading-6 text-[#031008]/65">
              Are you sure you want to delete this review from{" "}
              <strong className="font-medium text-[#031008]">
                {deleteTarget.name || "Anonymous"}
              </strong>
              ?
            </p>

            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                disabled={saving}
                className="rounded-xl border border-[#D8C9B6] px-5 py-3 text-sm font-medium text-[#031008]/65 transition hover:bg-[#F8F5EF] disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleDeleteReview}
                disabled={saving}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#B94B43] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#9F3D36] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving ? (
                  <>
                    <RefreshCw size={15} className="animate-spin" />
                    Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 size={15} />
                    Delete Review
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Reviews;