
import { useEffect, useMemo, useState } from "react";
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  RefreshCw,
  FolderTree,
  X,
  Package,
  Image as ImageIcon,
  AlertCircle,
  CheckCircle2,
  Layers3,
} from "lucide-react";
import api from "../services/api.js";

const emptyForm = {
  name: "",
  slug: "",
  description: "",
  image: "",
};

const Categories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [formError, setFormError] = useState("");

  // ============================================================
  // FETCH CATEGORIES
  // ============================================================

  const fetchCategories = async () => {
    try {
      setLoading(true);
      setError("");

      const { data } = await api.get("/catalog/categories");

      setCategories(
        Array.isArray(data.categories) ? data.categories : []
      );
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to load categories."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  // ============================================================
  // SEARCH / FILTER
  // ============================================================

  const filteredCategories = useMemo(() => {
    const query = search.toLowerCase().trim();

    if (!query) return categories;

    return categories.filter((category) =>
      [category.name, category.slug, category.description]
        .filter(Boolean)
        .some((value) =>
          String(value).toLowerCase().includes(query)
        )
    );
  }, [categories, search]);

  // ============================================================
  // FORM HANDLING
  // ============================================================

  const handleChange = (event) => {
    const { name, value } = event.target;

    if (name === "name" && !editingCategory) {
      const generatedSlug = value
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");

      setForm((previous) => ({
        ...previous,
        name: value,
        slug: generatedSlug,
      }));

      return;
    }

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const resetForm = () => {
    setForm(emptyForm);
    setFormError("");
    setEditingCategory(null);
  };

  // ============================================================
  // CREATE CATEGORY
  // ============================================================

  const openAddModal = () => {
    resetForm();
    setFormError("");
    setShowModal(true);
  };

  // ============================================================
  // EDIT CATEGORY
  // ============================================================

  const handleEdit = (category) => {
    setEditingCategory(category);
    setFormError("");

    setForm({
      name: category.name || "",
      slug: category.slug || "",
      description: category.description || "",
      image: category.image || "",
    });

    setShowModal(true);
  };

  // ============================================================
  // CREATE / UPDATE CATEGORY
  // ============================================================

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (saving) return;

    try {
      setSaving(true);
      setFormError("");
      setError("");
      setSuccess("");

      const name = form.name.trim();
      const slug = form.slug.trim();

      if (!name) {
        setFormError("Category name is required.");
        return;
      }

      if (!slug) {
        setFormError("Category slug is required.");
        return;
      }

      const payload = {
        name,
        slug,
        description: form.description.trim(),
        image: form.image.trim(),
      };

      if (editingCategory) {
        await api.put(
          `/catalog/categories/${editingCategory.id}`,
          payload
        );

        setSuccess("Category updated successfully.");
      } else {
        await api.post("/catalog/categories", payload);

        setSuccess("Category created successfully.");
      }

      resetForm();
      setShowModal(false);

      await fetchCategories();
    } catch (err) {
      setFormError(
        err.response?.data?.message ||
          (editingCategory
            ? "Failed to update category."
            : "Failed to create category.")
      );
    } finally {
      setSaving(false);
    }
  };

  // ============================================================
  // DELETE CATEGORY
  // ============================================================

  const handleDelete = async (category) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${category.name}"?`
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      await api.delete(`/catalog/categories/${category.id}`);

      setSuccess("Category deleted successfully.");

      await fetchCategories();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to delete category."
      );
    }
  };

  // ============================================================
  // STATISTICS
  // ============================================================

  const totalProducts = categories.reduce(
    (total, category) =>
      total + Number(category.product_count || 0),
    0
  );

  const categoriesWithProducts = categories.filter(
    (category) => Number(category.product_count || 0) > 0
  ).length;

  // ============================================================
  // HELPERS
  // ============================================================

  const formatDate = (date) => {
    if (!date) return "—";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "—";

    return parsedDate.toLocaleDateString("en-ET", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const closeModal = () => {
    if (saving) return;

    setShowModal(false);
    resetForm();
  };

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

            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#8B5E3C]">
              Category Management
            </p>
          </div>

          <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#031008]">
            Categories
          </h1>

          <p className="mt-2 text-sm text-[#031008]/50">
            Organize and manage your furniture categories.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#8B5E3C] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#70482D] hover:shadow-md"
        >
          <Plus size={18} />
          Add Category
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
            className="ml-auto text-[#B94B43]/70 hover:text-[#B94B43]"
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
          <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
          <p>{success}</p>

          <button
            type="button"
            onClick={() => setSuccess("")}
            className="ml-auto text-[#647A60]/70 hover:text-[#647A60]"
            aria-label="Dismiss success message"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* CATEGORY STATISTICS */}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <div className="rounded-2xl border border-[#E9E2D8] bg-white p-5 shadow-sm transition hover:border-[#A17C50]/40 hover:shadow-md">
          <div className="flex items-center justify-between">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F3E9DF] text-[#8B5E3C]">
              <FolderTree size={21} />
            </div>

            <span className="rounded-full bg-[#F8F5EF] px-3 py-1 text-[10px] font-semibold text-[#8B5E3C]">
              Catalog
            </span>
          </div>

          <p className="mt-5 text-xs font-semibold uppercase tracking-[0.12em] text-[#031008]/45">
            Total Categories
          </p>

          <p className="mt-1 text-3xl font-bold tracking-tight text-[#031008]">
            {categories.length}
          </p>

          <p className="mt-2 text-xs text-[#031008]/45">
            Categories in your store
          </p>
        </div>

        <div className="rounded-2xl border border-[#E9E2D8] bg-white p-5 shadow-sm transition hover:border-[#A17C50]/40 hover:shadow-md">
          <div className="flex items-center justify-between">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EAF0E8] text-[#647A60]">
              <Package size={21} />
            </div>

            <span className="rounded-full bg-[#EAF0E8] px-3 py-1 text-[10px] font-semibold text-[#647A60]">
              Products
            </span>
          </div>

          <p className="mt-5 text-xs font-semibold uppercase tracking-[0.12em] text-[#031008]/45">
            Products in Categories
          </p>

          <p className="mt-1 text-3xl font-bold tracking-tight text-[#031008]">
            {totalProducts.toLocaleString()}
          </p>

          <p className="mt-2 text-xs text-[#031008]/45">
            Total products across all categories
          </p>
        </div>

        <div className="rounded-2xl border border-[#E9E2D8] bg-white p-5 shadow-sm transition hover:border-[#A17C50]/40 hover:shadow-md sm:col-span-2 xl:col-span-1">
          <div className="flex items-center justify-between">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EAF0F5] text-[#647F9B]">
              <Layers3 size={21} />
            </div>

            <span className="rounded-full bg-[#EAF0F5] px-3 py-1 text-[10px] font-semibold text-[#647F9B]">
              Organization
            </span>
          </div>

          <p className="mt-5 text-xs font-semibold uppercase tracking-[0.12em] text-[#031008]/45">
            Active Categories
          </p>

          <p className="mt-1 text-3xl font-bold tracking-tight text-[#031008]">
            {categoriesWithProducts}
          </p>

          <p className="mt-2 text-xs text-[#031008]/45">
            Categories currently containing products
          </p>
        </div>
      </section>

      {/* CATEGORIES TABLE */}

      <section className="overflow-hidden rounded-2xl border border-[#E9E2D8] bg-white shadow-sm">

        {/* TABLE HEADER */}

        <div className="flex flex-col gap-4 border-b border-[#E9E2D8] p-5 md:flex-row md:items-center md:justify-between sm:p-6">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#A17C50]">
              Your catalog
            </p>

            <h2 className="mt-1 text-xl font-bold text-[#031008]">
              All Categories
            </h2>

            <p className="mt-1 text-xs text-[#031008]/45">
              {filteredCategories.length}{" "}
              {filteredCategories.length === 1
                ? "category"
                : "categories"}{" "}
              found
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
                placeholder="Search categories..."
                className="w-full rounded-xl border border-[#E9E2D8] bg-[#F8F5EF]/60 py-3 pl-10 pr-4 text-sm text-[#031008] outline-none transition placeholder:text-[#031008]/35 hover:border-[#D8C9B6] focus:border-[#8B5E3C] focus:ring-4 focus:ring-[#8B5E3C]/10"
              />
            </div>

            <button
              type="button"
              onClick={fetchCategories}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#D8C9B6] px-4 py-3 text-sm font-semibold text-[#031008] transition hover:border-[#8B5E3C] hover:bg-[#F8F5EF] disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={loading ? "animate-spin" : ""}
              />
              Refresh
            </button>
          </div>
        </div>

        {/* TABLE CONTENT */}

        {loading ? (
          <div className="flex min-h-64 flex-col items-center justify-center">
            <div className="h-10 w-10 animate-spin rounded-full border-[3px] border-[#D8C9B6] border-t-[#8B5E3C]" />

            <p className="mt-4 text-sm text-[#031008]/50">
              Loading categories...
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">
              <thead className="bg-[#F8F5EF]">
                <tr>
                  {[
                    "Category",
                    "Slug",
                    "Products",
                    "Created",
                    "Actions",
                  ].map((heading) => (
                    <th
                      key={heading}
                      className={`px-6 py-4 text-[10px] font-bold uppercase tracking-[0.13em] text-[#031008]/50 ${
                        heading === "Actions" ? "text-right" : ""
                      }`}
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="divide-y divide-[#E9E2D8]/70">
                {filteredCategories.map((category) => (
                  <tr
                    key={category.id}
                    className="transition hover:bg-[#F8F5EF]/60"
                  >
                    {/* CATEGORY */}

                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        {category.image ? (
                          <img
                            src={category.image}
                            alt={category.name}
                            className="h-12 w-12 shrink-0 rounded-xl border border-[#E9E2D8] object-cover"
                            onError={(event) => {
                              event.currentTarget.style.display = "none";
                            }}
                          />
                        ) : (
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#F3E9DF] text-[#8B5E3C]">
                            <FolderTree size={21} />
                          </div>
                        )}

                        <div className="min-w-0">
                          <p className="font-semibold text-[#031008]">
                            {category.name}
                          </p>

                          <p className="mt-1 max-w-xs truncate text-xs text-[#031008]/45">
                            {category.description || "No description"}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* SLUG */}

                    <td className="px-6 py-4">
                      <span className="rounded-lg bg-[#F8F5EF] px-3 py-1.5 font-mono text-xs text-[#8B5E3C]">
                        {category.slug}
                      </span>
                    </td>

                    {/* PRODUCTS */}

                    <td className="px-6 py-4">
                      <span className="inline-flex min-w-10 items-center justify-center rounded-lg bg-[#EAF0E8] px-3 py-1.5 text-xs font-bold text-[#647A60]">
                        {Number(category.product_count || 0)}
                      </span>
                    </td>

                    {/* CREATED */}

                    <td className="px-6 py-4 text-sm text-[#031008]/50">
                      {formatDate(category.created_at)}
                    </td>

                    {/* ACTIONS */}

                    <td className="px-6 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => handleEdit(category)}
                          className="rounded-xl border border-transparent p-2.5 text-[#8B5E3C] transition hover:border-[#D8C9B6] hover:bg-[#F3E9DF]"
                          title="Edit category"
                          aria-label={`Edit ${category.name}`}
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDelete(category)}
                          className="rounded-xl border border-transparent p-2.5 text-[#B94B43] transition hover:border-red-200 hover:bg-red-50"
                          title="Delete category"
                          aria-label={`Delete ${category.name}`}
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {filteredCategories.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-6 py-16 text-center">
                      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F8F5EF] text-[#A17C50]">
                        <FolderTree size={27} />
                      </div>

                      <p className="mt-4 font-semibold text-[#031008]">
                        No categories found
                      </p>

                      <p className="mt-1 text-sm text-[#031008]/45">
                        {search
                          ? "Try changing your search."
                          : "Add your first category to organize your products."}
                      </p>

                      {!search && (
                        <button
                          type="button"
                          onClick={openAddModal}
                          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#8B5E3C] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#70482D]"
                        >
                          <Plus size={16} />
                          Add Category
                        </button>
                      )}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* TABLE FOOTER */}

        {!loading && (
          <div className="flex flex-col gap-2 border-t border-[#E9E2D8] bg-white px-6 py-4 text-xs text-[#031008]/45 sm:flex-row sm:items-center sm:justify-between">
            <span>
              Showing {filteredCategories.length} of {categories.length}{" "}
              categories
            </span>

            <span>
              {totalProducts.toLocaleString()} products across your catalog
            </span>
          </div>
        )}
      </section>

      {/* ADD / EDIT CATEGORY MODAL */}

      {showModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#031008]/60 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeModal();
          }}
        >
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[#E9E2D8] bg-white shadow-2xl">

            {/* MODAL HEADER */}

            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#E9E2D8] bg-white px-6 py-5">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#A17C50]">
                  Catalog Management
                </p>

                <h2 className="mt-1 text-xl font-bold text-[#031008]">
                  {editingCategory ? "Edit Category" : "Add New Category"}
                </h2>

                <p className="mt-1 text-xs text-[#031008]/45">
                  {editingCategory
                    ? "Update the details of this category."
                    : "Enter the details of your furniture category."}
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                className="rounded-xl p-2.5 text-[#031008]/45 transition hover:bg-[#F8F5EF] hover:text-[#8B5E3C] disabled:opacity-50"
                aria-label="Close modal"
              >
                <X size={20} />
              </button>
            </div>

            {/* MODAL FORM */}

            <form onSubmit={handleSubmit} className="space-y-5 p-6">
              {formError && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-[#B94B43]"
                >
                  <AlertCircle size={17} className="mt-0.5 shrink-0" />
                  <p>{formError}</p>
                </div>
              )}

              {/* NAME */}

              <div>
                <label
                  htmlFor="category-name"
                  className="mb-2 block text-sm font-semibold text-[#031008]"
                >
                  Category Name *
                </label>

                <input
                  id="category-name"
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="e.g. Sofas & Couches"
                  required
                  className="w-full rounded-xl border border-[#D8C9B6] bg-white px-4 py-3 text-sm text-[#031008] outline-none transition placeholder:text-[#031008]/30 focus:border-[#8B5E3C] focus:ring-4 focus:ring-[#8B5E3C]/10"
                />
              </div>

              {/* SLUG */}

              <div>
                <label
                  htmlFor="category-slug"
                  className="mb-2 block text-sm font-semibold text-[#031008]"
                >
                  Category Slug *
                </label>

                <input
                  id="category-slug"
                  type="text"
                  name="slug"
                  value={form.slug}
                  onChange={handleChange}
                  placeholder="sofas-and-couches"
                  required
                  className="w-full rounded-xl border border-[#D8C9B6] bg-white px-4 py-3 text-sm text-[#031008] outline-none transition placeholder:text-[#031008]/30 focus:border-[#8B5E3C] focus:ring-4 focus:ring-[#8B5E3C]/10"
                />

                <p className="mt-2 text-xs leading-5 text-[#031008]/45">
                  Automatically generated from the category name when creating.
                  You can edit it manually.
                </p>
              </div>

              {/* DESCRIPTION */}

              <div>
                <label
                  htmlFor="category-description"
                  className="mb-2 block text-sm font-semibold text-[#031008]"
                >
                  Description
                </label>

                <textarea
                  id="category-description"
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  rows={4}
                  placeholder="Describe this category..."
                  className="w-full resize-none rounded-xl border border-[#D8C9B6] bg-white px-4 py-3 text-sm text-[#031008] outline-none transition placeholder:text-[#031008]/30 focus:border-[#8B5E3C] focus:ring-4 focus:ring-[#8B5E3C]/10"
                />
              </div>

              {/* IMAGE */}

              <div>
                <label
                  htmlFor="category-image"
                  className="mb-2 block text-sm font-semibold text-[#031008]"
                >
                  Image URL
                </label>

                <div className="relative">
                  <ImageIcon
                    size={17}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A17C50]"
                  />

                  <input
                    id="category-image"
                    type="url"
                    name="image"
                    value={form.image}
                    onChange={handleChange}
                    placeholder="https://example.com/category-image.jpg"
                    className="w-full rounded-xl border border-[#D8C9B6] bg-white py-3 pl-11 pr-4 text-sm text-[#031008] outline-none transition placeholder:text-[#031008]/30 focus:border-[#8B5E3C] focus:ring-4 focus:ring-[#8B5E3C]/10"
                  />
                </div>

                {form.image && (
                  <div className="mt-3">
                    <p className="mb-2 text-xs font-semibold text-[#031008]/50">
                      Image Preview
                    </p>

                    <div className="flex h-36 w-full items-center justify-center overflow-hidden rounded-xl border border-[#E9E2D8] bg-[#F8F5EF]">
                      <img
                        src={form.image}
                        alt="Category preview"
                        className="h-full w-full object-cover"
                        onError={(event) => {
                          event.currentTarget.style.display = "none";
                        }}
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* FORM ACTIONS */}

              <div className="flex flex-col-reverse gap-3 border-t border-[#E9E2D8] pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="rounded-xl border border-[#D8C9B6] px-5 py-3 text-sm font-semibold text-[#031008]/65 transition hover:bg-[#F8F5EF] disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#8B5E3C] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#70482D] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving && (
                    <RefreshCw size={16} className="animate-spin" />
                  )}

                  {saving
                    ? "Saving..."
                    : editingCategory
                      ? "Update Category"
                      : "Save Category"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Categories;