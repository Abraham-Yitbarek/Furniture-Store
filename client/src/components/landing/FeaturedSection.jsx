
import { useEffect, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Star,
  RefreshCw,
  ShoppingBag,
  Sparkles,
} from "lucide-react";
import { getProducts } from "../../services/productApi.js";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const SERVER_URL = API_URL.replace(/\/api\/?$/, "");

function getImage(images) {
  if (!images) return null;

  let image = Array.isArray(images) ? images[0] : images;

  if (typeof image === "object") {
    image = image?.image_url || image?.url;
  }

  if (typeof image !== "string" || !image.trim()) return null;

  if (image.startsWith("http://") || image.startsWith("https://")) {
    return image;
  }

  return `${SERVER_URL}/${image.replace(/^\/+/, "")}`;
}

function formatPrice(price) {
  return `$${Number(price || 0).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function FeaturedSection() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getProducts();
      setProducts(
        (Array.isArray(data) ? data : []).filter(
          (product) => product.is_featured
        )
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load featured products. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  return (
    <section
      id="featured"
      className="relative overflow-hidden bg-white px-5 py-24 sm:px-8 lg:px-12 lg:py-32"
    >
      <div className="pointer-events-none absolute -right-40 top-40 h-96 w-96 rounded-full bg-[#E9DCCB]/30 blur-[100px]" />

      <div className="relative mx-auto max-w-[1440px]">
        <div className="mb-14 flex flex-col justify-between gap-7 lg:mb-16 lg:flex-row lg:items-end">
          <div>
            <div className="mb-5 flex items-center gap-3">
              <span className="h-px w-10 bg-[#A17C50]" />
              <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-[#A17C50]">
                The Fernwood Selection
              </p>
            </div>

            <h2 className="max-w-3xl text-4xl font-semibold leading-[1.1] tracking-[-0.04em] text-[#171411] sm:text-5xl lg:text-6xl">
              Pieces you'll
              <br />
              <span className="font-normal italic text-[#A17C50]">
                love living with.
              </span>
            </h2>
          </div>

          <div className="max-w-sm lg:pb-2">
            <p className="text-sm leading-7 text-[#777067] sm:text-base">
              Explore our handpicked furniture collection. Beautiful designs,
              thoughtful details, and comfort made for everyday life.
            </p>

            <a
              href="#categories"
              className="group mt-6 inline-flex items-center gap-3 text-sm font-bold text-[#171411] transition hover:text-[#A17C50]"
            >
              Explore Categories
              <ArrowRight
                size={17}
                className="transition-transform group-hover:translate-x-1"
              />
            </a>
          </div>
        </div>

        {loading && (
          <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((item) => (
              <div key={item}>
                <div className="h-[360px] animate-pulse rounded-2xl bg-[#F0EBE3]" />
                <div className="mt-5 h-5 w-2/3 animate-pulse rounded bg-[#F0EBE3]" />
                <div className="mt-3 h-4 w-1/3 animate-pulse rounded bg-[#F0EBE3]" />
              </div>
            ))}
          </div>
        )}

        {!loading && error && (
          <div className="rounded-3xl bg-[#F8F5EF] px-6 py-16 text-center">
            <p className="text-sm text-[#777067]">{error}</p>
            <button
              onClick={fetchProducts}
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#171411] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#A17C50]"
            >
              <RefreshCw size={15} />
              Try Again
            </button>
          </div>
        )}

        {!loading && !error && products.length === 0 && (
          <div className="rounded-3xl bg-[#F8F5EF] px-6 py-16 text-center">
            <ShoppingBag size={32} className="mx-auto text-[#A17C50]" />
            <p className="mt-5 font-semibold text-[#171411]">
              No featured products yet.
            </p>
            <p className="mt-2 text-sm text-[#777067]">
              Featured furniture will appear here when available.
            </p>
          </div>
        )}

        {!loading && !error && products.length > 0 && (
          <div className="grid grid-cols-1 gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
            {products.slice(0, 8).map((product, index) => {
              const hasDiscount =
                Number(product.discount_price) > 0 &&
                Number(product.discount_price) < Number(product.price);

              const image = getImage(product.images);

              return (
                <article key={product.id} className="group">
                  <div className="relative h-[360px] overflow-hidden rounded-2xl bg-[#F0EBE3] sm:h-[390px]">
                    {image ? (
                      <img
                        src={image}
                        alt={product.name}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-700 ease-out group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full flex-col items-center justify-center gap-3 text-[#A69A8A]">
                        <ShoppingBag size={36} strokeWidth={1.2} />
                        <span className="text-xs font-medium">
                          Product image coming soon
                        </span>
                      </div>
                    )}

                    <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-black/5 opacity-0 transition duration-500 group-hover:opacity-100" />

                    <div className="absolute left-4 top-4 flex flex-wrap gap-2">
                      {hasDiscount && (
                        <span className="rounded-full bg-[#171411] px-4 py-2 text-[10px] font-bold uppercase tracking-[0.14em] text-white shadow-lg">
                          Special Price
                        </span>
                      )}

                      {index === 0 && (
                        <span className="flex items-center gap-1.5 rounded-full border border-white/60 bg-white/90 px-3 py-2 text-[10px] font-bold uppercase tracking-[0.12em] text-[#A17C50] backdrop-blur-md">
                          <Sparkles size={12} />
                          Editor's Pick
                        </span>
                      )}
                    </div>

                    <div className="absolute bottom-4 right-4 flex h-11 w-11 translate-y-3 items-center justify-center rounded-full bg-white text-[#171411] opacity-0 shadow-xl transition duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                      <ArrowUpRight size={20} />
                    </div>
                  </div>

                  <div className="px-1 pt-5">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.17em] text-[#A17C50]">
                          Fernwood Furniture
                        </p>
                        <h3 className="text-lg font-semibold tracking-tight text-[#171411] transition group-hover:text-[#A17C50]">
                          {product.name}
                        </h3>
                      </div>

                      <div className="flex shrink-0 items-center gap-1 pt-1 text-xs text-[#777067]">
                        <Star
                          size={13}
                          className="fill-[#A17C50] text-[#A17C50]"
                        />
                        {Number(product.rating || 0).toFixed(1)}
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#EAE5DE] pt-4">
                      <div className="flex flex-wrap items-center gap-2">
                        {hasDiscount ? (
                          <>
                            <span className="text-base font-bold text-[#A17C50]">
                              {formatPrice(product.discount_price)}
                            </span>
                            <span className="text-sm text-[#A69E94] line-through">
                              {formatPrice(product.price)}
                            </span>
                          </>
                        ) : (
                          <span className="text-base font-bold text-[#171411]">
                            {formatPrice(product.price)}
                          </span>
                        )}
                      </div>

                      <span className="shrink-0 text-xs text-[#999087]">
                        {product.num_reviews || 0} reviews
                      </span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        <div className="mt-20 overflow-hidden rounded-[2rem] bg-[#171411]">
          <div className="grid items-center lg:grid-cols-2">
            <div className="px-7 py-12 sm:px-12 lg:px-16 lg:py-16">
              <p className="mb-5 flex items-center gap-3 text-[10px] font-bold uppercase tracking-[0.25em] text-[#C49A6C]">
                <span className="h-px w-8 bg-[#A17C50]" />
                Your Home, Your Expression
              </p>

              <h3 className="max-w-lg text-3xl font-semibold leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl">
                Make every corner
                <br />
                <span className="font-normal italic text-[#C49A6C]">
                  feel like yours.
                </span>
              </h3>

              <p className="mt-5 max-w-md text-sm leading-7 text-[#BDB5AB]">
                Discover furniture that complements your lifestyle and turns
                everyday spaces into something special.
              </p>

              <a
                href="#categories"
                className="group mt-8 inline-flex items-center gap-4 rounded-full bg-[#A17C50] py-2 pl-6 pr-2 text-sm font-bold text-white transition hover:bg-[#BD9569]"
              >
                Find Your Style
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 transition group-hover:rotate-45">
                  <ArrowUpRight size={18} />
                </span>
              </a>
            </div>

            <div className="relative h-[280px] overflow-hidden sm:h-[360px] lg:h-full lg:min-h-[400px]">
              <img
                src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=1200&q=85"
                alt="Beautifully styled modern living room"
                className="h-full w-full object-cover transition duration-700 hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#171411]/30 to-transparent lg:from-[#171411]/20" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default FeaturedSection;