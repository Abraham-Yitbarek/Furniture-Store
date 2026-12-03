
import { useEffect, useMemo, useState } from "react";
import {
  Search,
  Plus,
  Package,
  Pencil,
  Trash2,
  RefreshCw,
  X,
  CheckCircle2,
  AlertCircle,
  Tag,
  Boxes,
  Star,
} from "lucide-react";
import api from "../services/api";

const initialForm = {
  name: "",
  slug: "",
  description: "",
  category_id: "",
  brand: "",
  material: "",
  color: "",
  price: "",
  discount_percent: "",
  count_in_stock: "",
  images: "",
  is_featured: false,
};

const Products = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [editingProduct, setEditingProduct] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  // ============================================================
  // FETCH PRODUCTS
  // ============================================================

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError("");

      const { data } = await api.get("/catalog/products");

      setProducts(
        Array.isArray(data.products) ? data.products : []
      );
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to load products."
      );
    } finally {
      setLoading(false);
    }
  };

  // ============================================================
  // FETCH CATEGORIES
  // ============================================================

  const fetchCategories = async () => {
    try {
      const { data } = await api.get("/catalog/categories");

      setCategories(
        Array.isArray(data.categories) ? data.categories : []
      );
    } catch (err) {
      setFormError(
        err.response?.data?.message || "Failed to load categories."
      );
    }
  };

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, []);

  // ============================================================
  // CATEGORY NAME HELPER
  // ============================================================

  const getCategoryName = (product) => {
    if (product.category_name) return product.category_name;

    if (typeof product.category === "string") {
      return product.category;
    }

    if (product.category?.name) {
      return product.category.name;
    }

    const categoryId =
      product.category_id ??
      product.categoryId ??
      product.category?.id;

    if (categoryId === undefined || categoryId === null) {
      return "Uncategorized";
    }

    const matchedCategory = categories.find(
      (category) => String(category.id) === String(categoryId)
    );

    return matchedCategory?.name || "Uncategorized";
  };

  // ============================================================
  // FORM HANDLING
  // ============================================================

  const handleChange = (event) => {
    const { name, value, checked, type } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const resetForm = () => {
    setForm(initialForm);
    setFormError("");
    setEditingProduct(null);
  };

  const openAddModal = () => {
    resetForm();
    setShowAddModal(true);
  };

  // ============================================================
  // EDIT PRODUCT
  // ============================================================

  const handleEdit = (product) => {
    const price = Number(product.price || 0);

    const discountPrice = Number(
      product.discount_price ?? product.discountPrice ?? 0
    );

    const discountPercent =
      discountPrice > 0 && discountPrice < price
        ? Math.round(((price - discountPrice) / price) * 100)
        : "";

    const productImages = Array.isArray(product.images)
      ? product.images
          .map((image) =>
            typeof image === "string"
              ? image
              : image?.image_url || ""
          )
          .filter(Boolean)
          .join("\n")
      : "";

    setEditingProduct(product);
    setFormError("");

    setForm({
      name: product.name || "",
      slug: product.slug || "",
      description: product.description || "",
      category_id: String(
        product.category_id ??
          product.categoryId ??
          product.category?.id ??
          ""
      ),
      brand: product.brand || "",
      material: product.material || "",
      color: product.color || "",
      price: String(product.price ?? ""),
      discount_percent: String(discountPercent),
      count_in_stock: String(
        product.count_in_stock ?? product.countInStock ?? 0
      ),
      images: productImages,
      is_featured: Boolean(
        product.is_featured ?? product.isFeatured ?? false
      ),
    });

    setShowAddModal(true);
  };

  // ============================================================
  // CREATE / UPDATE PRODUCT
  // ============================================================

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (saving) return;

    try {
      setSaving(true);
      setFormError("");

      const name = form.name.trim();
      const price = Number(form.price);

      const discountPercent =
        form.discount_percent.trim() === ""
          ? 0
          : Number(form.discount_percent);

      const stock = Number(form.count_in_stock);

      if (!name) {
        setFormError("Product name is required.");
        return;
      }

      if (!form.category_id) {
        setFormError("Please select a product category.");
        return;
      }

      if (
        form.price.trim() === "" ||
        !Number.isFinite(price) ||
        price < 0
      ) {
        setFormError("Please enter a valid product price.");
        return;
      }

      if (
        !Number.isFinite(discountPercent) ||
        discountPercent < 0 ||
        discountPercent > 100
      ) {
        setFormError("Discount must be between 0 and 100%.");
        return;
      }

      if (
        form.count_in_stock.trim() === "" ||
        !Number.isInteger(stock) ||
        stock < 0
      ) {
        setFormError(
          "Stock quantity must be a whole number of 0 or more."
        );
        return;
      }

      const slug =
        form.slug.trim() ||
        name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "");

      const payload = {
        name,
        slug,
        description: form.description.trim(),
        category_id: Number(form.category_id),
        brand: form.brand.trim(),
        material: form.material.trim(),
        color: form.color.trim(),
        price,
        discount_price:
          discountPercent > 0
            ? Number(
                (price * (1 - discountPercent / 100)).toFixed(2)
              )
            : null,
        count_in_stock: stock,
        images: form.images
          .split("\n")
          .map((image) => image.trim())
          .filter(Boolean),
        is_featured: form.is_featured,
      };

      if (editingProduct) {
        await api.put(
          `/catalog/products/${editingProduct.id}`,
          payload
        );
      } else {
        await api.post("/catalog/products", payload);
      }

      resetForm();
      setShowAddModal(false);

      await fetchProducts();
    } catch (err) {
      setFormError(
        err.response?.data?.message ||
          (editingProduct
            ? "Failed to update product."
            : "Failed to create product.")
      );
    } finally {
      setSaving(false);
    }
  };

  // ============================================================
  // DELETE PRODUCT
  // ============================================================

  const handleDelete = async (product) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${product.name}"? This will remove it from the active catalog.`
    );

    if (!confirmed) return;

    try {
      setDeletingId(product.id);
      setError("");

      await api.delete(`/catalog/products/${product.id}`);

      setProducts((previous) =>
        previous.filter(
          (item) => String(item.id) !== String(product.id)
        )
      );
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to delete product."
      );
    } finally {
      setDeletingId(null);
    }
  };

  // ============================================================
  // FILTER PRODUCTS
  // ============================================================

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const searchTerm = search.toLowerCase();

      const matchesSearch =
        product.name?.toLowerCase().includes(searchTerm) ||
        product.slug?.toLowerCase().includes(searchTerm);

      const stock = Number(
        product.count_in_stock ?? product.countInStock ?? 0
      );

      const matchesFilter =
        filter === "all" ||
        (filter === "in-stock" && stock > 0) ||
        (filter === "out-of-stock" && stock <= 0);

      return matchesSearch && matchesFilter;
    });
  }, [products, search, filter]);

  // ============================================================
  // DISPLAY HELPERS
  // ============================================================

  const formatPrice = (price) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(Number(price || 0));

  const getImage = (product) => {
    const images = product.images;

    if (Array.isArray(images) && images.length > 0) {
      return typeof images[0] === "string"
        ? images[0]
        : images[0]?.image_url || "";
    }

    return product.image || "";
  };

  const inputClass =
    "w-full rounded-xl border border-[#D8C9B6] bg-white px-4 py-3 text-sm text-[#031008] outline-none transition placeholder:text-gray-400 focus:border-[#A17C50] focus:ring-2 focus:ring-[#A17C50]/10";

  const discountPercent =
    form.discount_percent.trim() === ""
      ? 0
      : Number(form.discount_percent);

  const originalPrice =
    form.price.trim() === "" ? NaN : Number(form.price);

  const validPreview =
    Number.isFinite(originalPrice) &&
    originalPrice >= 0 &&
    Number.isFinite(discountPercent) &&
    discountPercent > 0 &&
    discountPercent <= 100;

  const previewPrice = validPreview
    ? Number(
        (originalPrice * (1 - discountPercent / 100)).toFixed(2)
      )
    : null;

  const inStockCount = products.filter((product) =>
    Number(
      product.count_in_stock ?? product.countInStock ?? 0
    ) > 0
  ).length;

  const outOfStockCount = products.length - inStockCount;

  // ============================================================
  // RENDER
  // ============================================================

  return (
    <div className="min-h-screen space-y-7 bg-[#F8F5EF] p-4 sm:p-6 lg:p-8">
      {/* PAGE HEADER */}

      <div className="flex flex-col gap-5 rounded-2xl border border-[#E9E2D8] bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-7">
        <div>
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[#A17C50]" />
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8B5E3C]">
              Catalog Management
            </p>
          </div>

          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#031008]">
            Products
          </h1>

          <p className="mt-2 text-sm text-[#031008]/50">
            Manage your furniture products, pricing, and catalog availability.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#8B5E3C] px-5 py-3 text-sm font-medium text-white shadow-sm transition hover:bg-[#70482D] focus:outline-none focus:ring-2 focus:ring-[#A17C50]/30"
        >
          <Plus size={18} />
          Add Product
        </button>
      </div>

      {/* FEEDBACK */}

      {error && (
        <div className="flex items-start justify-between gap-4 rounded-xl border border-[#B94B43]/20 bg-[#B94B43]/10 px-4 py-3 text-sm text-[#B94B43]">
          <div className="flex items-center gap-2">
            <AlertCircle size={17} />
            <p>{error}</p>
          </div>

          <button
            type="button"
            onClick={fetchProducts}
            className="shrink-0 font-medium underline underline-offset-2"
          >
            Try again
          </button>
        </div>
      )}

      {/* PRODUCT STATISTICS */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          {
            label: "Total Products",
            value: products.length,
            description: "Products in your catalog",
            icon: <Package size={21} />,
            iconClass: "bg-[#F8F5EF] text-[#8B5E3C]",
          },
          {
            label: "In Stock",
            value: inStockCount,
            description: "Products currently available",
            icon: <Boxes size={21} />,
            iconClass: "bg-[#647A60]/10 text-[#647A60]",
          },
          {
            label: "Out of Stock",
            value: outOfStockCount,
            description: "Products requiring replenishment",
            icon: <AlertCircle size={21} />,
            iconClass: "bg-[#B94B43]/10 text-[#B94B43]",
          },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-[#E9E2D8] bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-[#A17C50]/40 hover:shadow-md"
          >
            <div className="flex items-center justify-between gap-4">
              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${stat.iconClass}`}
              >
                {stat.icon}
              </div>

              <span className="rounded-full bg-[#F8F5EF] px-3 py-1 text-[10px] font-medium text-[#8B5E3C]">
                {stat.label}
              </span>
            </div>

            <p className="mt-5 text-xs font-medium uppercase tracking-[0.12em] text-[#031008]/45">
              {stat.label}
            </p>

            <h3 className="mt-1 text-3xl font-semibold tracking-tight text-[#031008]">
              {loading ? "—" : stat.value.toLocaleString()}
            </h3>

            <p className="mt-2 text-xs text-[#031008]/45">
              {stat.description}
            </p>
          </div>
        ))}
      </div>

      {/* PRODUCTS TABLE */}

      <div className="overflow-hidden rounded-2xl border border-[#E9E2D8] bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b border-[#E9E2D8] p-5 sm:p-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#A17C50]">
              Catalog Overview
            </p>

            <div className="mt-1 flex items-center gap-2">
              <h2 className="text-xl font-semibold text-[#031008]">
                Product Catalog
              </h2>

              <span className="rounded-full bg-[#F8F5EF] px-3 py-1 text-xs font-medium text-[#8B5E3C]">
                {filteredProducts.length}
              </span>
            </div>

            <p className="mt-1 text-xs text-[#031008]/45">
              View and manage all furniture products.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative w-full sm:w-72">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A17C50]"
              />

              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search products..."
                aria-label="Search products"
                className="w-full rounded-xl border border-[#E9E2D8] bg-[#F8F5EF]/60 py-3 pl-10 pr-4 text-sm text-[#031008] outline-none transition placeholder:text-[#031008]/35 hover:border-[#D8C9B6] focus:border-[#8B5E3C] focus:ring-4 focus:ring-[#8B5E3C]/10"
              />
            </div>

            <select
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
              aria-label="Filter products"
              className="rounded-xl border border-[#D8C9B6] bg-white px-4 py-3 text-sm text-[#031008] outline-none transition focus:border-[#8B5E3C] focus:ring-4 focus:ring-[#8B5E3C]/10"
            >
              <option value="all">All Products</option>
              <option value="in-stock">In Stock</option>
              <option value="out-of-stock">Out of Stock</option>
            </select>

            <button
              type="button"
              onClick={fetchProducts}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#D8C9B6] bg-white px-4 py-3 text-sm font-medium text-[#031008] transition hover:border-[#A17C50] hover:bg-[#F8F5EF] hover:text-[#8B5E3C] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={loading ? "animate-spin" : ""}
              />
              Refresh
            </button>
          </div>
        </div>

        {loading ? (
          <div className="flex min-h-64 flex-col items-center justify-center">
            <div className="h-10 w-10 animate-spin rounded-full border-[3px] border-[#D8C9B6] border-t-[#8B5E3C]" />

            <p className="mt-4 text-sm text-[#031008]/50">
              Loading products...
            </p>
          </div>
        ) : products.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F8F5EF] text-[#A17C50]">
              <Package size={27} />
            </div>

            <h3 className="mt-4 font-medium text-[#031008]">
              No products yet
            </h3>

            <p className="mt-1 text-sm text-[#031008]/45">
              Add your first product to start building your catalog.
            </p>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F8F5EF] text-[#A17C50]">
              <Search size={27} />
            </div>

            <h3 className="mt-4 font-medium text-[#031008]">
              No products found
            </h3>

            <p className="mt-1 text-sm text-[#031008]/45">
              Try changing your search or filter.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1050px] text-left">
              <thead className="bg-[#F8F5EF]">
                <tr>
                  {[
                    "Product",
                    "Category",
                    "Price",
                    "Stock",
                    "Status",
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
                {filteredProducts.map((product) => {
                  const stock = Number(
                    product.count_in_stock ??
                      product.countInStock ??
                      0
                  );

                  const image = getImage(product);
                  const price = Number(product.price || 0);

                  const discountPrice = Number(
                    product.discount_price ??
                      product.discountPrice ??
                      0
                  );

                  const hasDiscount =
                    discountPrice > 0 && discountPrice < price;

                  return (
                    <tr
                      key={product.id}
                      className="transition hover:bg-[#F8F5EF]/60"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          {image ? (
                            <img
                              src={image}
                              alt={product.name}
                              className="h-12 w-12 rounded-xl border border-[#E9E2D8] bg-[#F8F5EF] object-cover"
                            />
                          ) : (
                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#F8F5EF] text-[#A17C50]">
                              <Package size={20} />
                            </div>
                          )}

                          <div className="min-w-0">
                            <p className="max-w-[200px] truncate text-sm font-medium text-[#031008]">
                              {product.name}
                            </p>

                            <p className="mt-1 max-w-[200px] truncate text-xs text-[#031008]/45">
                              {product.slug}
                            </p>

                            {product.is_featured && (
                              <span className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-[#A17C50]">
                                <Star size={11} />
                                Featured
                              </span>
                            )}
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#F8F5EF] px-2.5 py-1.5 text-xs font-medium text-[#8B5E3C]">
                          <Tag size={12} />
                          {getCategoryName(product)}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        {hasDiscount ? (
                          <div>
                            <p className="text-sm font-medium text-[#031008]">
                              {formatPrice(discountPrice)}
                            </p>

                            <p className="text-xs text-[#031008]/40 line-through">
                              {formatPrice(price)}
                            </p>

                            <span className="mt-1 inline-flex rounded-full bg-[#647A60]/10 px-2 py-0.5 text-[11px] font-medium text-[#647A60]">
                              {Math.round(
                                ((price - discountPrice) / price) * 100
                              )}
                              % OFF
                            </span>
                          </div>
                        ) : (
                          <p className="text-sm font-medium text-[#031008]">
                            {formatPrice(price)}
                          </p>
                        )}
                      </td>

                      <td className="px-5 py-4 text-sm tabular-nums text-[#031008]/70">
                        {stock}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${
                            stock > 0
                              ? "border-[#647A60]/20 bg-[#647A60]/10 text-[#647A60]"
                              : "border-[#B94B43]/20 bg-[#B94B43]/10 text-[#B94B43]"
                          }`}
                        >
                          {stock > 0 ? (
                            <CheckCircle2 size={13} />
                          ) : (
                            <AlertCircle size={13} />
                          )}
                          {stock > 0 ? "In Stock" : "Out of Stock"}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleEdit(product)}
                            className="rounded-xl border border-transparent p-2.5 text-[#8B5E3C] transition hover:border-[#D8C9B6] hover:bg-[#F3E9DF]"
                            title="Edit product"
                            aria-label={`Edit ${product.name}`}
                          >
                            <Pencil size={17} />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDelete(product)}
                            disabled={deletingId === product.id}
                            className="rounded-xl border border-transparent p-2.5 text-[#B94B43] transition hover:border-red-200 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                            title="Delete product"
                            aria-label={`Delete ${product.name}`}
                          >
                            {deletingId === product.id ? (
                              <RefreshCw
                                size={17}
                                className="animate-spin"
                              />
                            ) : (
                              <Trash2 size={17} />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* TABLE FOOTER */}

        {!loading && products.length > 0 && (
          <div className="flex flex-col gap-2 border-t border-[#E9E2D8] bg-white px-6 py-4 text-xs text-[#031008]/45 sm:flex-row sm:items-center sm:justify-between">
            <span>
              Showing {filteredProducts.length} of {products.length} products
            </span>

            <span className="inline-flex items-center gap-1">
              <Package size={13} />
              Product Catalog
            </span>
          </div>
        )}
      </div>

      {/* ADD / EDIT PRODUCT MODAL */}

      {showAddModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#031008]/60 p-4 backdrop-blur-sm"
          onClick={(event) => {
            if (event.target === event.currentTarget && !saving) {
              setShowAddModal(false);
              resetForm();
            }
          }}
        >
          <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-[#E9E2D8] bg-white shadow-2xl">
            {/* MODAL HEADER */}

            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#E9E2D8] bg-white px-6 py-5">
              <div>
                <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-[#A17C50]">
                  Product Catalog
                </p>

                <h2 className="mt-1 text-xl font-semibold text-[#031008]">
                  {editingProduct ? "Edit Product" : "Add New Product"}
                </h2>

                <p className="mt-1 text-sm text-[#031008]/50">
                  {editingProduct
                    ? "Update the details of this furniture product."
                    : "Enter the details of your furniture product."}
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  if (saving) return;
                  setShowAddModal(false);
                  resetForm();
                }}
                disabled={saving}
                aria-label="Close modal"
                className="rounded-xl p-2.5 text-[#031008]/45 transition hover:bg-[#F8F5EF] hover:text-[#8B5E3C] disabled:opacity-50"
              >
                <X size={20} />
              </button>
            </div>

            {/* MODAL FORM */}

            <form onSubmit={handleSubmit} className="space-y-6 p-6">
              {formError && (
                <div className="flex items-start gap-2 rounded-xl border border-[#B94B43]/20 bg-red-50 p-3 text-sm text-[#B94B43]">
                  <AlertCircle size={17} className="mt-0.5 shrink-0" />
                  <p>{formError}</p>
                </div>
              )}

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-xs font-medium text-[#031008]/65">
                    Product Name *
                  </label>
                  <input
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="e.g. Modern Sofa"
                    className={inputClass}
                    required
                  />
                </div>

                <div>
                  <label className="mb-2 block text-xs font-medium text-[#031008]/65">
                    Product Slug
                  </label>
                  <input
                    name="slug"
                    value={form.slug}
                    onChange={handleChange}
                    placeholder="Leave blank to generate automatically"
                    className={inputClass}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-2 block text-xs font-medium text-[#031008]/65">
                    Description
                  </label>
                  <textarea
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    rows="3"
                    placeholder="Describe your product (optional)"
                    className={`${inputClass} resize-y`}
                  />
                </div>

                <div>
                  <label className="mb-2 block text-xs font-medium text-[#031008]/65">
                    Category *
                  </label>
                  <select
                    name="category_id"
                    value={form.category_id}
                    onChange={handleChange}
                    className={inputClass}
                    required
                  >
                    <option value="">Select category</option>
                    {categories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-xs font-medium text-[#031008]/65">
                    Brand
                  </label>
                  <input
                    name="brand"
                    value={form.brand}
                    onChange={handleChange}
                    placeholder="Brand"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-2 block text-xs font-medium text-[#031008]/65">
                    Material
                  </label>
                  <input
                    name="material"
                    value={form.material}
                    onChange={handleChange}
                    placeholder="e.g. Oak wood"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-2 block text-xs font-medium text-[#031008]/65">
                    Color
                  </label>
                  <input
                    name="color"
                    value={form.color}
                    onChange={handleChange}
                    placeholder="e.g. Natural brown"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-2 block text-xs font-medium text-[#031008]/65">
                    Price *
                  </label>
                  <input
                    type="number"
                    name="price"
                    value={form.price}
                    onChange={handleChange}
                    min="0"
                    step="0.01"
                    placeholder="0.00"
                    className={inputClass}
                    required
                  />
                </div>

                <div>
                  <label className="mb-2 block text-xs font-medium text-[#031008]/65">
                    Discount Percentage (%)
                  </label>
                  <input
                    type="number"
                    name="discount_percent"
                    value={form.discount_percent}
                    onChange={handleChange}
                    min="0"
                    max="100"
                    step="1"
                    placeholder="e.g. 15"
                    className={inputClass}
                  />
                </div>

                {validPreview && (
                  <div className="rounded-xl border border-[#E9E2D8] bg-[#F8F5EF] p-4 sm:col-span-2">
                    <p className="text-xs font-medium uppercase tracking-wide text-[#031008]/50">
                      Discounted Price Preview
                    </p>

                    <div className="mt-2 flex flex-wrap items-center gap-3">
                      <span className="text-xl font-semibold text-[#031008]">
                        {formatPrice(previewPrice)}
                      </span>

                      <span className="text-sm text-[#031008]/40 line-through">
                        {formatPrice(originalPrice)}
                      </span>

                      <span className="rounded-full bg-[#647A60]/10 px-3 py-1 text-xs font-medium text-[#647A60]">
                        {discountPercent}% OFF
                      </span>
                    </div>
                  </div>
                )}

                <div>
                  <label className="mb-2 block text-xs font-medium text-[#031008]/65">
                    Stock Quantity *
                  </label>
                  <input
                    type="number"
                    name="count_in_stock"
                    value={form.count_in_stock}
                    onChange={handleChange}
                    min="0"
                    step="1"
                    placeholder="0"
                    className={inputClass}
                    required
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-2 block text-xs font-medium text-[#031008]/65">
                    Product Image URLs
                  </label>
                  <textarea
                    name="images"
                    value={form.images}
                    onChange={handleChange}
                    rows="3"
                    placeholder="Enter one image URL per line"
                    className={`${inputClass} resize-y`}
                  />
                  <p className="mt-1.5 text-xs text-[#031008]/45">
                    Add one image URL per line.
                  </p>
                </div>
              </div>

              {/* FEATURED */}

              <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-[#E9E2D8] bg-[#F8F5EF] p-4 text-sm text-[#031008]">
                <input
                  type="checkbox"
                  name="is_featured"
                  checked={form.is_featured}
                  onChange={handleChange}
                  className="h-4 w-4 accent-[#8B5E3C]"
                />

                <div className="flex items-center gap-2">
                  <Star size={16} className="text-[#A17C50]" />
                  <span className="font-medium">
                    Feature this product
                  </span>
                </div>
              </label>

              {/* FORM ACTIONS */}

              <div className="flex flex-col-reverse justify-end gap-3 border-t border-[#E9E2D8] pt-5 sm:flex-row">
                <button
                  type="button"
                  onClick={() => {
                    if (saving) return;
                    setShowAddModal(false);
                    resetForm();
                  }}
                  disabled={saving}
                  className="rounded-xl border border-[#D8C9B6] bg-white px-5 py-3 text-sm font-medium text-[#031008]/65 transition hover:bg-[#F8F5EF] disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#8B5E3C] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#70482D] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? (
                    <>
                      <RefreshCw size={16} className="animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 size={16} />
                      {editingProduct ? "Update Product" : "Save Product"}
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Products;