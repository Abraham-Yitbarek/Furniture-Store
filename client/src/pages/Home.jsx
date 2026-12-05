
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  MoveRight,
  Sparkles,
  Truck,
  ShieldCheck,
  Headphones,
  ChevronDown,
  Check,
  Sofa,
  PackageCheck,
} from "lucide-react";

import CustomerNavbar from "../components/layout/CustomerNavbar.jsx";
import Footer from "../components/layout/Footer.jsx";
import ProductDetails from "../components/products/ProductDetails.jsx";
import { getCategories } from "../services/categoryApi.js";
import { getProducts } from "../services/productApi.js";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const FEATURED_PRODUCTS_LIMIT = 4;

const imageUrl = (image) => {
  if (!image || typeof image !== "string") return null;
  if (image.startsWith("http")) return image;

  return `${API_URL.replace(/\/api\/?$/, "")}${
    image.startsWith("/") ? "" : "/"
  }${image}`;
};

const formatPrice = (price) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(Number(price || 0));

const DEFAULT_CATEGORY_IMAGE =
  "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=900&q=85";

const categoryImageMap = {
  beds: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=900&q=85",
  bedroom:
    "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=900&q=85",
  lighting:
    "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=900&q=85",
  chairs:
    "https://images.unsplash.com/photo-1503602642458-232111445657?auto=format&fit=crop&w=900&q=85",
  desks:
    "https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=900&q=85",
  tables:
    "https://images.unsplash.com/photo-1499933374294-4584851497cc?auto=format&fit=crop&w=900&q=85",
  sofas:
    "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=900&q=85",
  "sofas & couches":
    "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=900&q=85",
  storage:
    "https://images.unsplash.com/photo-1594620302200-9a762244a156?auto=format&fit=crop&w=900&q=85",
  "outdoor furniture": DEFAULT_CATEGORY_IMAGE,
};

const getCategoryImage = (category) => {
  if (category.image) return imageUrl(category.image);

  const name = (category.name || "").trim().toLowerCase();

  if (categoryImageMap[name]) return categoryImageMap[name];

  const matchingKey = Object.keys(categoryImageMap).find(
    (key) => name.includes(key) || key.includes(name)
  );

  return matchingKey
    ? categoryImageMap[matchingKey]
    : DEFAULT_CATEGORY_IMAGE;
};

const getCategoryValue = (category) => {
  const value =
    category.slug || category.name || category.id || category._id;

  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-");
};

const getProductImage = (product) => {
  const images = product.images;

  if (Array.isArray(images)) return imageUrl(images[0]);
  if (typeof images === "string") return imageUrl(images);

  return null;
};

function Home() {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);

  const [loading, setLoading] = useState(true);
  const [showAllCategories, setShowAllCategories] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    const loadHomeData = async () => {
      try {
        const [categoryData, productData] = await Promise.all([
          getCategories(),
          getProducts(),
        ]);

        const categoryList = Array.isArray(categoryData)
          ? categoryData
          : categoryData?.categories || [];

        const productList = Array.isArray(productData)
          ? productData
          : productData?.products || [];

        setCategories(categoryList);

        setProducts(
          productList.filter(
            (product) =>
              product.is_featured === true ||
              product.is_featured === 1 ||
              product.isFeatured === true
          )
        );
      } catch (error) {
        console.error("Unable to load homepage data:", error);
      } finally {
        setLoading(false);
      }
    };

    loadHomeData();
  }, []);

  // Display only four featured products on the homepage.
  const displayedProducts = products.slice(
    0,
    FEATURED_PRODUCTS_LIMIT
  );

  const displayedCategories = showAllCategories
    ? categories
    : categories.slice(0, 4);

  const faqs = [
    {
      question: "How can I explore your furniture collection?",
      answer:
        "You can browse all available furniture through the Products page. Use the category filters and search tools to find pieces that match your preferences.",
    },
    {
      question: "How do I place an order?",
      answer:
        "Open a product to view its details, then follow the available shopping options to add it to your cart and continue through checkout.",
    },
    {
      question: "Can I see product details before purchasing?",
      answer:
        "Yes. Select any featured product to open its product details and review the information available before making a purchase.",
    },
    {
      question: "How can I get help with an order?",
      answer:
        "You can contact the Fernwood support team through the contact information provided on the website.",
    },
  ];

  return (
    <>
      <CustomerNavbar />

      <main className="overflow-hidden bg-[#F8F5EF]">
        {/* HERO */}
        <section className="relative min-h-[650px] overflow-hidden bg-[#211B16] lg:min-h-[760px]">
          <img
            src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=2000&q=90"
            alt="Elegant modern living room"
            className="absolute inset-0 h-full w-full object-cover"
          />

          <div className="absolute inset-0 bg-gradient-to-r from-[#171411]/95 via-[#171411]/65 to-[#171411]/10" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#171411]/60 via-transparent to-transparent" />

          <div className="relative mx-auto flex min-h-[650px] max-w-[1500px] items-center px-6 py-24 lg:min-h-[760px] lg:px-16">
            <div className="max-w-3xl">
              <div className="mb-7 inline-flex items-center gap-3 border border-white/20 bg-white/10 px-4 py-2.5 backdrop-blur-sm">
                <Sparkles size={14} className="text-[#D7B58E]" />
                <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#E8D6C0]">
                  Welcome to Fernwood
                </span>
              </div>

              <h1 className="text-5xl font-semibold leading-[1.08] tracking-[-0.04em] text-white sm:text-6xl lg:text-[82px]">
                Make room
                <br />
                for beautiful
                <br />
                <span className="font-serif font-normal italic text-[#D7B58E]">
                  living.
                </span>
              </h1>

              <p className="mt-7 max-w-lg text-sm leading-8 text-white/75 sm:text-base">
                Furniture that brings comfort, character, and timeless beauty
                into your home. Discover thoughtfully selected pieces made
                for the way you live.
              </p>

              <div className="mt-10 flex flex-wrap items-center gap-5">
                <Link
                  to="/products"
                  className="group inline-flex items-center gap-4 bg-[#A17C50] px-8 py-4 text-[11px] font-bold uppercase tracking-wider text-white transition duration-300 hover:bg-white hover:text-[#211B16]"
                >
                  Explore collection
                  <ArrowUpRight
                    size={17}
                    className="transition-transform group-hover:-translate-y-1 group-hover:translate-x-1"
                  />
                </Link>

                <a
                  href="#categories"
                  className="inline-flex items-center gap-3 text-[11px] font-bold uppercase tracking-wider text-white/90 transition hover:text-[#D7B58E]"
                >
                  Discover categories
                  <ArrowRight size={16} />
                </a>
              </div>

              <div className="mt-16 grid max-w-xl grid-cols-3 gap-5 border-t border-white/20 pt-7">
                <div>
                  <p className="font-serif text-2xl text-[#D7B58E]">01</p>
                  <p className="mt-1 text-[9px] font-semibold uppercase tracking-[0.2em] text-white/60">
                    Thoughtful design
                  </p>
                </div>
                <div>
                  <p className="font-serif text-2xl text-[#D7B58E]">02</p>
                  <p className="mt-1 text-[9px] font-semibold uppercase tracking-[0.2em] text-white/60">
                    Everyday comfort
                  </p>
                </div>
                <div>
                  <p className="font-serif text-2xl text-[#D7B58E]">03</p>
                  <p className="mt-1 text-[9px] font-semibold uppercase tracking-[0.2em] text-white/60">
                    Timeless style
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="absolute bottom-10 right-10 hidden items-center gap-3 text-[9px] font-bold uppercase tracking-[0.25em] text-white/60 lg:flex">
            <span className="h-px w-12 bg-[#D7B58E]" />
            Designed for living
          </div>
        </section>

        {/* SHOPPING BENEFITS */}
        <section className="border-b border-[#E9E2D8] bg-white">
          <div className="mx-auto grid max-w-[1500px] grid-cols-2 divide-x divide-y divide-[#E9E2D8] px-6 py-6 sm:grid-cols-4 sm:divide-y-0 lg:px-16">
            {[
              {
                icon: Truck,
                title: "Delivery options",
                description: "Convenient delivery",
              },
              {
                icon: ShieldCheck,
                title: "Secure shopping",
                description: "Protected checkout",
              },
              {
                icon: PackageCheck,
                title: "Quality selection",
                description: "Thoughtful furniture",
              },
              {
                icon: Headphones,
                title: "Customer support",
                description: "Here to help",
              },
            ].map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.title}
                  className="flex items-center gap-4 px-3 py-5 sm:justify-center sm:px-4"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#F5F0E8] text-[#A17C50]">
                    <Icon size={20} strokeWidth={1.8} />
                  </div>

                  <div>
                    <p className="text-sm font-bold text-[#211B16] md:text-base">
                      {item.title}
                    </p>

                    <p className="mt-1 text-xs text-[#968A7D] md:text-sm">
                      {item.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
        
        {/* CATEGORIES */}
        <section
          id="categories"
          className="relative scroll-mt-24 overflow-hidden bg-[#F8F5EF] px-6 py-24 lg:px-16 lg:py-28"
        >
          <div className="mx-auto max-w-[1500px]">
            {/* SECTION HEADING */}
            <div className="mb-14 flex flex-col justify-between gap-7 md:flex-row md:items-end">
              <div className="max-w-2xl">
                <div className="mb-5 flex items-center gap-3">
                  <span className="h-px w-9 bg-[#A17C50]" />
                  <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#A17C50]">
                    Find your style
                  </span>
                </div>

                <h2 className="text-4xl font-semibold leading-tight tracking-[-0.045em] text-[#211B16] sm:text-5xl lg:text-6xl">
                  Every room has
                  <br />
                  <span className="font-serif font-normal italic text-[#A17C50]">
                    a story to tell.
                  </span>
                </h2>

                <p className="mt-6 max-w-lg text-sm leading-8 text-[#82776B]">
                  From statement pieces to everyday essentials, discover
                  furniture collections that bring comfort and character
                  into every corner of your home.
                </p>
              </div>

              <Link
                to="/products"
                className="group inline-flex w-fit items-center gap-4 border-b border-[#A17C50] pb-3 text-[10px] font-bold uppercase tracking-[0.18em] text-[#211B16] transition hover:text-[#A17C50]"
              >
                Discover all furniture
                <ArrowUpRight
                  size={17}
                  className="transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1"
                />
              </Link>
            </div>

            {/* CATEGORY GRID */}
            {loading ? (
              <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-6">
                {[1, 2, 3, 4].map((item) => (
                  <div
                    key={item}
                    className="aspect-[4/5] animate-pulse bg-[#EAE3D9]"
                  />
                ))}
              </div>
            ) : categories.length === 0 ? (
              <div className="border border-[#E9E2D8] bg-white py-16 text-center">
                <Sofa size={34} className="mx-auto mb-4 text-[#A17C50]" />
                <h3 className="text-lg font-semibold text-[#211B16]">
                  Collections coming soon
                </h3>
                <p className="mt-2 text-sm text-[#968A7D]">
                  Our furniture categories will be available here shortly.
                </p>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-6">
                  {displayedCategories.map((category, index) => {
                    const categoryValue = getCategoryValue(category);

                    return (
                      <Link
                        key={category.id || category._id || category.slug || index}
                        to={`/products?category=${encodeURIComponent(categoryValue)}`}
                        className="group relative aspect-[4/5] overflow-hidden bg-[#EAE5DE]"
                      >
                        {/* CATEGORY IMAGE */}
                        <img
                          src={getCategoryImage(category)}
                          alt={category.name}
                          loading="lazy"
                          className="h-full w-full object-cover transition duration-700 ease-out group-hover:scale-110"
                        />

                        {/* IMAGE OVERLAY */}
                        <div className="absolute inset-0 bg-gradient-to-t from-[#171411]/90 via-[#171411]/10 to-transparent transition duration-500 group-hover:from-[#171411]/95" />

                        {/* TOP LABEL */}
                        <div className="absolute left-4 right-4 top-4 flex items-center justify-between sm:left-5 sm:right-5 sm:top-5">
                          <span className="flex h-8 w-8 items-center justify-center rounded-full border border-white/50 bg-black/10 text-[10px] font-semibold text-white backdrop-blur-sm">
                            {String(index + 1).padStart(2, "0")}
                          </span>

                          <span className="translate-y-1 bg-white/15 px-3 py-2 text-[8px] font-bold uppercase tracking-[0.16em] text-white opacity-0 backdrop-blur-md transition duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                            Explore
                          </span>
                        </div>

                        {/* CATEGORY DETAILS */}
                        <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-6">
                          <p className="mb-2 text-[9px] font-bold uppercase tracking-[0.2em] text-[#D7B58E]">
                            Fernwood collection
                          </p>

                          <div className="flex items-end justify-between gap-2">
                            <div className="min-w-0">
                              <h3 className="text-base font-semibold leading-snug text-white sm:text-xl">
                                {category.name}
                              </h3>

                              {category.product_count !== undefined && (
                                <p className="mt-2 text-[10px] text-white/70 sm:text-xs">
                                  {category.product_count}{" "}
                                  {Number(category.product_count) === 1
                                    ? "piece"
                                    : "pieces"}
                                </p>
                              )}
                            </div>

                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F8F5EF] text-[#211B16] transition duration-300 group-hover:-translate-y-1 group-hover:bg-[#A17C50] group-hover:text-white sm:h-11 sm:w-11">
                              <ArrowUpRight size={18} />
                            </span>
                          </div>

                          <div className="mt-4 h-px w-full origin-left scale-x-0 bg-[#D7B58E] transition-transform duration-500 group-hover:scale-x-100" />
                        </div>
                      </Link>
                    );
                  })}
                </div>

                {/* SHOW MORE */}
                {categories.length > 4 && (
                  <div className="mt-12 flex justify-center">
                    <button
                      type="button"
                      onClick={() => setShowAllCategories((prev) => !prev)}
                      className="group inline-flex items-center gap-4 border border-[#D8CFC3] bg-white px-8 py-4 text-[10px] font-bold uppercase tracking-[0.16em] text-[#211B16] transition duration-300 hover:border-[#A17C50] hover:bg-[#A17C50] hover:text-white"
                    >
                      {showAllCategories
                        ? "Show fewer categories"
                        : "Explore all categories"}

                      <ChevronDown
                        size={16}
                        className={`transition-transform duration-300 ${
                          showAllCategories
                            ? "rotate-180"
                            : "group-hover:translate-y-1"
                        }`}
                      />
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </section>
        
        {/* FEATURED PRODUCTS */}
        <section
          id="featured"
          className="scroll-mt-24 bg-[#F0EBE3] px-6 py-24 lg:px-16 lg:py-28"
        >
          <div className="mx-auto max-w-[1500px]">
            {/* SECTION HEADING */}
            <div className="mb-14 flex flex-col justify-between gap-7 md:flex-row md:items-end">
              <div className="max-w-2xl">
                {/* SECTION LABEL */}
                <div className="mb-6 flex items-center gap-3">
                  <span className="h-px w-10 bg-[#A17C50]" />
                  <span className="text-[10px] font-bold uppercase tracking-[0.28em] text-[#A17C50]">
                    Curated for your home
                  </span>
                  <span className="h-px w-10 bg-[#D8C9B7]" />
                </div>

                {/* HEADING */}
                <h2 className="max-w-xl text-4xl font-semibold leading-[1.12] tracking-[-0.05em] text-[#211B16] sm:text-5xl lg:text-6xl">
                  Furniture that makes
                  <br />
                  <span className="font-serif font-normal italic text-[#A17C50]">
                    a lasting impression.
                  </span>
                </h2>

                {/* DESCRIPTION */}
                <p className="mt-7 max-w-md text-sm leading-8 text-[#82776B] sm:text-base">
                  Explore a considered collection of beautiful furniture, where
                  timeless craftsmanship meets everyday comfort and thoughtful design.
                </p>

                {/* SMALL DECORATIVE DETAIL */}
                <div className="mt-8 flex items-center gap-3">
                  <span className="h-[2px] w-8 bg-[#A17C50]" />
                  <span className="text-[9px] font-semibold uppercase tracking-[0.2em] text-[#A39789]">
                    Designed for living
                  </span>
                </div>
              </div>
            </div>

            {/* PRODUCTS */}
            {loading ? (
              <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-6">
                {[1, 2, 3, 4].map((item) => (
                  <div key={item}>
                    <div className="aspect-[4/5] animate-pulse bg-[#E3DACE]" />
                    <div className="mt-4 h-4 w-3/4 animate-pulse bg-[#E3DACE]" />
                    <div className="mt-3 h-3 w-1/3 animate-pulse bg-[#E3DACE]" />
                  </div>
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="border border-[#DDD2C4] bg-[#F8F5EF] py-20 text-center">
                <Sofa
                  size={38}
                  className="mx-auto mb-5 text-[#B9A58E]"
                  strokeWidth={1.4}
                />

                <h3 className="text-xl font-semibold text-[#211B16]">
                  Something beautiful is coming.
                </h3>

                <p className="mt-3 text-sm text-[#968A7D]">
                  Our featured furniture will be displayed here soon.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
                {displayedProducts.map((product, index) => {
                  const image = getProductImage(product);

                  const hasDiscount =
                    Number(product.discount_price) > 0 &&
                    Number(product.discount_price) < Number(product.price);

                  return (
                    <button
                      key={product.id || product._id}
                      type="button"
                      onClick={() => setSelectedProduct(product)}
                      className="group w-full text-left"
                    >
                      {/* PRODUCT IMAGE */}
                      <div className="relative aspect-[4/5] overflow-hidden bg-[#E5DED4]">
                        {image ? (
                          <img
                            src={image}
                            alt={product.name}
                            loading="lazy"
                            className="h-full w-full object-cover transition duration-700 ease-out group-hover:scale-110"
                          />
                        ) : (
                          <div className="flex h-full flex-col items-center justify-center gap-3 text-[#968A7D]">
                            <Sofa size={30} strokeWidth={1.3} />
                            <span className="text-xs">
                              Image coming soon
                            </span>
                          </div>
                        )}

                        {/* IMAGE OVERLAY */}
                        <div className="absolute inset-0 bg-gradient-to-t from-[#171411]/35 via-transparent to-transparent opacity-0 transition duration-500 group-hover:opacity-100" />

                        {/* PRODUCT LABELS */}
                        <div className="absolute left-3 top-3 flex flex-wrap gap-2 sm:left-4 sm:top-4">
                          <span className="bg-[#F8F5EF] px-3 py-2 text-[9px] font-bold uppercase tracking-[0.12em] text-[#A17C50]">
                            Featured
                          </span>

                          {hasDiscount && (
                            <span className="bg-[#A17C50] px-3 py-2 text-[9px] font-bold uppercase tracking-[0.12em] text-white">
                              Sale
                            </span>
                          )}
                        </div>

                        {/* QUICK VIEW */}
                        <div className="absolute inset-0 flex items-center justify-center">
                          <span className="flex h-12 w-12 translate-y-4 items-center justify-center rounded-full bg-[#F8F5EF] text-[#211B16] opacity-0 shadow-lg transition duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                            <ArrowUpRight size={20} />
                          </span>
                        </div>

                        {/* PRODUCT NUMBER */}
                        <span className="absolute bottom-4 left-4 text-[10px] font-semibold tracking-wider text-white/80">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                      </div>

                      {/* PRODUCT INFORMATION */}
                      <div className="pt-5">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="mb-2 text-[9px] font-bold uppercase tracking-[0.18em] text-[#A17C50]">
                              {product.brand || "Fernwood collection"}
                            </p>

                            <h3 className="line-clamp-2 text-sm font-semibold leading-6 text-[#211B16] transition duration-300 group-hover:text-[#A17C50] sm:text-base">
                              {product.name}
                            </h3>

                            {product.material && (
                              <p className="mt-2 text-xs text-[#968A7D]">
                                {product.material}
                              </p>
                            )}
                          </div>

                          <div className="shrink-0 text-right">
                            <p className="text-sm font-bold text-[#A17C50] sm:text-base">
                              {formatPrice(
                                hasDiscount
                                  ? product.discount_price
                                  : product.price
                              )}
                            </p>

                            {hasDiscount && (
                              <p className="mt-1 text-[10px] text-[#968A7D] line-through">
                                {formatPrice(product.price)}
                              </p>
                            )}
                          </div>
                        </div>

                        {/* VIEW DETAILS */}
                        <div className="mt-5 flex items-center justify-between border-t border-[#DCD2C5] pt-4">
                          <span className="text-[9px] font-bold uppercase tracking-[0.16em] text-[#82776B] transition group-hover:text-[#A17C50]">
                            View product details
                          </span>

                          <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[#D8CFC3] text-[#A17C50] transition duration-300 group-hover:border-[#A17C50] group-hover:bg-[#A17C50] group-hover:text-white">
                            <ArrowRight size={15} />
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {/* FULL COLLECTION BUTTON */}
            {!loading && products.length > FEATURED_PRODUCTS_LIMIT && (
              <div className="mt-16 flex justify-center">
                <Link
                  to="/products"
                  className="group inline-flex items-center gap-4 bg-[#211B16] px-9 py-4 text-[10px] font-bold uppercase tracking-[0.17em] text-white transition duration-300 hover:bg-[#A17C50]"
                >
                  View the full collection
                  <ArrowUpRight
                    size={17}
                    className="transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1"
                  />
                </Link>
              </div>
            )}
          </div>
        </section>

        {/* EDITORIAL SECTION */}
        <section className="mx-auto max-w-[1500px] px-6 py-24 lg:px-16 lg:py-32">
          <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
            <div className="relative">
              <div className="absolute -left-4 -top-4 h-full w-full border border-[#D8C6B0] sm:-left-6 sm:-top-6" />

              <div className="relative h-[370px] overflow-hidden sm:h-[480px] lg:h-[550px]">
                <img
                  src="https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1200&q=90"
                  alt="Warm and elegant home interior"
                  loading="lazy"
                  className="h-full w-full object-cover transition duration-700 hover:scale-105"
                />
              </div>

              <div className="absolute -bottom-5 right-5 bg-[#211B16] px-6 py-5 sm:-right-6 sm:px-8 sm:py-6">
                <p className="font-serif text-2xl italic text-[#D7B58E]">
                  Feel at home.
                </p>
                <p className="mt-1 text-[9px] font-bold uppercase tracking-[0.2em] text-white/60">
                  The Fernwood experience
                </p>
              </div>
            </div>

            <div className="max-w-xl lg:pl-4">
              <span className="text-[10px] font-bold uppercase tracking-[0.28em] text-[#A17C50]">
                More than furniture
              </span>

              <h2 className="mt-5 text-4xl font-semibold leading-[1.15] tracking-[-0.04em] text-[#211B16] sm:text-5xl lg:text-6xl">
                Thoughtful furniture.
                <br />
                <span className="font-serif font-normal italic text-[#A17C50]">
                  Meaningful spaces.
                </span>
              </h2>

              <p className="mt-7 text-sm leading-8 text-[#82776B]">
                Your home is more than a place. It is where everyday moments
                become memories. At Fernwood, we believe the right furniture
                can transform how a space looks, feels, and lives.
              </p>

              <p className="mt-4 text-sm leading-8 text-[#82776B]">
                Discover pieces that complement your style and bring a
                little more beauty into everyday living.
              </p>

              <Link
                to="/products"
                className="group mt-9 inline-flex items-center gap-4 bg-[#211B16] px-7 py-4 text-[10px] font-bold uppercase tracking-wider text-white transition hover:bg-[#A17C50]"
              >
                Discover Fernwood
                <ArrowRight
                  size={16}
                  className="transition-transform group-hover:translate-x-1"
                />
              </Link>
            </div>
          </div>
        </section>

        {/* FAQ SECTION */}
        <section className="relative overflow-hidden bg-[#F0EBE3] px-6 py-24 lg:px-16 lg:py-28">
          <div className="mx-auto max-w-[1400px]">
            <div className="mb-14 text-center">
              <span className="inline-flex items-center gap-3 text-[10px] font-bold uppercase tracking-[0.3em] text-[#A17C50]">
                <span className="h-px w-8 bg-[#A17C50]" />
                Here to make things easier
                <span className="h-px w-8 bg-[#A17C50]" />
              </span>

              <h2 className="mt-5 text-4xl font-semibold tracking-[-0.04em] text-[#211B16] md:text-5xl">
                A little help goes
                <span className="font-serif font-normal italic text-[#A17C50]">
                  {" "}a long way.
                </span>
              </h2>

              <p className="mx-auto mt-5 max-w-lg text-sm leading-8 text-[#82776B]">
                Everything you need to know about discovering, choosing, and
                shopping for furniture at Fernwood.
              </p>
            </div>

            <div className="grid items-stretch gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-14">
              {/* LEFT FEATURE PANEL */}
              <div className="relative min-h-[480px] overflow-hidden bg-[#211B16]">
                <img
                  src="https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1100&q=90"
                  alt="Beautifully styled modern living space"
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover opacity-65"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-[#171411]/95 via-[#171411]/45 to-[#171411]/10" />

                <div className="relative flex h-full min-h-[480px] flex-col justify-between p-8 sm:p-10">
                  <div>
                    <span className="inline-flex items-center gap-2 border border-white/30 bg-white/10 px-4 py-2 text-[9px] font-bold uppercase tracking-[0.22em] text-white backdrop-blur-sm">
                      <Sparkles size={13} className="text-[#D7B58E]" />
                      Fernwood support
                    </span>
                  </div>

                  <div>
                    <p className="font-serif text-3xl italic text-[#D7B58E] sm:text-4xl">
                      Feel at home.
                    </p>

                    <h3 className="mt-4 max-w-sm text-3xl font-semibold leading-tight text-white sm:text-4xl">
                      Your questions deserve thoughtful answers.
                    </h3>

                    <p className="mt-5 max-w-sm text-sm leading-7 text-white/70">
                      From finding the right furniture to understanding your
                      shopping experience, we're here to make things simple.
                    </p>

                    <Link
                      to="/products"
                      className="group mt-8 inline-flex items-center gap-4 bg-[#A17C50] px-7 py-4 text-[10px] font-bold uppercase tracking-wider text-white transition hover:bg-white hover:text-[#211B16]"
                    >
                      Explore our collection
                      <ArrowUpRight
                        size={16}
                        className="transition-transform group-hover:-translate-y-1 group-hover:translate-x-1"
                      />
                    </Link>
                  </div>

                  <div className="mt-10 flex items-center justify-between border-t border-white/20 pt-5">
                    <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-white/60">
                      FURNITURE FOR MODERN LIVING
                    </span>
                    <span className="font-serif text-xl italic text-[#D7B58E]">
                      F.
                    </span>
                  </div>
                </div>
              </div>

              {/* RIGHT FAQ ACCORDION */}
              <div>
                <div className="mb-7 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#A17C50]">
                      Need a little help?
                    </span>
                    <h3 className="mt-2 text-2xl font-semibold text-[#211B16]">
                      Frequently asked questions.
                    </h3>
                  </div>

                  <span className="hidden h-12 w-12 items-center justify-center rounded-full border border-[#D8CFC3] text-[#A17C50] sm:flex">
                    <Headphones size={21} />
                  </span>
                </div>

                <div className="space-y-3">
                  {faqs.map((faq, index) => (
                    <div
                      key={faq.question}
                      className={`overflow-hidden border transition-all duration-300 ${
                        openFaq === index
                          ? "border-[#A17C50] bg-white shadow-sm"
                          : "border-[#E1D8CC] bg-[#F8F5EF] hover:border-[#C5A783]"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setOpenFaq(openFaq === index ? -1 : index)
                        }
                        aria-expanded={openFaq === index}
                        className="flex w-full items-center justify-between gap-5 px-5 py-5 text-left sm:px-6"
                      >
                        <span className="flex items-center gap-4">
                          <span
                            className={`flex h-9 w-9 shrink-0 items-center justify-center text-[10px] font-bold transition ${
                              openFaq === index
                                ? "bg-[#A17C50] text-white"
                                : "bg-[#EDE5DA] text-[#A17C50]"
                            }`}
                          >
                            {String(index + 1).padStart(2, "0")}
                          </span>

                          <span
                            className={`text-sm font-semibold transition sm:text-base ${
                              openFaq === index
                                ? "text-[#A17C50]"
                                : "text-[#211B16]"
                            }`}
                          >
                            {faq.question}
                          </span>
                        </span>

                        <span
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition duration-300 ${
                            openFaq === index
                              ? "rotate-180 bg-[#A17C50] text-white"
                              : "bg-[#EDE5DA] text-[#A17C50]"
                          }`}
                        >
                          <ChevronDown size={17} />
                        </span>
                      </button>

                      {openFaq === index && (
                        <div className="px-5 pb-6 pl-[4.5rem] sm:px-6 sm:pl-[4.75rem]">
                          <div className="mb-4 h-px w-full bg-[#EDE5DA]" />
                          <p className="max-w-xl text-sm leading-8 text-[#82776B]">
                            {faq.answer}
                          </p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* FINAL CTA */}
        <section className="relative overflow-hidden bg-[#211B16] px-6 py-24 text-center lg:px-12 lg:py-28">
          <div className="absolute -left-24 -top-24 h-64 w-64 rounded-full border border-white/10" />
          <div className="absolute -bottom-32 -right-20 h-80 w-80 rounded-full border border-white/10" />

          <div className="relative mx-auto max-w-3xl">
            <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#D7B58E]">
              Make yourself at home
            </span>

            <h2 className="mx-auto mt-5 max-w-3xl font-serif text-4xl italic leading-tight text-white sm:text-5xl lg:text-6xl">
              A beautiful home begins with the right pieces.
            </h2>

            <p className="mx-auto mt-5 max-w-lg text-sm leading-7 text-white/60">
              Find the furniture that makes your space feel complete.
              Discover the Fernwood collection today.
            </p>

            <Link
              to="/products"
              className="mt-9 inline-flex items-center gap-3 bg-[#A17C50] px-8 py-4 text-[10px] font-bold uppercase tracking-wider text-white transition hover:bg-white hover:text-[#211B16]"
            >
              Shop the collection
              <ArrowUpRight size={16} />
            </Link>

            <div className="mt-12 flex items-center justify-center gap-2 text-[9px] font-bold uppercase tracking-[0.2em] text-white/40">
              <Check size={13} className="text-[#D7B58E]" />
              FURNITURE FOR MODERN LIVING
            </div>
          </div>
        </section>
      </main>

      <Footer />

      {selectedProduct && (
        <ProductDetails
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
        />
      )}
    </>
  );
}

export default Home;