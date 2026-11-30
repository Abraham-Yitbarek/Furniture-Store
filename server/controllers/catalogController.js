
import Product from "../models/Product.js";
import Category from "../models/Category.js";
import ProductVariant from "../models/ProductVariant.js";
import ProductImage from "../models/ProductImage.js";
import Material from "../models/Material.js";
import Color from "../models/Color.js";
import Product3DModel from "../models/Product3DModel.js";
import Review from "../models/Review.js";

const getId = (value) => {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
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

  return res.status(500).json({
    success: false,
    message: "Server error.",
  });
};

const getDimensions = (body) => {
  if (body.dimensions && typeof body.dimensions === "object") {
    return body.dimensions;
  }

  return {
    width: body.width,
    height: body.height,
    depth: body.depth,
    unit: body.dimension_unit ?? body.dimensionUnit ?? "cm",
  };
};

const getProductData = (body) => ({
  name: body.name,
  slug: body.slug,
  description: body.description,
  categoryId: body.category_id ?? body.categoryId,
  brand: body.brand,
  material: body.material,
  color: body.color,
  dimensions: getDimensions(body),
  images: body.images,
  price: body.price,
  discountPrice: body.discount_price ?? body.discountPrice,
  countInStock: body.count_in_stock ?? body.countInStock,
  rating: body.rating,
  numReviews: body.num_reviews ?? body.numReviews,
  isFeatured: body.is_featured ?? body.isFeatured,
  tags: body.tags,
});

const getVariantData = (body) => ({
  productId: body.product_id ?? body.productId,
  sku: body.sku,
  name: body.name,
  color: body.color,
  material: body.material,
  size: body.size,
  width: body.width,
  height: body.height,
  depth: body.depth,
  dimensionUnit: body.dimension_unit ?? body.dimensionUnit,
  price: body.price,
  discountPrice: body.discount_price ?? body.discountPrice,
  countInStock: body.count_in_stock ?? body.countInStock,
  imageUrl: body.image_url ?? body.imageUrl,
  isActive: body.is_active ?? body.isActive,
});

const getImageData = (body) => ({
  productId: body.product_id ?? body.productId,
  imageUrl: body.image_url ?? body.imageUrl,
  altText: body.alt_text ?? body.altText,
  imageType: body.image_type ?? body.imageType,
  isPrimary: body.is_primary ?? body.isPrimary,
  sortOrder: body.sort_order ?? body.sortOrder,
  width: body.width,
  height: body.height,
  fileSize: body.file_size ?? body.fileSize,
  mimeType: body.mime_type ?? body.mimeType,
});

const getMaterialData = (body) => ({
  name: body.name,
  slug: body.slug,
  description: body.description,
  imageUrl: body.image_url ?? body.imageUrl,
  isActive: body.is_active ?? body.isActive,
});

const getColorData = (body) => ({
  name: body.name,
  slug: body.slug,
  description: body.description,
  hexCode: body.hex_code ?? body.hexCode,
  isActive: body.is_active ?? body.isActive,
});

const get3DModelData = (body) => ({
  productId: body.product_id ?? body.productId,
  modelUrl: body.model_url ?? body.modelUrl,
  modelFormat: body.model_format ?? body.modelFormat,
  modelName: body.model_name ?? body.modelName,
  thumbnailUrl: body.thumbnail_url ?? body.thumbnailUrl,
  fileSize: body.file_size ?? body.fileSize,
  isPrimary: body.is_primary ?? body.isPrimary,
  isActive: body.is_active ?? body.isActive,
});

// PRODUCTS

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

export const createProduct = async (req, res) => {
  try {
    const data = getProductData(req.body);

    if (
      !data.name?.trim() ||
      !data.slug?.trim() ||
      !data.description?.trim() ||
      !getId(data.categoryId) ||
      data.price === undefined ||
      data.price === null ||
      Number(data.price) < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Name, slug, description, valid category and price are required.",
      });
    }

    const category = await Category.findById(getId(data.categoryId));

    if (!category) {
      return res.status(400).json({
        success: false,
        message: "Selected category does not exist.",
      });
    }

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

    if (data.categoryId !== undefined) {
      const categoryId = getId(data.categoryId);

      if (!categoryId || !(await Category.findById(categoryId))) {
        return res.status(400).json({
          success: false,
          message: "Selected category does not exist.",
        });
      }

      data.categoryId = categoryId;
    }

    const product = await Product.update(id, data);

    return res.status(200).json({
      success: true,
      message: "Product updated successfully.",
      product,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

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
        message: "Product not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Product deleted successfully.",
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// CATEGORIES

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

export const getCategoryBySlug = async (req, res) => {
  try {
    const slug = req.params.slug?.trim();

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

export const createCategory = async (req, res) => {
  try {
    const { name, slug, description, image } = req.body;

    if (!name?.trim() || !slug?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Category name and slug are required.",
      });
    }

    const category = await Category.create({
      name,
      slug,
      description,
      image,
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

    const category = await Category.update(id, req.body);

    return res.status(200).json({
      success: true,
      message: "Category updated successfully.",
      category,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

export const deleteCategory = async (req, res) => {
  try {
    const id = getId(req.params.id);

    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Invalid category ID.",
      });
    }

    const category = await Category.delete(id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Category deleted successfully.",
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// PRODUCT VARIANTS

export const getProductVariants = async (req, res) => {
  try {
    const productId = getId(req.params.productId);

    if (!productId) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID.",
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

export const createProductVariant = async (req, res) => {
  try {
    const productId = getId(req.params.productId);

    if (!productId || !(await Product.findById(productId))) {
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

export const updateProductVariant = async (req, res) => {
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

export const deleteProductVariant = async (req, res) => {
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

// PRODUCT IMAGES

export const getProductImages = async (req, res) => {
  try {
    const productId = getId(req.params.productId);

    if (!productId) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID.",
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

    if (!productId || !(await Product.findById(productId))) {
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

// MATERIALS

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

// COLORS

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

// 3D MODELS

export const getProduct3DModels = async (req, res) => {
  try {
    const productId = getId(req.params.productId);

    if (!productId) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID.",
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

    if (!productId || !(await Product.findById(productId))) {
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

// REVIEWS

export const getProductReviews = async (req, res) => {
  try {
    const productId = getId(req.params.productId);

    if (!productId) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID.",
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

    if (!productId || !(await Product.findById(productId))) {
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

    if (!userId || existing.user_id !== userId) {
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

    const review = await Review.update(id, {
      rating: rating === undefined ? undefined : Number(rating),
      comment: comment?.trim(),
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

    if (!userId || existing.user_id !== userId) {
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