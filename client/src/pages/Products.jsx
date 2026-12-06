
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Search,
  RefreshCw,
  ShoppingBag,
  ArrowUpDown,
  X,
  ArrowRight,
  Heart,
  Star,
} from "lucide-react";

import CustomerNavbar from "../components/layout/CustomerNavbar.jsx";
import Footer from "../components/layout/Footer.jsx";
import ProductDetails from "../components/products/ProductDetails.jsx";

import {
  getProducts,
  getProductVariants,
} from "../services/productApi.js";

import { getCategories } from "../services/categoryApi.js";

import {
  getDefaultWishlist,
  getWishlists,
  getWishlistById,
  createWishlist,
  addToWishlist,
  removeFromWishlist,
} from "../services/wishlistApi.js";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const SERVER_URL = API_URL.replace(/\/api\/?$/, "");

function imageUrl(image) {
  if (!image || typeof image !== "string") return null;

  const cleanImage = image.trim();

  if (!cleanImage) return null;

  if (/^https?:\/\//i.test(cleanImage)) return cleanImage;

  return `${SERVER_URL}${
    cleanImage.startsWith("/") ? "" : "/"
  }${cleanImage}`;
}

function formatPrice(price) {
  return `$${Number(price || 0).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

const normalizeCategory = (value) =>
  String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[\s_]+/g, "-");

const getCategoryId = (category) =>
  String(category?.id || category?._id || "");

const categoryMatchesValue = (category, value) => {
  const normalizedValue = normalizeCategory(value);

  return [
    getCategoryId(category),
    category?.slug,
    category?.name,
  ].some((item) => normalizeCategory(item) === normalizedValue);
};

const productMatchesCategory = (product, category) => {
  const categoryId = getCategoryId(category);
  const categorySlug = normalizeCategory(category.slug);
  const categoryName = normalizeCategory(category.name);

  const productCategoryId = String(
    product.category_id ||
      product.category?.id ||
      product.category?._id ||
      ""
  );

  const productCategorySlug = normalizeCategory(
    product.category?.slug
  );

  const productCategoryName = normalizeCategory(
    typeof product.category === "string"
      ? product.category
      : product.category?.name
  );

  return (
    (categoryId && productCategoryId === categoryId) ||
    (categorySlug && productCategorySlug === categorySlug) ||
    (categoryName && productCategoryName === categoryName) ||
    (categorySlug && productCategoryName === categorySlug) ||
    (categoryName && productCategorySlug === categoryName)
  );
};

// ==========================================
// AUTHENTICATION
// ==========================================

const getStoredToken = () => {
  try {
    const user = JSON.parse(
      localStorage.getItem("fernwood_user") || "null"
    );

    return user?.token || null;
  } catch {
    return null;
  }
};

// ==========================================
// WISHLIST RESPONSE HELPERS
// ==========================================

const getWishlistObject = (response) =>
  response?.wishlist ||
  response?.data?.wishlist ||
  response?.data ||
  response ||
  null;

const getWishlistArray = (response) => {
  if (Array.isArray(response)) return response;

  if (Array.isArray(response?.wishlists)) {
    return response.wishlists;
  }

  if (Array.isArray(response?.data)) {
    return response.data;
  }

  if (Array.isArray(response?.data?.wishlists)) {
    return response.data.wishlists;
  }

  return [];
};

const getWishlistItems = (response) => {
  const wishlist = getWishlistObject(response);

  if (Array.isArray(wishlist?.items)) {
    return wishlist.items;
  }

  if (Array.isArray(response?.items)) {
    return response.items;
  }

  return [];
};

const getWishlistId = (wishlist) =>
  wishlist?.id ||
  wishlist?._id ||
  wishlist?.wishlist_id ||
  null;

const getWishlistItemId = (item) =>
  item?.id ||
  item?.wishlist_item_id ||
  item?.item_id ||
  item?._id ||
  null;

const getWishlistProductId = (item) =>
  String(
    item?.product_id ||
      item?.productId ||
      item?.product?.id ||
      item?.product?.product_id ||
      item?.product_variant?.product_id ||
      item?.variant?.product_id ||
      ""
  );

const getWishlistVariantId = (item) =>
  item?.product_variant_id ||
  item?.productVariantId ||
  item?.product_variant?.id ||
  item?.variant?.id ||
  null;

const isDefaultWishlist = (wishlist) =>
  wishlist?.is_default === true ||
  wishlist?.is_default === "true" ||
  wishlist?.is_default === 1 ||
  wishlist?.isDefault === true;

// ==========================================
// PRODUCT VARIANT HELPERS
// ==========================================

const getProductVariantId = (product) => {
  const variant =
    product?.variants?.[0] ||
    product?.product_variants?.[0] ||
    product?.productVariants?.[0] ||
    product?.default_variant ||
    product?.defaultVariant ||
    null;

  return (
    product?.product_variant_id ||
    product?.productVariantId ||
    product?.variant_id ||
    product?.variantId ||
    variant?.id ||
    variant?._id ||
    null
  );
};

const getVariantId = (variant) =>
  variant?.id ||
  variant?.product_variant_id ||
  variant?.variant_id ||
  variant?._id ||
  null;

const isActiveVariant = (variant) =>
  variant?.is_active === true ||
  variant?.is_active === "true" ||
  variant?.is_active === 1;

// ==========================================
// WISHLIST SERVICE HELPERS
// ==========================================

const getOrCreateDefaultWishlist = async () => {
  let wishlist = null;

  try {
    const response = await getDefaultWishlist();
    wishlist = getWishlistObject(response);
  } catch {
    // Default wishlist may not exist.
  }

  if (getWishlistId(wishlist)) {
    return wishlist;
  }

  const response = await getWishlists();
  const wishlists = getWishlistArray(response);

  wishlist =
    wishlists.find(isDefaultWishlist) ||
    wishlists[0] ||
    null;

  if (getWishlistId(wishlist)) {
    return wishlist;
  }

  const created = await createWishlist({
    name: "My Wishlist",
    isDefault: true,
  });

  wishlist = getWishlistObject(created);

  if (!getWishlistId(wishlist)) {
    throw new Error("Unable to create your wishlist.");
  }

  return wishlist;
};

const getActiveProductVariantId = async (product) => {
  let productVariantId = getProductVariantId(product);

  if (productVariantId) {
    return productVariantId;
  }

  const productId = product?.id || product?._id;

  if (!productId) {
    throw new Error("Invalid product ID.");
  }

  const variantsResponse = await getProductVariants(productId);

  const variants = Array.isArray(variantsResponse)
    ? variantsResponse
    : variantsResponse?.variants || [];

  const activeVariant = variants.find(
    (variant) => isActiveVariant(variant) && getVariantId(variant)
  );

  productVariantId = getVariantId(activeVariant);

  if (!productVariantId) {
    throw new Error(
      "No active variant is available for this product."
    );
  }

  return productVariantId;
};

const fetchWishlistItems = async (wishlistId) => {
  const response = await getWishlistById(wishlistId);

  const wishlist = getWishlistObject(response);

  return {
    wishlist,
    items: getWishlistItems(response),
  };
};

const buildSavedItems = (items) => {
  const saved = {};

  items.forEach((item) => {
    const productId = getWishlistProductId(item);
    const itemId = getWishlistItemId(item);

    if (productId && itemId) {
      saved[productId] = {
        itemId,
        productVariantId: getWishlistVariantId(item),
      };
    }
  });

  return saved;
};

// ==========================================
// PRODUCTS PAGE
// ==========================================

function Products() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedProduct, setSelectedProduct] = useState(null);

  const [savedItems, setSavedItems] = useState({});
  const [wishlistId, setWishlistId] = useState(null);
  const [wishlistLoading, setWishlistLoading] = useState({});
  const [notice, setNotice] = useState("");

  const [search, setSearch] = useState(
    searchParams.get("search") || ""
  );

  const [selectedCategory, setSelectedCategory] = useState(
    searchParams.get("category") || "all"
  );

  const [sort, setSort] = useState("newest");

  const showNotice = (message) => {
    setNotice(message);

    window.clearTimeout(showNotice.timeout);

    showNotice.timeout = window.setTimeout(() => {
      setNotice("");
    }, 3500);
  };

  // ==========================================
  // LOAD PRODUCTS AND CATEGORIES
  // ==========================================

  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const [productData, categoryData] = await Promise.all([
        getProducts(),
        getCategories(),
      ]);

      setProducts(
        Array.isArray(productData)
          ? productData
          : productData?.products || []
      );

      setCategories(
        Array.isArray(categoryData)
          ? categoryData
          : categoryData?.categories || []
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to load products. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // LOAD EXISTING WISHLIST
  // ==========================================

  const loadWishlist = async () => {
    if (!getStoredToken()) {
      setSavedItems({});
      setWishlistId(null);
      return;
    }

    try {
      const wishlist = await getOrCreateDefaultWishlist();
      const id = getWishlistId(wishlist);

      if (!id) {
        throw new Error("Unable to identify your wishlist.");
      }

      setWishlistId(id);

      const { items } = await fetchWishlistItems(id);

      setSavedItems(buildSavedItems(items));
    } catch (err) {
      console.error("Unable to load wishlist:", err);
    }
  };

  useEffect(() => {
    fetchData();

    if (getStoredToken()) {
      loadWishlist();
    }
  }, []);

  // ==========================================
  // URL FILTERS
  // ==========================================

  useEffect(() => {
    setSearch(searchParams.get("search") || "");

    const requestedCategory =
      searchParams.get("category") || "all";

    if (requestedCategory === "all") {
      setSelectedCategory("all");
      return;
    }

    const matchedCategory = categories.find((category) =>
      categoryMatchesValue(category, requestedCategory)
    );

    setSelectedCategory(
      matchedCategory
        ? getCategoryId(matchedCategory)
        : requestedCategory
    );
  }, [searchParams, categories]);

  useEffect(() => {
    const params = new URLSearchParams();

    if (search.trim()) {
      params.set("search", search.trim());
    }

    if (selectedCategory !== "all") {
      params.set("category", selectedCategory);
    }

    setSearchParams(params, { replace: true });
  }, [search, selectedCategory, setSearchParams]);

  // ==========================================
  // ADD OR REMOVE WISHLIST ITEM
  // ==========================================

  const handleWishlistToggle = async (event, product) => {
    event.preventDefault();
    event.stopPropagation();

    if (!getStoredToken()) {
      showNotice("Please log in to save products to your wishlist.");
      return;
    }

    const productId = String(product.id || product._id || "");

    if (!productId || wishlistLoading[productId]) {
      return;
    }

    setWishlistLoading((previous) => ({
      ...previous,
      [productId]: true,
    }));

    try {
      if (savedItems[productId]) {
        const itemId = savedItems[productId].itemId;

        if (!itemId) {
          throw new Error(
            "Unable to identify this wishlist item. Please refresh the page."
          );
        }

        await removeFromWishlist(itemId);

        const activeWishlistId =
          wishlistId ||
          getWishlistId(await getOrCreateDefaultWishlist());

        const { items } = await fetchWishlistItems(activeWishlistId);

        setSavedItems(buildSavedItems(items));

        showNotice("Removed from your wishlist.");
        return;
      }

      let activeWishlistId = wishlistId;

      if (!activeWishlistId) {
        const wishlist = await getOrCreateDefaultWishlist();

        activeWishlistId = getWishlistId(wishlist);

        if (!activeWishlistId) {
          throw new Error("Unable to identify your wishlist.");
        }

        setWishlistId(activeWishlistId);
      }

      const productVariantId =
        await getActiveProductVariantId(product);

      const addResponse = await addToWishlist({
        wishlistId: activeWishlistId,
        productVariantId,
      });

      const { items } = await fetchWishlistItems(activeWishlistId);

      const matchingItem = items.find(
        (item) =>
          Number(getWishlistVariantId(item)) ===
          Number(productVariantId)
      );

      if (!matchingItem || !getWishlistItemId(matchingItem)) {
        throw new Error(
          addResponse?.message ||
            "The product could not be verified in your wishlist. Please try again."
        );
      }

      setSavedItems((previous) => ({
        ...previous,
        [productId]: {
          itemId: getWishlistItemId(matchingItem),
          productVariantId: getWishlistVariantId(matchingItem),
        },
      }));

      showNotice(
        addResponse?.alreadyExists
          ? "This product is already in your wishlist."
          : "Added to your wishlist."
      );
    } catch (err) {
      console.error("Wishlist error:", err);

      showNotice(
        err.response?.data?.message ||
          err.message ||
          "Unable to update your wishlist. Please try again."
      );
    } finally {
      setWishlistLoading((previous) => ({
        ...previous,
        [productId]: false,
      }));
    }
  };

  // ==========================================
  // FILTER AND SORT PRODUCTS
  // ==========================================

  const filteredProducts = useMemo(() => {
    let result = [...products];

    if (search.trim()) {
      const term = search.toLowerCase();

      result = result.filter((product) =>
        [
          product.name,
          product.description,
          product.brand,
          product.material,
        ]
          .filter(Boolean)
          .some((value) =>
            String(value).toLowerCase().includes(term)
          )
      );
    }

    if (selectedCategory !== "all") {
      const selectedCategoryObject = categories.find(
        (category) =>
          getCategoryId(category) === String(selectedCategory) ||
          categoryMatchesValue(category, selectedCategory)
      );

      if (selectedCategoryObject) {
        result = result.filter((product) =>
          productMatchesCategory(product, selectedCategoryObject)
        );
      } else {
        result = result.filter((product) => {
          const categoryValue = normalizeCategory(selectedCategory);

          return (
            normalizeCategory(product.category?.slug) === categoryValue ||
            normalizeCategory(product.category?.name) === categoryValue ||
            normalizeCategory(product.category) === categoryValue
          );
        });
      }
    }

    if (sort === "price-low") {
      result.sort(
        (a, b) =>
          Number(a.discount_price || a.price) -
          Number(b.discount_price || b.price)
      );
    } else if (sort === "price-high") {
      result.sort(
        (a, b) =>
          Number(b.discount_price || b.price) -
          Number(a.discount_price || a.price)
      );
    } else if (sort === "name") {
      result.sort((a, b) => a.name.localeCompare(b.name));
    }

    return result;
  }, [products, categories, search, selectedCategory, sort]);

  const activeCategory = categories.find(
    (category) =>
      getCategoryId(category) === String(selectedCategory) ||
      categoryMatchesValue(category, selectedCategory)
  );

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <>
      <CustomerNavbar />

      {notice && (
        <div
          role="status"
          className="fixed right-5 top-24 z-[100] max-w-sm border border-[#DED2C3] bg-white px-5 py-4 text-sm font-medium text-[#30251D] shadow-xl"
        >
          {notice}
        </div>
      )}

      <main className="min-h-screen bg-[#F8F5EF]">
        <section className="relative overflow-hidden bg-[#171411] px-5 py-24 text-center sm:px-8 lg:py-32">
          <div className="absolute left-1/2 top-0 h-72 w-72 -translate-x-1/2 rounded-full bg-[#A17C50]/10 blur-[100px]" />

          <div className="relative mx-auto max-w-3xl">
            <p className="mb-5 text-[11px] font-bold uppercase tracking-[0.3em] text-[#C19A6B]">
              The Fernwood Collection
            </p>

            <h1 className="text-4xl font-semibold tracking-tight text-white sm:text-6xl lg:text-7xl">
              Furniture for
              <span className="mt-2 block font-normal italic text-[#C19A6B]">
                Living.
              </span>
            </h1>

            <p className="mx-auto mt-7 max-w-xl text-sm leading-8 text-white/60 sm:text-base">
              Discover thoughtfully designed furniture that brings comfort,
              character, and timeless elegance into your home.
            </p>

            <div className="mx-auto mt-9 h-px w-16 bg-[#A17C50]" />
          </div>
        </section>

        <section className="px-5 py-14 sm:px-8 lg:px-12 lg:py-20">
          <div className="mx-auto max-w-[1440px]">
            <div className="mb-12">
              <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
                <div>
                  <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.25em] text-[#9B7048]">
                    Find your style
                  </p>

                  <h2 className="text-3xl font-semibold tracking-tight text-[#30251D] sm:text-4xl">
                    Explore Furniture
                  </h2>

                  <p className="mt-3 text-sm text-[#75685B]">
                    {loading
                      ? "Discovering our collection..."
                      : `${filteredProducts.length} ${
                          filteredProducts.length === 1
                            ? "piece"
                            : "pieces"
                        } to explore`}
                  </p>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row">
                  <div className="group relative min-w-0 sm:w-80">
                    <Search
                      size={17}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-[#9B8977] transition group-focus-within:text-[#8B6848]"
                    />

                    <input
                      type="text"
                      value={search}
                      onChange={(event) => setSearch(event.target.value)}
                      placeholder="Search furniture..."
                      className="w-full border border-[#DED2C3] bg-[#F1EBE2] py-3.5 pl-11 pr-11 text-sm text-[#30251D] outline-none transition placeholder:text-[#9B8977] focus:border-[#8B6848] focus:ring-1 focus:ring-[#8B6848]/20"
                    />

                    {search && (
                      <button
                        type="button"
                        onClick={() => setSearch("")}
                        aria-label="Clear search"
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-[#9B8977] transition hover:text-[#30251D]"
                      >
                        <X size={16} />
                      </button>
                    )}
                  </div>

                  <div className="relative sm:w-56">
                    <ArrowUpDown
                      size={16}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-[#9B8977]"
                    />

                    <select
                      value={sort}
                      onChange={(event) => setSort(event.target.value)}
                      className="w-full appearance-none border border-[#DED2C3] bg-[#F1EBE2] py-3.5 pl-11 pr-4 text-sm text-[#30251D] outline-none transition focus:border-[#8B6848] focus:ring-1 focus:ring-[#8B6848]/20"
                    >
                      <option value="newest">Default order</option>
                      <option value="price-low">Price: Low to High</option>
                      <option value="price-high">Price: High to Low</option>
                      <option value="name">Name: A to Z</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>

            {!loading && !error && categories.length > 0 && (
              <div className="mb-12 border-y border-[#DED2C3] py-8">
                <div className="mb-7 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#9B7048]">
                      Browse the collection
                    </p>

                    <h3 className="mt-2 text-xl font-semibold tracking-tight text-[#30251D]">
                      Shop by Category
                    </h3>
                  </div>

                  <p className="text-xs text-[#8C7C6C]">
                    {categories.length} categories
                  </p>
                </div>

                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => setSelectedCategory("all")}
                    className={`flex items-center gap-2 border px-4 py-3 text-xs font-semibold transition duration-200 ${
                      selectedCategory === "all"
                        ? "border-[#8B6848] bg-[#8B6848] text-white shadow-sm"
                        : "border-[#DED2C3] bg-[#F1EBE2] text-[#75685B] hover:border-[#A17C50] hover:bg-[#EAE0D3] hover:text-[#8B6848]"
                    }`}
                  >
                    All Products
                    <span
                      className={`text-[10px] ${
                        selectedCategory === "all"
                          ? "text-[#F3E4D1]"
                          : "text-[#9B8977]"
                      }`}
                    >
                      {products.length}
                    </span>
                  </button>

                  {categories.map((category) => {
                    const categoryId = getCategoryId(category);
                    const isActive =
                      selectedCategory === categoryId ||
                      categoryMatchesValue(category, selectedCategory);

                    const categoryCount = products.filter((product) =>
                      productMatchesCategory(product, category)
                    ).length;

                    return (
                      <button
                        key={categoryId || category.slug || category.name}
                        type="button"
                        onClick={() => setSelectedCategory(categoryId)}
                        className={`flex items-center gap-2 border px-4 py-3 text-xs font-semibold transition duration-200 ${
                          isActive
                            ? "border-[#8B6848] bg-[#8B6848] text-white shadow-sm"
                            : "border-[#DED2C3] bg-[#F1EBE2] text-[#75685B] hover:border-[#A17C50] hover:bg-[#EAE0D3] hover:text-[#8B6848]"
                        }`}
                      >
                        {category.name}

                        <span
                          className={`text-[10px] ${
                            isActive
                              ? "text-[#F3E4D1]"
                              : "text-[#9B8977]"
                          }`}
                        >
                          {categoryCount}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {!loading && !error && (
              <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-lg font-semibold text-[#30251D]">
                    {selectedCategory === "all"
                      ? "All Furniture"
                      : activeCategory?.name || "Selected Category"}
                  </h3>

                  <p className="mt-1 text-xs text-[#8C7C6C]">
                    Showing {filteredProducts.length}{" "}
                    {filteredProducts.length === 1 ? "product" : "products"}
                  </p>
                </div>

                {(search ||
                  selectedCategory !== "all" ||
                  sort !== "newest") && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearch("");
                      setSelectedCategory("all");
                      setSort("newest");
                    }}
                    className="inline-flex items-center gap-2 text-xs font-semibold text-[#9B7048] transition hover:text-[#30251D]"
                  >
                    <X size={14} />
                    Clear filters
                  </button>
                )}
              </div>
            )}

            {loading && (
              <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {[1, 2, 3, 4, 5, 6, 7, 8].map((item) => (
                  <div
                    key={item}
                    className="h-80 animate-pulse bg-[#EAE4DA]"
                  />
                ))}
              </div>
            )}

            {!loading && error && (
              <div className="bg-white px-6 py-16 text-center">
                <p className="text-sm text-[#75685B]">{error}</p>

                <button
                  onClick={fetchData}
                  className="mt-5 inline-flex items-center gap-2 bg-[#8B6848] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#6F5036]"
                >
                  <RefreshCw size={15} />
                  Try again
                </button>
              </div>
            )}

            {!loading && !error && filteredProducts.length === 0 && (
              <div className="bg-white px-6 py-20 text-center">
                <ShoppingBag
                  size={36}
                  strokeWidth={1.3}
                  className="mx-auto text-[#9B7048]"
                />

                <h3 className="mt-5 text-xl font-semibold text-[#30251D]">
                  No products found
                </h3>

                <p className="mt-2 text-sm text-[#75685B]">
                  Try another search or category to discover more furniture.
                </p>

                <button
                  onClick={() => {
                    setSearch("");
                    setSelectedCategory("all");
                    setSort("newest");
                  }}
                  className="mt-6 inline-flex items-center gap-2 border-b border-[#9B7048] pb-1 text-sm font-semibold text-[#9B7048] transition hover:text-[#30251D]"
                >
                  Explore all products
                  <ArrowRight size={15} />
                </button>
              </div>
            )}

            {!loading && !error && filteredProducts.length > 0 && (
              <div className="grid grid-cols-1 gap-x-7 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {filteredProducts.map((product) => {
                  const hasDiscount =
                    Number(product.discount_price) > 0 &&
                    Number(product.discount_price) < Number(product.price);

                  const productImage = Array.isArray(product.images)
                    ? product.images[0]
                    : product.images;

                  const productId = String(product.id || product._id || "");
                  const isSaved = Boolean(savedItems[productId]);
                  const isSaving = Boolean(wishlistLoading[productId]);

                  const rating = Number(product.rating || 0);
                  const reviewCount = Number(product.num_reviews || 0);

                  return (
                    <article
                      key={productId}
                      role="button"
                      tabIndex={0}
                      aria-label={`View ${product.name} details`}
                      onClick={() => setSelectedProduct(product)}
                      onKeyDown={(event) => {
                        if (event.target !== event.currentTarget) return;

                        if (
                          event.key === "Enter" ||
                          event.key === " "
                        ) {
                          event.preventDefault();
                          setSelectedProduct(product);
                        }
                      }}
                      className="group cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#A17C50]"
                    >
                      <div className="relative aspect-[4/5] overflow-hidden bg-[#EEE9E1]">
                        {productImage ? (
                          <img
                            src={imageUrl(productImage)}
                            alt={product.name}
                            className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center text-xs text-[#8C7C6C]">
                            Product image coming soon
                          </div>
                        )}

                        {hasDiscount && (
                          <span className="absolute left-4 top-4 bg-[#30251D] px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-white">
                            Sale
                          </span>
                        )}

                        <button
                          type="button"
                          onClick={(event) =>
                            handleWishlistToggle(event, product)
                          }
                          disabled={isSaving}
                          aria-label={
                            isSaved
                              ? `Remove ${product.name} from wishlist`
                              : `Add ${product.name} to wishlist`
                          }
                          title={
                            isSaved
                              ? "Remove from wishlist"
                              : "Add to wishlist"
                          }
                          className={`absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-md transition duration-200 hover:scale-110 disabled:cursor-wait disabled:opacity-60 ${
                            isSaved
                              ? "text-[#A34F45]"
                              : "text-[#57483B] hover:text-[#A34F45]"
                          }`}
                        >
                          {isSaving ? (
                            <RefreshCw size={18} className="animate-spin" />
                          ) : (
                            <Heart
                              size={19}
                              strokeWidth={1.8}
                              fill={isSaved ? "currentColor" : "none"}
                            />
                          )}
                        </button>

                        <div className="absolute bottom-0 left-0 right-0 translate-y-full bg-[#30251D]/95 px-5 py-4 transition duration-300 group-hover:translate-y-0">
                          <span className="flex items-center justify-between text-xs font-semibold text-white">
                            View Details
                            <ArrowRight size={15} />
                          </span>
                        </div>
                      </div>

                      <div className="pt-5">
                        {product.brand && (
                          <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#9B7048]">
                            {product.brand}
                          </p>
                        )}

                        <h3 className="text-base font-semibold text-[#30251D] transition group-hover:text-[#9B7048]">
                          {product.name}
                        </h3>

                        {/* PRODUCT PRICE */}
                        <div className="mt-3 flex items-center gap-2">
                          {hasDiscount ? (
                            <>
                              <span className="text-sm font-bold text-[#8B6848]">
                                {formatPrice(product.discount_price)}
                              </span>

                              <span className="text-xs text-[#999087] line-through">
                                {formatPrice(product.price)}
                              </span>
                            </>
                          ) : (
                            <span className="text-sm font-bold text-[#30251D]">
                              {formatPrice(product.price)}
                            </span>
                          )}
                        </div>

                        {/* PRODUCT RATING - BOTTOM OF CARD */}
                        <div className="mt-3 flex min-h-[20px] items-center gap-2">
                          {reviewCount > 0 ? (
                            <>
                              <div
                                className="flex items-center gap-0.5"
                                aria-label={`${rating.toFixed(1)} out of 5 stars`}
                              >
                                {[1, 2, 3, 4, 5].map((number) => (
                                  <Star
                                    key={number}
                                    size={14}
                                    className={
                                      number <= Math.round(rating)
                                        ? "fill-[#B58A52] text-[#B58A52]"
                                        : "text-[#DED5CA]"
                                    }
                                  />
                                ))}
                              </div>

                              <span className="text-xs font-semibold text-[#57483B]">
                                {rating.toFixed(1)}
                              </span>

                              <span className="text-xs text-[#8C7C6C]">
                                ({reviewCount}{" "}
                                {reviewCount === 1 ? "review" : "reviews"})
                              </span>
                            </>
                          ) : (
                            <span className="text-xs text-[#9B8977]">
                              No reviews yet
                            </span>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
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

export default Products;