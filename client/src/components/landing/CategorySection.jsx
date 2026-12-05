
import { useEffect, useState } from "react";
import { ArrowUpRight, ArrowRight, RefreshCw } from "lucide-react";
import { getCategories } from "../../services/categoryApi.js";

const fallbackImages = [
  "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=1200&q=85",
  "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=900&q=85",
  "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=900&q=85",
  "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=900&q=85",
];

const categoryFallbackImages = {
  beds: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=900&q=85",
  lighting: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=900&q=85",
  chairs: "https://images.unsplash.com/photo-1503602642458-232111445657?w=900&q=85",
  desks: "https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=900&q=85",
  tables: "https://images.unsplash.com/photo-1499933374294-4584851497cc?w=900&q=85",
  "sofas-couches": "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=900&q=85",
  storage: "https://images.unsplash.com/photo-1594620302200-9a762244a156?w=900&q=85",
  "outdoor-furniture": "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=900&q=85",
};

const defaultCategoryImage = fallbackImages[0];

function CategorySection() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchCategories = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await getCategories();
      setCategories(data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load furniture categories. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const getCategoryImage = (category, index) =>
    categoryFallbackImages[category.slug] ||
    fallbackImages[index % fallbackImages.length];

  const renderCategory = (category, index, featured = false) => (
    <article
      key={category.id}
      className={`group relative isolate overflow-hidden bg-[#D9D0C4] ${
        featured
          ? "min-h-[420px] rounded-[2rem] sm:min-h-[520px] lg:row-span-2"
          : "min-h-[300px] rounded-[1.5rem]"
      }`}
    >
      <img
        src={getCategoryImage(category, index)}
        alt={category.name}
        loading="lazy"
        onError={(event) => {
          event.currentTarget.onerror = null;
          event.currentTarget.src = defaultCategoryImage;
        }}
        className="absolute inset-0 h-full w-full object-cover transition duration-1000 ease-out group-hover:scale-110"
      />

      <div className="absolute inset-0 bg-gradient-to-t from-[#171411]/85 via-[#171411]/15 to-transparent transition duration-500 group-hover:from-[#171411]/90" />

      <div className="absolute left-6 top-6 flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-4 py-2 backdrop-blur-md">
        <span className="text-[10px] font-bold tracking-[0.18em] text-white">
          COLLECTION
        </span>
        <span className="h-1 w-1 rounded-full bg-[#D8B58C]" />
        <span className="text-[10px] font-semibold text-white/80">
          {String(index + 1).padStart(2, "0")}
        </span>
      </div>

      <div className={`absolute inset-x-0 bottom-0 ${featured ? "p-7 sm:p-10" : "p-6"}`}>
        <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.22em] text-[#D8B58C]">
          Find your style
        </p>

        <h3
          className={`max-w-md font-semibold tracking-tight text-white ${
            featured ? "text-4xl sm:text-5xl" : "text-2xl sm:text-3xl"
          }`}
        >
          {category.name}
        </h3>

        {category.description && (
          <p className="mt-3 max-w-sm text-sm leading-6 text-white/75">
            {category.description}
          </p>
        )}

        <div className="mt-6 flex items-center justify-between border-t border-white/30 pt-5">
          <span className="text-xs font-semibold text-white">
            Discover collection
          </span>
          <span className="flex h-10 w-10 items-center justify-center rounded-full border border-white/50 text-white transition duration-300 group-hover:rotate-45 group-hover:border-[#D8B58C] group-hover:bg-[#A17C50]">
            <ArrowUpRight size={19} />
          </span>
        </div>
      </div>
    </article>
  );

  return (
    <section id="categories" className="relative overflow-hidden bg-[#F8F5EF] px-5 py-24 sm:px-8 lg:px-12 lg:py-32">
      <div className="mx-auto max-w-[1440px]">
        <div className="mb-14 flex flex-col justify-between gap-7 lg:mb-16 lg:flex-row lg:items-end">
          <div>
            <div className="mb-5 flex items-center gap-3">
              <span className="h-px w-10 bg-[#A17C50]" />
              <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-[#A17C50]">
                Explore our collections
              </p>
            </div>

            <h2 className="max-w-3xl text-4xl font-semibold leading-[1.1] tracking-[-0.04em] text-[#171411] sm:text-5xl lg:text-6xl">
              Every room has
              <br />
              <span className="font-normal italic text-[#A17C50]">
                a story to tell.
              </span>
            </h2>
          </div>

          <div className="max-w-sm lg:pb-2">
            <p className="text-sm leading-7 text-[#777067] sm:text-base">
              From statement pieces to everyday essentials, find furniture
              that makes every corner feel like home.
            </p>

            <a
              href="#featured"
              className="group mt-6 inline-flex items-center gap-3 text-sm font-bold text-[#171411] transition hover:text-[#A17C50]"
            >
              View featured furniture
              <ArrowRight
                size={17}
                className="transition-transform group-hover:translate-x-1"
              />
            </a>
          </div>
        </div>

        {loading && (
          <div className="grid gap-5 lg:grid-cols-3">
            <div className="h-[520px] animate-pulse rounded-[2rem] bg-[#E9E1D6] lg:row-span-2" />
            <div className="h-[250px] animate-pulse rounded-[1.5rem] bg-[#E9E1D6]" />
            <div className="h-[250px] animate-pulse rounded-[1.5rem] bg-[#E9E1D6]" />
            <div className="h-[250px] animate-pulse rounded-[1.5rem] bg-[#E9E1D6]" />
            <div className="h-[250px] animate-pulse rounded-[1.5rem] bg-[#E9E1D6]" />
          </div>
        )}

        {!loading && error && (
          <div className="rounded-3xl bg-white px-6 py-16 text-center">
            <p className="text-sm text-[#777067]">{error}</p>
            <button
              onClick={fetchCategories}
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#171411] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#A17C50]"
            >
              <RefreshCw size={15} />
              Try again
            </button>
          </div>
        )}

        {!loading && !error && categories.length === 0 && (
          <div className="rounded-3xl bg-white px-6 py-16 text-center">
            <p className="font-semibold text-[#171411]">
              No categories available yet.
            </p>
            <p className="mt-2 text-sm text-[#777067]">
              Furniture categories will appear here when they are added.
            </p>
          </div>
        )}

        {!loading && !error && categories.length > 0 && (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category, index) =>
              renderCategory(category, index, index === 0)
            )}
          </div>
        )}
        
      </div>
    </section>
  );
}

export default CategorySection;