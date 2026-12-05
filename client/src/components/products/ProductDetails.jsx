
import { useEffect, useMemo, useState } from "react";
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

function ProductDetails({ product, onClose }) {
  const [variants, setVariants] = useState([]);
  const [selectedVariantId, setSelectedVariantId] = useState("");
  const [selectedImage, setSelectedImage] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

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
            ...availableVariants.map((variant) => variant.image_url),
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

  const selectedVariant = useMemo(
    () =>
      variants.find(
        (variant) => String(variant.id) === selectedVariantId
      ) || null,
    [variants, selectedVariantId]
  );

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

  const availableColors = [
    ...new Set(variants.map((variant) => variant.color).filter(Boolean)),
  ];

  const availableMaterials = [
    ...new Set(variants.map((variant) => variant.material).filter(Boolean)),
  ];

  const changeVariant = (field, value) => {
    const matchingVariant = variants.find((variant) => {
      const matchesField =
        String(variant[field] || "").toLowerCase() ===
        String(value).toLowerCase();

      const otherField = field === "color" ? "material" : "color";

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

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#171411]/80 p-2 backdrop-blur-md sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="relative flex h-[96vh] w-full max-w-[1320px] flex-col overflow-hidden rounded-2xl bg-[#F8F5EF] shadow-[0_30px_100px_rgba(0,0,0,0.3)] animate-in fade-in zoom-in-95 duration-300">
        <div className="flex shrink-0 items-center justify-between border-b border-[#E8E0D5] px-5 py-4 sm:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#EDE5D9]">
              <Sparkles size={18} className="text-[#A17C50]" />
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

        <div className="grid min-h-0 flex-1 grid-cols-1 overflow-hidden p-4 sm:p-6 lg:grid-cols-[1.08fr_0.92fr] lg:gap-8 lg:p-8">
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
                <ShieldCheck size={20} className="shrink-0 text-[#A17C50]" />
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
                <Truck size={20} className="shrink-0 text-[#A17C50]" />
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

          <section className="flex min-h-0 flex-col overflow-y-auto pr-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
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
                            setQuantity((current) => Math.max(1, current - 1))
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
                          stock > 0 ? "text-[#66805D]" : "text-red-600"
                        }`}
                      >
                        <span
                          className={`h-2 w-2 rounded-full ${
                            stock > 0 ? "bg-[#66805D]" : "bg-red-500"
                          }`}
                        />
                        {stock > 0 ? `${stock} available` : "Out of stock"}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>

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

            {error && (
              <p className="mb-3 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                {error}
              </p>
            )}

            {success && (
              <div className="mb-3 flex items-center gap-2 rounded-md border border-green-200 bg-green-50 p-3 text-sm text-green-800">
                <Check size={17} />
                {success}
              </div>
            )}

            <button
              type="button"
              onClick={handleAddToCart}
              disabled={loading || adding || stock < 1 || !selectedVariant}
              className="group flex w-full shrink-0 items-center justify-center gap-3 rounded-md bg-[#211B16] px-6 py-3.5 text-sm font-semibold uppercase tracking-wider text-white transition duration-300 hover:bg-[#A17C50] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <ShoppingBag size={18} />
              {adding ? "Adding to bag..." : "Add to shopping bag"}
              {!adding && (
                <ArrowRight
                  size={17}
                  className="transition-transform group-hover:translate-x-1"
                />
              )}
            </button>

            <div className="mt-5 border-t border-[#E5DED4] pt-4">
              <div className="mb-3 flex items-center gap-2">
                <PackageCheck size={17} className="text-[#A17C50]" />
                <h3 className="text-sm font-semibold uppercase tracking-wider text-[#211B16]">
                  Product details
                </h3>
              </div>

              <div className="grid grid-cols-2 gap-x-5 gap-y-4 text-sm">
                {[
                  ["Brand", product.brand],
                  ["Material", selectedVariant?.material || product.material],
                  ["Color", selectedVariant?.color || product.color],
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
          </section>
        </div>
      </div>
    </div>
  );
}

export default ProductDetails;