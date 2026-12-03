
import Product from "../models/Product.js";
import Category from "../models/Category.js";
import ProductVariant from "../models/ProductVariant.js";
import ProductImage from "../models/ProductImage.js";
import Material from "../models/Material.js";
import Color from "../models/Color.js";
import Product3DModel from "../models/Product3DModel.js";
import Review from "../models/Review.js";

// ============================================================
// HELPERS
// ============================================================

const getId = (value) => {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
};

const hasOwn = (object, key) =>
  Object.prototype.hasOwnProperty.call(object, key);

const getAlias = (body, snakeCase, camelCase) => {
  if (hasOwn(body, snakeCase)) return body[snakeCase];
  return body[camelCase];
};

const handleError = (res, error) => {
  console.error("Catalog error:", error);

  if (error.code === "23505") {
    return res.status(409).json({
      success: false,
      message: "A record with this value already exists.",
    });
  }

  if (error.code === "23503") {
    return res.status(400).json({
      success: false,
      message: "Related record does not exist or is still in use.",
    });
  }

  if (error.code === "23514" || error.code === "22P02") {
    return res.status(400).json({
      success: false,
      message: "Invalid data provided.",
    });
  }

  if (error.code === "23502") {
    return res.status(400).json({
      success: false,
      message: "A required database field is missing.",
    });
  }

  return res.status(500).json({
    success: false,
    message: "Server error.",
  });
};

// ============================================================
// PRODUCT HELPERS
// ============================================================

const getDimensions = (body) => {
  if (hasOwn(body, "dimensions")) {
    return body.dimensions;
  }

  const dimensions = {};

  if (hasOwn(body, "width")) {
    dimensions.width = body.width;
  }

  if (hasOwn(body, "height")) {
    dimensions.height = body.height;
  }

  if (hasOwn(body, "depth")) {
    dimensions.depth = body.depth;
  }

  if (hasOwn(body, "dimension_unit")) {
    dimensions.unit = body.dimension_unit;
  } else if (hasOwn(body, "dimensionUnit")) {
    dimensions.unit = body.dimensionUnit;
  }

  return dimensions;
};

const getProductData = (body) => ({
  name: body.name,
  slug: body.slug,
  description: body.description,
  categoryId: getAlias(body, "category_id", "categoryId"),
  brand: body.brand,
  material: body.material,
  color: body.color,
  dimensions: getDimensions(body),
  images: body.images,
  price: body.price,
  discountPrice: getAlias(body, "discount_price", "discountPrice"),
  countInStock: getAlias(body, "count_in_stock", "countInStock"),
  rating: body.rating,
  numReviews: getAlias(body, "num_reviews", "numReviews"),
  isFeatured: getAlias(body, "is_featured", "isFeatured"),
  tags: body.tags,
});

const getVariantData = (body) => ({
  productId: getAlias(body, "product_id", "productId"),
  sku: body.sku,
  name: body.name,
  color: body.color,
  material: body.material,
  size: body.size,
  width: body.width,
  height: body.height,
  depth: body.depth,
  dimensionUnit: getAlias(body, "dimension_unit", "dimensionUnit"),
  price: body.price,
  discountPrice: getAlias(body, "discount_price", "discountPrice"),
  countInStock: getAlias(body, "count_in_stock", "countInStock"),
  imageUrl: getAlias(body, "image_url", "imageUrl"),
  isActive: getAlias(body, "is_active", "isActive"),
});

const getImageData = (body) => ({
  productId: getAlias(body, "product_id", "productId"),
  imageUrl: getAlias(body, "image_url", "imageUrl"),
  altText: getAlias(body, "alt_text", "altText"),
  imageType: getAlias(body, "image_type", "imageType"),
  isPrimary: getAlias(body, "is_primary", "isPrimary"),
  sortOrder: getAlias(body, "sort_order", "sortOrder"),
  width: body.width,
  height: body.height,
  fileSize: getAlias(body, "file_size", "fileSize"),
  mimeType: getAlias(body, "mime_type", "mimeType"),
});

const getMaterialData = (body) => ({
  name: body.name,
  slug: body.slug,
  description: body.description,
  imageUrl: getAlias(body, "image_url", "imageUrl"),
  isActive: getAlias(body, "is_active", "isActive"),
});

const getColorData = (body) => ({
  name: body.name,
  slug: body.slug,
  description: body.description,
  hexCode: getAlias(body, "hex_code", "hexCode"),
  isActive: getAlias(body, "is_active", "isActive"),
});

const get3DModelData = (body) => ({
  productId: getAlias(body, "product_id", "productId"),
  modelUrl: getAlias(body, "model_url", "modelUrl"),
  modelFormat: getAlias(body, "model_format", "modelFormat"),
  modelName: getAlias(body, "model_name", "modelName"),
  thumbnailUrl: getAlias(body, "thumbnail_url", "thumbnailUrl"),
  fileSize: getAlias(body, "file_size", "fileSize"),
  isPrimary: getAlias(body, "is_primary", "isPrimary"),
  isActive: getAlias(body, "is_active", "isActive"),
});

// Check that a product exists and has not been soft-deleted.
const requireActiveProduct = async (productId) => {
  if (!productId) return null;
  return Product.findById(productId);
};

// ============================================================
// PRODUCT VALIDATION
// ============================================================

const validateProductUpdate = async (data, existingProduct) => {
  const errors = [];

  if (data.name !== undefined) {
    if (typeof data.name !== "string" || !data.name.trim()) {
      errors.push("Product name cannot be empty.");
    } else {
      data.name = data.name.trim();
    }
  }

  if (data.slug !== undefined) {
    if (typeof data.slug !== "string" || !data.slug.trim()) {
      errors.push("Product slug cannot be empty.");
    } else {
      data.slug = data.slug.trim().toLowerCase();
    }
  }

  if (data.description !== undefined) {
    if (typeof data.description !== "string") {
      errors.push("Product description must be text.");
    } else {
      data.description = data.description.trim();
    }
  }

  if (data.categoryId !== undefined) {
    const categoryId = getId(data.categoryId);

    if (!categoryId) {
      errors.push("A valid product category is required.");
    } else {
      const category = await Category.findById(categoryId);

      if (!category) {
        errors.push("Selected category does not exist.");
      } else {
        data.categoryId = categoryId;
      }
    }
  }

  const effectivePrice =
    data.price !== undefined
      ? Number(data.price)
      : Number(existingProduct.price);

  if (data.price !== undefined) {
    if (
      data.price === null ||
      data.price === "" ||
      !Number.isFinite(effectivePrice) ||
      effectivePrice < 0
    ) {
      errors.push("A valid non-negative product price is required.");
    } else {
      data.price = effectivePrice;
    }
  }

  if (data.countInStock !== undefined) {
    const stock = Number(data.countInStock);

    if (
      data.countInStock === null ||
      data.countInStock === "" ||
      !Number.isInteger(stock) ||
      stock < 0
    ) {
      errors.push("Stock must be a non-negative whole number.");
    } else {
      data.countInStock = stock;
    }
  }

  if (data.discountPrice !== undefined) {
    if (data.discountPrice === null || data.discountPrice === "") {
      data.discountPrice = null;
    } else {
      const discountPrice = Number(data.discountPrice);

      if (
        !Number.isFinite(discountPrice) ||
        discountPrice < 0 ||
        discountPrice > effectivePrice
      ) {
        errors.push(
          "Discounted price must be between zero and the original price."
        );
      } else {
        data.discountPrice = discountPrice;
      }
    }
  }

  if (data.images !== undefined && !Array.isArray(data.images)) {
    errors.push("Product images must be an array.");
  }

  if (data.tags !== undefined && !Array.isArray(data.tags)) {
    errors.push("Product tags must be an array.");
  }

  if (
    data.isFeatured !== undefined &&
    typeof data.isFeatured !== "boolean"
  ) {
    errors.push("Featured status must be true or false.");
  }

  if (data.rating !== undefined) {
    const rating = Number(data.rating);

    if (!Number.isFinite(rating) || rating < 0 || rating > 5) {
      errors.push("Product rating must be between zero and five.");
    } else {
      data.rating = rating;
    }
  }

  if (data.numReviews !== undefined) {
    const numReviews = Number(data.numReviews);

    if (!Number.isInteger(numReviews) || numReviews < 0) {
      errors.push("Review count must be a non-negative whole number.");
    } else {
      data.numReviews = numReviews;
    }
  }

  if (data.dimensions !== undefined && data.dimensions !== null) {
    if (
      typeof data.dimensions !== "object" ||
      Array.isArray(data.dimensions)
    ) {
      errors.push("Product dimensions must be an object.");
    } else {
      for (const key of ["width", "height", "depth"]) {
        const value = data.dimensions[key];

        if (value !== undefined && value !== null && value !== "") {
          const number = Number(value);

          if (!Number.isFinite(number) || number < 0) {
            errors.push(`Product ${key} must be a non-negative number.`);
          } else {
            data.dimensions[key] = number;
          }
        } else if (value === "") {
          data.dimensions[key] = null;
        }
      }

      if (
        data.dimensions.unit !== undefined &&
        data.dimensions.unit !== null &&
        typeof data.dimensions.unit !== "string"
      ) {
        errors.push("Dimension unit must be text.");
      }
    }
  }

  return errors;
};

// ============================================================
// PRODUCTS
// ============================================================

// Get all active products
export const getProducts = async (req, res) => {
  try {
    const products = await Product.findAll();

    return res.status(200).json({
      success: true,
      count: products.length,
      products,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// Get product by ID
export const getProductById = async (req, res) => {
  try {
    const id = getId(req.params.id);

    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID.",
      });
    }

    const product = await Product.findById(id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    return res.status(200).json({
      success: true,
      product,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// Get product by slug
export const getProductBySlug = async (req, res) => {
  try {
    const slug = req.params.slug?.trim();

    if (!slug) {
      return res.status(400).json({
        success: false,
        message: "Product slug is required.",
      });
    }

    const product = await Product.findBySlug(slug);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    return res.status(200).json({
      success: true,
      product,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// Create product
export const createProduct = async (req, res) => {
  try {
    const data = getProductData(req.body);

    const name = data.name?.trim();

    const slug =
      data.slug?.trim() ||
      name
        ?.toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");

    const price = Number(data.price);
    const stock = Number(data.countInStock);

    if (!name) {
      return res.status(400).json({
        success: false,
        message: "Product name is required.",
      });
    }

    if (!slug) {
      return res.status(400).json({
        success: false,
        message: "A valid product slug is required.",
      });
    }

    const categoryId = getId(data.categoryId);

    if (!categoryId) {
      return res.status(400).json({
        success: false,
        message: "A valid product category is required.",
      });
    }

    if (
      data.price === undefined ||
      data.price === null ||
      data.price === "" ||
      !Number.isFinite(price) ||
      price < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "A valid non-negative product price is required.",
      });
    }

    if (
      data.countInStock === undefined ||
      data.countInStock === null ||
      data.countInStock === "" ||
      !Number.isInteger(stock) ||
      stock < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "A valid non-negative stock quantity is required.",
      });
    }

    let discountPrice = null;

    if (
      data.discountPrice !== undefined &&
      data.discountPrice !== null &&
      data.discountPrice !== ""
    ) {
      discountPrice = Number(data.discountPrice);

      if (
        !Number.isFinite(discountPrice) ||
        discountPrice < 0 ||
        discountPrice > price
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Discounted price must be between zero and the original price.",
        });
      }
    }

    const category = await Category.findById(categoryId);

    if (!category) {
      return res.status(400).json({
        success: false,
        message: "Selected category does not exist.",
      });
    }

    data.name = name;
    data.slug = slug;
    data.description = data.description?.trim() || "";
    data.categoryId = categoryId;
    data.price = price;
    data.countInStock = stock;
    data.discountPrice = discountPrice;

    const product = await Product.create(data);

    return res.status(201).json({
      success: true,
      message: "Product created successfully.",
      product,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// Update product
export const updateProduct = async (req, res) => {
  try {
    const id = getId(req.params.id);

    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID.",
      });
    }

    const existingProduct = await Product.findById(id);

    if (!existingProduct) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    const data = getProductData(req.body);

    const hasDimensions =
      hasOwn(req.body, "dimensions") ||
      hasOwn(req.body, "width") ||
      hasOwn(req.body, "height") ||
      hasOwn(req.body, "depth") ||
      hasOwn(req.body, "dimension_unit") ||
      hasOwn(req.body, "dimensionUnit");

    if (!hasDimensions) {
      data.dimensions = undefined;
    }

    const errors = await validateProductUpdate(data, existingProduct);

    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        message: errors[0],
        errors,
      });
    }

    const product = await Product.update(id, data);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product could not be updated because it no longer exists.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Product updated successfully.",
      product,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// Soft-delete product
export const deleteProduct = async (req, res) => {
  try {
    const id = getId(req.params.id);

    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID.",
      });
    }

    const product = await Product.delete(id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found or already deleted.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Product deleted successfully.",
      productId: product.id,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// ============================================================
// CATEGORIES
// ============================================================

// Get all categories with product counts
export const getCategories = async (req, res) => {
  try {
    const categories = await Category.findAll();

    return res.status(200).json({
      success: true,
      count: categories.length,
      categories,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// Get category by ID
export const getCategoryById = async (req, res) => {
  try {
    const id = getId(req.params.id);

    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Invalid category ID.",
      });
    }

    const category = await Category.findById(id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found.",
      });
    }

    return res.status(200).json({
      success: true,
      category,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// Get category by slug
export const getCategoryBySlug = async (req, res) => {
  try {
    const slug = req.params.slug?.trim().toLowerCase();

    if (!slug) {
      return res.status(400).json({
        success: false,
        message: "Category slug is required.",
      });
    }

    const category = await Category.findBySlug(slug);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found.",
      });
    }

    return res.status(200).json({
      success: true,
      category,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// Create category
export const createCategory = async (req, res) => {
  try {
    const {
      name,
      slug,
      description = "",
      image = "",
    } = req.body;

    if (typeof name !== "string" || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Category name is required.",
      });
    }

    const categoryName = name.trim();

    const categorySlug =
      typeof slug === "string" && slug.trim()
        ? slug.trim().toLowerCase()
        : categoryName
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, "");

    if (!categorySlug) {
      return res.status(400).json({
        success: false,
        message: "A valid category slug is required.",
      });
    }

    if (typeof description !== "string") {
      return res.status(400).json({
        success: false,
        message: "Category description must be text.",
      });
    }

    if (typeof image !== "string") {
      return res.status(400).json({
        success: false,
        message: "Category image must be a URL or text.",
      });
    }

    const category = await Category.create({
      name: categoryName,
      slug: categorySlug,
      description: description.trim(),
      image: image.trim(),
    });

    return res.status(201).json({
      success: true,
      message: "Category created successfully.",
      category,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// Update category
export const updateCategory = async (req, res) => {
  try {
    const id = getId(req.params.id);

    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Invalid category ID.",
      });
    }

    const existing = await Category.findById(id);

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Category not found.",
      });
    }

    const data = {};

    if (hasOwn(req.body, "name")) {
      if (
        typeof req.body.name !== "string" ||
        !req.body.name.trim()
      ) {
        return res.status(400).json({
          success: false,
          message: "Category name cannot be empty.",
        });
      }

      data.name = req.body.name.trim();
    }

    if (hasOwn(req.body, "slug")) {
      if (
        typeof req.body.slug !== "string" ||
        !req.body.slug.trim()
      ) {
        return res.status(400).json({
          success: false,
          message: "Category slug cannot be empty.",
        });
      }

      data.slug = req.body.slug.trim().toLowerCase();
    }

    if (hasOwn(req.body, "description")) {
      if (typeof req.body.description !== "string") {
        return res.status(400).json({
          success: false,
          message: "Category description must be text.",
        });
      }

      data.description = req.body.description.trim();
    }

    if (hasOwn(req.body, "image")) {
      if (typeof req.body.image !== "string") {
        return res.status(400).json({
          success: false,
          message: "Category image must be a URL or text.",
        });
      }

      data.image = req.body.image.trim();
    }

    if (Object.keys(data).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid category fields were provided.",
      });
    }

    const category = await Category.update(id, data);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category could not be updated.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Category updated successfully.",
      category,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// Delete category
export const deleteCategory = async (req, res) => {
  try {
    const id = getId(req.params.id);

    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Invalid category ID.",
      });
    }

    const existing = await Category.findById(id);

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Category not found.",
      });
    }

    const productCount = await Category.countProducts(id);

    if (productCount > 0) {
      return res.status(409).json({
        success: false,
        message: `This category contains ${productCount} active product(s). Move or delete those products before deleting the category.`,
        productCount,
      });
    }

    const category = await Category.delete(id);

    if (!category) {
      return res.status(409).json({
        success: false,
        message:
          "This category could not be deleted. It may still be referenced by products.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Category deleted successfully.",
      categoryId: category.id,
    });
  } catch (error) {
    if (error.code === "23503") {
      return res.status(409).json({
        success: false,
        message:
          "This category cannot be deleted because products still reference it, including previously deleted products.",
      });
    }

    return handleError(res, error);
  }
};

// ============================================================
// PRODUCT VARIANTS
// ============================================================

export const getProductVariants = async (req, res) => {
  try {
    const productId = getId(req.params.productId);

    if (!productId) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID.",
      });
    }

    if (!(await requireActiveProduct(productId))) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    const variants = await ProductVariant.findByProductId(productId);

    return res.status(200).json({
      success: true,
      count: variants.length,
      variants,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

export const getVariantById = async (req, res) => {
  try {
    const id = getId(req.params.id);

    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Invalid variant ID.",
      });
    }

    const variant = await ProductVariant.findById(id);

    if (!variant) {
      return res.status(404).json({
        success: false,
        message: "Variant not found.",
      });
    }

    return res.status(200).json({
      success: true,
      variant,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

export const createVariant = async (req, res) => {
  try {
    const productId = getId(req.params.productId);

    if (!productId || !(await requireActiveProduct(productId))) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    if (!req.body.sku?.trim() || req.body.price === undefined) {
      return res.status(400).json({
        success: false,
        message: "Variant SKU and price are required.",
      });
    }

    const variant = await ProductVariant.create({
      ...getVariantData(req.body),
      productId,
    });

    return res.status(201).json({
      success: true,
      message: "Variant created successfully.",
      variant,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

export const updateVariant = async (req, res) => {
  try {
    const id = getId(req.params.id);

    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Invalid variant ID.",
      });
    }

    const existing = await ProductVariant.findById(id);

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Variant not found.",
      });
    }

    const variant = await ProductVariant.update(id, getVariantData(req.body));

    return res.status(200).json({
      success: true,
      message: "Variant updated successfully.",
      variant,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

export const deleteVariant = async (req, res) => {
  try {
    const id = getId(req.params.id);

    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Invalid variant ID.",
      });
    }

    const variant = await ProductVariant.delete(id);

    if (!variant) {
      return res.status(404).json({
        success: false,
        message: "Variant not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Variant deleted successfully.",
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// ============================================================
// PRODUCT IMAGES
// ============================================================

export const getProductImages = async (req, res) => {
  try {
    const productId = getId(req.params.productId);

    if (!productId) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID.",
      });
    }

    if (!(await requireActiveProduct(productId))) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    const images = await ProductImage.findByProductId(productId);

    return res.status(200).json({
      success: true,
      count: images.length,
      images,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

export const createProductImage = async (req, res) => {
  try {
    const productId = getId(req.params.productId);

    if (!productId || !(await requireActiveProduct(productId))) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    const imageData = getImageData(req.body);

    if (!imageData.imageUrl?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Image URL is required.",
      });
    }

    const image = await ProductImage.create({
      ...imageData,
      productId,
    });

    return res.status(201).json({
      success: true,
      message: "Product image created successfully.",
      image,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

export const updateProductImage = async (req, res) => {
  try {
    const id = getId(req.params.id);

    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Invalid image ID.",
      });
    }

    const existing = await ProductImage.findById(id);

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Image not found.",
      });
    }

    const image = await ProductImage.update(id, getImageData(req.body));

    return res.status(200).json({
      success: true,
      message: "Product image updated successfully.",
      image,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

export const deleteProductImage = async (req, res) => {
  try {
    const id = getId(req.params.id);

    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Invalid image ID.",
      });
    }

    const image = await ProductImage.delete(id);

    if (!image) {
      return res.status(404).json({
        success: false,
        message: "Image not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Product image deleted successfully.",
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// ============================================================
// MATERIALS
// ============================================================

export const getMaterials = async (req, res) => {
  try {
    const materials = await Material.findAll();

    return res.status(200).json({
      success: true,
      count: materials.length,
      materials,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

export const getMaterialById = async (req, res) => {
  try {
    const id = getId(req.params.id);

    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Invalid material ID.",
      });
    }

    const material = await Material.findById(id);

    if (!material) {
      return res.status(404).json({
        success: false,
        message: "Material not found.",
      });
    }

    return res.status(200).json({
      success: true,
      material,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

export const createMaterial = async (req, res) => {
  try {
    const data = getMaterialData(req.body);

    if (!data.name?.trim() || !data.slug?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Material name and slug are required.",
      });
    }

    const material = await Material.create(data);

    return res.status(201).json({
      success: true,
      message: "Material created successfully.",
      material,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

export const updateMaterial = async (req, res) => {
  try {
    const id = getId(req.params.id);

    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Invalid material ID.",
      });
    }

    const existing = await Material.findById(id);

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Material not found.",
      });
    }

    const material = await Material.update(id, getMaterialData(req.body));

    return res.status(200).json({
      success: true,
      message: "Material updated successfully.",
      material,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

export const deleteMaterial = async (req, res) => {
  try {
    const id = getId(req.params.id);

    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Invalid material ID.",
      });
    }

    const material = await Material.delete(id);

    if (!material) {
      return res.status(404).json({
        success: false,
        message: "Material not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Material deleted successfully.",
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// ============================================================
// COLORS
// ============================================================

export const getColors = async (req, res) => {
  try {
    const colors = await Color.findAll();

    return res.status(200).json({
      success: true,
      count: colors.length,
      colors,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

export const getColorById = async (req, res) => {
  try {
    const id = getId(req.params.id);

    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Invalid color ID.",
      });
    }

    const color = await Color.findById(id);

    if (!color) {
      return res.status(404).json({
        success: false,
        message: "Color not found.",
      });
    }

    return res.status(200).json({
      success: true,
      color,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

export const createColor = async (req, res) => {
  try {
    const data = getColorData(req.body);

    if (!data.name?.trim() || !data.slug?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Color name and slug are required.",
      });
    }

    const color = await Color.create(data);

    return res.status(201).json({
      success: true,
      message: "Color created successfully.",
      color,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

export const updateColor = async (req, res) => {
  try {
    const id = getId(req.params.id);

    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Invalid color ID.",
      });
    }

    const existing = await Color.findById(id);

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Color not found.",
      });
    }

    const color = await Color.update(id, getColorData(req.body));

    return res.status(200).json({
      success: true,
      message: "Color updated successfully.",
      color,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

export const deleteColor = async (req, res) => {
  try {
    const id = getId(req.params.id);

    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Invalid color ID.",
      });
    }

    const color = await Color.delete(id);

    if (!color) {
      return res.status(404).json({
        success: false,
        message: "Color not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Color deleted successfully.",
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// ============================================================
// 3D MODELS
// ============================================================

export const getProduct3DModels = async (req, res) => {
  try {
    const productId = getId(req.params.productId);

    if (!productId) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID.",
      });
    }

    if (!(await requireActiveProduct(productId))) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    const models = await Product3DModel.findByProductId(productId);

    return res.status(200).json({
      success: true,
      count: models.length,
      models,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

export const getProduct3DModelById = async (req, res) => {
  try {
    const id = getId(req.params.id);

    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Invalid 3D model ID.",
      });
    }

    const model = await Product3DModel.findById(id);

    if (!model) {
      return res.status(404).json({
        success: false,
        message: "3D model not found.",
      });
    }

    return res.status(200).json({
      success: true,
      model,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

export const createProduct3DModel = async (req, res) => {
  try {
    const productId = getId(req.params.productId);

    if (!productId || !(await requireActiveProduct(productId))) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    const data = get3DModelData(req.body);

    if (!data.modelUrl?.trim()) {
      return res.status(400).json({
        success: false,
        message: "3D model URL is required.",
      });
    }

    const model = await Product3DModel.create({
      ...data,
      productId,
    });

    return res.status(201).json({
      success: true,
      message: "3D model created successfully.",
      model,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

export const updateProduct3DModel = async (req, res) => {
  try {
    const id = getId(req.params.id);

    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Invalid 3D model ID.",
      });
    }

    const existing = await Product3DModel.findById(id);

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "3D model not found.",
      });
    }

    const model = await Product3DModel.update(id, get3DModelData(req.body));

    return res.status(200).json({
      success: true,
      message: "3D model updated successfully.",
      model,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

export const deleteProduct3DModel = async (req, res) => {
  try {
    const id = getId(req.params.id);

    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Invalid 3D model ID.",
      });
    }

    const model = await Product3DModel.delete(id);

    if (!model) {
      return res.status(404).json({
        success: false,
        message: "3D model not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "3D model deleted successfully.",
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// ============================================================
// REVIEWS
// ============================================================

export const getProductReviews = async (req, res) => {
  try {
    const productId = getId(req.params.productId);

    if (!productId) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID.",
      });
    }

    if (!(await requireActiveProduct(productId))) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    const reviews = await Review.findByProductId(productId);

    return res.status(200).json({
      success: true,
      count: reviews.length,
      reviews,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

export const createReview = async (req, res) => {
  try {
    const productId = getId(req.params.productId);
    const userId = getId(req.user?.id);

    if (!productId || !(await requireActiveProduct(productId))) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const { rating, comment } = req.body;

    if (
      !Number.isInteger(Number(rating)) ||
      Number(rating) < 1 ||
      Number(rating) > 5 ||
      !comment?.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "A rating between 1 and 5 and a comment are required.",
      });
    }

    const existingReview = await Review.findByProductAndUser(
      productId,
      userId
    );

    if (existingReview) {
      return res.status(409).json({
        success: false,
        message: "You have already reviewed this product.",
      });
    }

    const review = await Review.create({
      productId,
      userId,
      name: req.user.name,
      rating: Number(rating),
      comment: comment.trim(),
    });

    return res.status(201).json({
      success: true,
      message: "Review created successfully.",
      review,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

export const updateReview = async (req, res) => {
  try {
    const id = getId(req.params.id);
    const userId = getId(req.user?.id);

    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Invalid review ID.",
      });
    }

    const existing = await Review.findById(id);

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Review not found.",
      });
    }

    if (!userId || Number(existing.user_id) !== userId) {
      return res.status(403).json({
        success: false,
        message: "You cannot update this review.",
      });
    }

    const { rating, comment } = req.body;

    if (
      rating !== undefined &&
      (!Number.isInteger(Number(rating)) ||
        Number(rating) < 1 ||
        Number(rating) > 5)
    ) {
      return res.status(400).json({
        success: false,
        message: "Rating must be between 1 and 5.",
      });
    }

    if (comment !== undefined && typeof comment !== "string") {
      return res.status(400).json({
        success: false,
        message: "Review comment must be text.",
      });
    }

    if (comment !== undefined && !comment.trim()) {
      return res.status(400).json({
        success: false,
        message: "Review comment cannot be empty.",
      });
    }

    const review = await Review.update(id, {
      rating: rating === undefined ? undefined : Number(rating),
      comment: comment === undefined ? undefined : comment.trim(),
    });

    return res.status(200).json({
      success: true,
      message: "Review updated successfully.",
      review,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

export const deleteReview = async (req, res) => {
  try {
    const id = getId(req.params.id);
    const userId = getId(req.user?.id);

    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Invalid review ID.",
      });
    }

    const existing = await Review.findById(id);

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Review not found.",
      });
    }

    if (!userId || Number(existing.user_id) !== userId) {
      return res.status(403).json({
        success: false,
        message: "You cannot delete this review.",
      });
    }

    await Review.delete(id);

    return res.status(200).json({
      success: true,
      message: "Review deleted successfully.",
    });
  } catch (error) {
    return handleError(res, error);
  }
};