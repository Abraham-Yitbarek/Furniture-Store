
import { useEffect, useMemo, useState } from "react";
import {
  Search,
  Package,
  AlertTriangle,
  Boxes,
  TrendingUp,
  RefreshCw,
  Plus,
  Minus,
  X,
  Pencil,
  Warehouse,
  CheckCircle2,
  AlertCircle,
  ArrowUpRight,
} from "lucide-react";

import {
  getInventory,
  getLowStockInventory,
  updateInventory,
  addInventoryStock,
  removeInventoryStock,
} from "../services/api";

// ============================================================
// HELPERS
// ============================================================

const formatCurrency = (value) =>
  new Intl.NumberFormat("en-ET", {
    style: "currency",
    currency: "ETB",
    maximumFractionDigits: 2,
  }).format(Number(value || 0));

const getErrorMessage = (error) =>
  error.response?.data?.message ||
  error.response?.data?.error ||
  error.message ||
  "Something went wrong.";

const getStockStatus = (item) => {
  const quantity = Number(item.quantity || 0);
  const reserved = Number(item.reserved_quantity || 0);
  const reorder = Number(item.reorder_level || 0);
  const available = quantity - reserved;

  if (quantity === 0) {
    return {
      label: "Out of Stock",
      className: "bg-red-50 text-[#B94B43] ring-red-200",
    };
  }

  if (available <= 0) {
    return {
      label: "Reserved",
      className: "bg-orange-50 text-orange-700 ring-orange-200",
    };
  }

  if (quantity <= reorder) {
    return {
      label: "Low Stock",
      className: "bg-amber-50 text-amber-700 ring-amber-200",
    };
  }

  return {
    label: "In Stock",
    className: "bg-[#EAF0E8] text-[#647A60] ring-[#647A60]/20",
  };
};

// ============================================================
// STAT CARD
// ============================================================

const StatCard = ({ title, value, description, icon: Icon, accent, label }) => (
  <div className="rounded-2xl border border-[#E9E2D8] bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-[#A17C50]/40 hover:shadow-md">
    <div className="flex items-center justify-between gap-4">
      <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${accent}`}>
        <Icon size={21} />
      </div>

      <span className="rounded-full bg-[#F8F5EF] px-3 py-1 text-[10px] font-semibold text-[#8B5E3C]">
        {label}
      </span>
    </div>

    <p className="mt-5 text-xs font-semibold uppercase tracking-[0.12em] text-[#031008]/45">
      {title}
    </p>

    <h3 className="mt-1 break-words text-3xl font-bold tracking-tight text-[#031008]">
      {value}
    </h3>

    <p className="mt-2 text-xs text-[#031008]/45">{description}</p>
  </div>
);

// ============================================================
// STOCK ACTION MODAL
// ============================================================

const StockModal = ({ item, mode, onClose, onSubmit, saving }) => {
  const [quantity, setQuantity] = useState("");

  const isAdd = mode === "add";

  const handleSubmit = (event) => {
    event.preventDefault();

    const amount = Number(quantity);

    if (!Number.isInteger(amount) || amount <= 0) return;

    onSubmit(amount);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#031008]/60 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !saving) onClose();
      }}
    >
      <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl border border-[#E9E2D8] bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#E9E2D8] p-5">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#A17C50]">
              Inventory Management
            </p>

            <h2 className="mt-1 text-xl font-bold text-[#031008]">
              {isAdd ? "Add Stock" : "Remove Stock"}
            </h2>

            <p className="mt-1 text-sm text-[#031008]/50">
              {item.product_name}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            aria-label="Close modal"
            className="rounded-xl p-2.5 text-[#031008]/45 transition hover:bg-[#F8F5EF] hover:text-[#8B5E3C] disabled:opacity-50"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-6">
          <div className="rounded-xl border border-[#E9E2D8] bg-[#F8F5EF] p-4">
            <p className="text-xs font-medium text-[#031008]/45">
              Current quantity
            </p>

            <p className="mt-1 text-3xl font-bold text-[#031008]">
              {item.quantity}
            </p>

            <div className="mt-3 flex items-center justify-between border-t border-[#D8C9B6]/60 pt-3">
              <span className="text-xs text-[#031008]/50">
                Available units
              </span>

              <span className="text-sm font-semibold text-[#8B5E3C]">
                {Number(item.quantity) -
                  Number(item.reserved_quantity || 0)}
              </span>
            </div>
          </div>

          <div>
            <label
              htmlFor="stock-quantity"
              className="mb-2 block text-sm font-semibold text-[#031008]"
            >
              Quantity to {isAdd ? "add" : "remove"}
            </label>

            <input
              id="stock-quantity"
              type="number"
              min="1"
              step="1"
              required
              value={quantity}
              onChange={(event) => setQuantity(event.target.value)}
              placeholder="Enter quantity"
              className="w-full rounded-xl border border-[#D8C9B6] bg-white px-4 py-3 text-sm text-[#031008] outline-none transition placeholder:text-[#031008]/30 focus:border-[#8B5E3C] focus:ring-4 focus:ring-[#8B5E3C]/10"
            />

            {!isAdd && (
              <p className="mt-2 text-xs text-[#031008]/45">
                You cannot remove reserved stock.
              </p>
            )}
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-[#E9E2D8] pt-5 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="rounded-xl border border-[#D8C9B6] px-5 py-3 text-sm font-semibold text-[#031008]/65 transition hover:bg-[#F8F5EF] disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={
                saving ||
                !quantity ||
                !Number.isInteger(Number(quantity)) ||
                Number(quantity) <= 0
              }
              className={`inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-50 ${
                isAdd
                  ? "bg-[#8B5E3C] hover:bg-[#70482D]"
                  : "bg-[#031008] hover:bg-[#8B5E3C]"
              }`}
            >
              {saving ? "Saving..." : isAdd ? "Add Stock" : "Remove Stock"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ============================================================
// EDIT INVENTORY MODAL
// ============================================================

const EditInventoryModal = ({ item, onClose, onSubmit, saving }) => {
  const [form, setForm] = useState({
    quantity: item.quantity ?? 0,
    reservedQuantity: item.reserved_quantity ?? 0,
    reorderLevel: item.reorder_level ?? 0,
  });

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const quantity = Number(form.quantity);
    const reservedQuantity = Number(form.reservedQuantity);
    const reorderLevel = Number(form.reorderLevel);

    if (
      !Number.isInteger(quantity) ||
      !Number.isInteger(reservedQuantity) ||
      !Number.isInteger(reorderLevel) ||
      quantity < 0 ||
      reservedQuantity < 0 ||
      reorderLevel < 0 ||
      reservedQuantity > quantity
    ) {
      return;
    }

    onSubmit({
      quantity,
      reservedQuantity,
      reorderLevel,
    });
  };

  const fields = [
    { name: "quantity", label: "Total Quantity" },
    { name: "reservedQuantity", label: "Reserved Quantity" },
    { name: "reorderLevel", label: "Reorder Level" },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#031008]/60 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !saving) onClose();
      }}
    >
      <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl border border-[#E9E2D8] bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#E9E2D8] p-5">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#A17C50]">
              Stock Settings
            </p>

            <h2 className="mt-1 text-xl font-bold text-[#031008]">
              Edit Inventory
            </h2>

            <p className="mt-1 text-sm text-[#031008]/50">
              {item.product_name}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            aria-label="Close modal"
            className="rounded-xl p-2.5 text-[#031008]/45 transition hover:bg-[#F8F5EF] hover:text-[#8B5E3C] disabled:opacity-50"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-6">
          {fields.map((field) => (
            <div key={field.name}>
              <label
                htmlFor={field.name}
                className="mb-2 block text-sm font-semibold text-[#031008]"
              >
                {field.label}
              </label>

              <input
                id={field.name}
                type="number"
                min="0"
                step="1"
                name={field.name}
                value={form[field.name]}
                onChange={handleChange}
                required
                className="w-full rounded-xl border border-[#D8C9B6] bg-white px-4 py-3 text-sm text-[#031008] outline-none transition focus:border-[#8B5E3C] focus:ring-4 focus:ring-[#8B5E3C]/10"
              />
            </div>
          ))}

          <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
            <AlertCircle size={16} className="mt-0.5 shrink-0" />
            <p>Reserved quantity cannot exceed total quantity.</p>
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-[#E9E2D8] pt-5 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="rounded-xl border border-[#D8C9B6] px-5 py-3 text-sm font-semibold text-[#031008]/65 transition hover:bg-[#F8F5EF] disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#8B5E3C] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#70482D] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ============================================================
// INVENTORY PAGE
// ============================================================

const Inventory = () => {
  const [inventory, setInventory] = useState([]);
  const [lowStockItems, setLowStockItems] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const [selectedItem, setSelectedItem] = useState(null);
  const [stockMode, setStockMode] = useState(null);
  const [editingItem, setEditingItem] = useState(null);

  // ============================================================
  // FETCH INVENTORY
  // ============================================================

  const fetchInventory = async () => {
    try {
      setLoading(true);
      setError("");

      const [inventoryData, lowStockData] = await Promise.all([
        getInventory(),
        getLowStockInventory(),
      ]);

      setInventory(
        Array.isArray(inventoryData) ? inventoryData : []
      );

      setLowStockItems(
        Array.isArray(lowStockData) ? lowStockData : []
      );
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInventory();
  }, []);

  // ============================================================
  // STATISTICS
  // ============================================================

  const stats = useMemo(() => {
    const totalUnits = inventory.reduce(
      (sum, item) => sum + Number(item.quantity || 0),
      0
    );

    const reservedUnits = inventory.reduce(
      (sum, item) => sum + Number(item.reserved_quantity || 0),
      0
    );

    const outOfStock = inventory.filter(
      (item) => Number(item.quantity) === 0
    ).length;

    const inventoryValue = inventory.reduce(
      (sum, item) =>
        sum +
        Number(item.quantity || 0) * Number(item.price || 0),
      0
    );

    return {
      totalUnits,
      availableUnits: totalUnits - reservedUnits,
      lowStock: lowStockItems.length,
      outOfStock,
      inventoryValue,
    };
  }, [inventory, lowStockItems]);

  // ============================================================
  // SEARCH AND FILTER
  // ============================================================

  const filteredInventory = useMemo(() => {
    const term = search.toLowerCase().trim();

    return inventory.filter((item) => {
      const searchable = [
        item.product_name,
        item.variant_name,
        item.sku,
        item.color,
        item.material,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchesSearch = searchable.includes(term);

      const quantity = Number(item.quantity || 0);
      const available =
        quantity - Number(item.reserved_quantity || 0);

      const matchesFilter =
        filter === "all" ||
        (filter === "low" &&
          quantity > 0 &&
          quantity <= Number(item.reorder_level || 0)) ||
        (filter === "out" && quantity === 0) ||
        (filter === "available" && available > 0);

      return matchesSearch && matchesFilter;
    });
  }, [inventory, search, filter]);

  // ============================================================
  // STOCK OPERATIONS
  // ============================================================

  const handleStockOperation = async (quantity) => {
    if (!selectedItem || !stockMode) return;

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      if (stockMode === "add") {
        await addInventoryStock(selectedItem.id, quantity);
        setSuccess("Stock added successfully.");
      } else {
        await removeInventoryStock(selectedItem.id, quantity);
        setSuccess("Stock removed successfully.");
      }

      setSelectedItem(null);
      setStockMode(null);

      await fetchInventory();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  // ============================================================
  // UPDATE INVENTORY
  // ============================================================

  const handleUpdateInventory = async (data) => {
    if (!editingItem) return;

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      await updateInventory(editingItem.id, data);

      setEditingItem(null);
      setSuccess("Inventory updated successfully.");

      await fetchInventory();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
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
              Store Management
            </p>
          </div>

          <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#031008]">
            Inventory Management
          </h1>

          <p className="mt-2 text-sm text-[#031008]/50">
            Monitor stock levels and manage your product inventory.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchInventory}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#8B5E3C] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#70482D] hover:shadow-md disabled:cursor-not-allowed disabled:opacity-60"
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

      {/* INVENTORY STATISTICS */}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Stock"
          value={stats.totalUnits.toLocaleString()}
          description="Total physical inventory units"
          icon={Boxes}
          label="Inventory"
          accent="bg-[#F3E9DF] text-[#8B5E3C]"
        />

        <StatCard
          title="Available Stock"
          value={stats.availableUnits.toLocaleString()}
          description="Units not reserved"
          icon={Warehouse}
          label="Available"
          accent="bg-[#EAF0F5] text-[#647F9B]"
        />

        <StatCard
          title="Low Stock Items"
          value={stats.lowStock.toLocaleString()}
          description="Items at or below reorder level"
          icon={AlertTriangle}
          label="Attention"
          accent="bg-amber-50 text-amber-700"
        />

        <StatCard
          title="Inventory Value"
          value={formatCurrency(stats.inventoryValue)}
          description="Estimated value based on product prices"
          icon={TrendingUp}
          label="Store Value"
          accent="bg-[#EAF0E8] text-[#647A60]"
        />
      </section>

      {/* OUT OF STOCK SUMMARY */}

      <section className="flex flex-col gap-4 rounded-2xl border border-[#E9E2D8] bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-[#B94B43]">
            <Package size={22} />
          </div>

          <div>
            <p className="font-semibold text-[#031008]">Out of Stock</p>

            <p className="mt-1 text-xs text-[#031008]/45">
              Products requiring replenishment
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 sm:pr-2">
          <span className="text-3xl font-bold tabular-nums text-[#B94B43]">
            {stats.outOfStock}
          </span>

          <span className="text-xs text-[#031008]/40">
            {stats.outOfStock === 1 ? "item" : "items"}
          </span>
        </div>
      </section>

      {/* INVENTORY TABLE */}

      <section className="overflow-hidden rounded-2xl border border-[#E9E2D8] bg-white shadow-sm">

        {/* TABLE HEADER */}

        <div className="flex flex-col gap-4 border-b border-[#E9E2D8] p-5 sm:p-6 xl:flex-row xl:items-center xl:justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#A17C50]">
              Stock Management
            </p>

            <div className="mt-1 flex items-center gap-2">
              <h2 className="text-xl font-bold text-[#031008]">
                Inventory Records
              </h2>

              <span className="rounded-full bg-[#F8F5EF] px-3 py-1 text-xs font-semibold text-[#8B5E3C]">
                {filteredInventory.length}
              </span>
            </div>

            <p className="mt-1 text-xs text-[#031008]/45">
              {filteredInventory.length} records found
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
                placeholder="Search products..."
                aria-label="Search inventory"
                className="w-full rounded-xl border border-[#E9E2D8] bg-[#F8F5EF]/60 py-3 pl-10 pr-4 text-sm text-[#031008] outline-none transition placeholder:text-[#031008]/35 hover:border-[#D8C9B6] focus:border-[#8B5E3C] focus:ring-4 focus:ring-[#8B5E3C]/10"
              />
            </div>

            <select
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
              aria-label="Filter inventory"
              className="rounded-xl border border-[#D8C9B6] bg-white px-4 py-3 text-sm text-[#031008] outline-none transition focus:border-[#8B5E3C] focus:ring-4 focus:ring-[#8B5E3C]/10"
            >
              <option value="all">All Inventory</option>
              <option value="available">Available Stock</option>
              <option value="low">Low Stock</option>
              <option value="out">Out of Stock</option>
            </select>
          </div>
        </div>

        {/* TABLE CONTENT */}

        {loading ? (
          <div className="flex min-h-64 flex-col items-center justify-center">
            <div className="h-10 w-10 animate-spin rounded-full border-[3px] border-[#D8C9B6] border-t-[#8B5E3C]" />

            <p className="mt-4 text-sm text-[#031008]/50">
              Loading inventory...
            </p>
          </div>
        ) : inventory.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F8F5EF] text-[#A17C50]">
              <Package size={27} />
            </div>

            <h3 className="mt-4 font-semibold text-[#031008]">
              No inventory records
            </h3>

            <p className="mt-1 text-sm text-[#031008]/45">
              Inventory records will appear here once created.
            </p>
          </div>
        ) : filteredInventory.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F8F5EF] text-[#A17C50]">
              <Search size={27} />
            </div>

            <p className="mt-4 font-semibold text-[#031008]">
              No matching inventory
            </p>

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
                    "SKU",
                    "Variant",
                    "Quantity",
                    "Reserved",
                    "Available",
                    "Reorder Level",
                    "Status",
                    "Actions",
                  ].map((heading) => (
                    <th
                      key={heading}
                      className={`px-5 py-4 text-[10px] font-bold uppercase tracking-[0.13em] text-[#031008]/50 ${
                        [
                          "Quantity",
                          "Reserved",
                          "Available",
                          "Reorder Level",
                          "Actions",
                        ].includes(heading)
                          ? "text-center"
                          : ""
                      }`}
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="divide-y divide-[#E9E2D8]/70">
                {filteredInventory.map((item) => {
                  const status = getStockStatus(item);

                  const available =
                    Number(item.quantity || 0) -
                    Number(item.reserved_quantity || 0);

                  return (
                    <tr
                      key={item.id}
                      className="transition hover:bg-[#F8F5EF]/60"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-[#E9E2D8] bg-[#F8F5EF]">
                            {item.image_url ? (
                              <img
                                src={item.image_url}
                                alt={item.product_name || "Product"}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <div className="flex h-full items-center justify-center text-[#A17C50]">
                                <Package size={21} />
                              </div>
                            )}
                          </div>

                          <div className="min-w-0">
                            <p className="max-w-[220px] truncate font-semibold text-[#031008]">
                              {item.product_name || "Unnamed Product"}
                            </p>

                            <p className="mt-1 text-xs text-[#031008]/45">
                              {item.variant_name || "Default Variant"}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <span className="rounded-lg bg-[#F8F5EF] px-2.5 py-1.5 font-mono text-xs text-[#8B5E3C]">
                          {item.sku || "N/A"}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-sm text-[#031008]/60">
                        <div>{item.color || "N/A"}</div>

                        {item.material && (
                          <p className="mt-1 text-xs text-[#031008]/40">
                            {item.material}
                          </p>
                        )}
                      </td>

                      <td className="px-5 py-4 text-center text-sm font-semibold text-[#031008]">
                        {Number(item.quantity || 0)}
                      </td>

                      <td className="px-5 py-4 text-center text-sm font-medium text-orange-600">
                        {Number(item.reserved_quantity || 0)}
                      </td>

                      <td className="px-5 py-4 text-center text-sm font-semibold text-[#031008]">
                        {available}
                      </td>

                      <td className="px-5 py-4 text-center text-sm text-[#031008]/60">
                        {Number(item.reorder_level || 0)}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ${status.className}`}
                        >
                          {status.label}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedItem(item);
                              setStockMode("add");
                            }}
                            title="Add stock"
                            aria-label={`Add stock for ${item.product_name}`}
                            className="rounded-xl border border-transparent p-2.5 text-[#647A60] transition hover:border-[#647A60]/20 hover:bg-[#EAF0E8]"
                          >
                            <Plus size={17} />
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setSelectedItem(item);
                              setStockMode("remove");
                            }}
                            disabled={available <= 0}
                            title="Remove stock"
                            aria-label={`Remove stock for ${item.product_name}`}
                            className="rounded-xl border border-transparent p-2.5 text-[#B94B43] transition hover:border-red-200 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            <Minus size={17} />
                          </button>

                          <button
                            type="button"
                            onClick={() => setEditingItem(item)}
                            title="Edit inventory"
                            aria-label={`Edit inventory for ${item.product_name}`}
                            className="rounded-xl border border-transparent p-2.5 text-[#8B5E3C] transition hover:border-[#D8C9B6] hover:bg-[#F3E9DF]"
                          >
                            <Pencil size={17} />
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

        {!loading && inventory.length > 0 && (
          <div className="flex flex-col gap-2 border-t border-[#E9E2D8] bg-white px-6 py-4 text-xs text-[#031008]/45 sm:flex-row sm:items-center sm:justify-between">
            <span>
              Showing {filteredInventory.length} of {inventory.length} records
            </span>

            <span className="inline-flex items-center gap-1">
              <ArrowUpRight size={13} />
              Stock changes update your inventory records
            </span>
          </div>
        )}
      </section>

      {/* STOCK MODAL */}

      {selectedItem && stockMode && (
        <StockModal
          item={selectedItem}
          mode={stockMode}
          saving={saving}
          onClose={() => {
            if (saving) return;
            setSelectedItem(null);
            setStockMode(null);
          }}
          onSubmit={handleStockOperation}
        />
      )}

      {/* EDIT MODAL */}

      {editingItem && (
        <EditInventoryModal
          item={editingItem}
          saving={saving}
          onClose={() => {
            if (saving) return;
            setEditingItem(null);
          }}
          onSubmit={handleUpdateInventory}
        />
      )}
    </div>
  );
};

export default Inventory;