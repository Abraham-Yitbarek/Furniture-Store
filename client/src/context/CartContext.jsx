
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  getCart,
  addToCart as addCartItem,
  updateCartItem,
  removeCartItem,
  clearCart as clearCartApi,
} from "../services/cartApi";

import { useAuth } from "./AuthContext";

const CartContext = createContext(null);
const CART_STORAGE_KEY = "fernwood_cart";

const loadCartFromStorage = () => {
  try {
    const storedCart = localStorage.getItem(CART_STORAGE_KEY);

    if (!storedCart) return [];

    const parsedCart = JSON.parse(storedCart);

    return Array.isArray(parsedCart) ? parsedCart : [];
  } catch (error) {
    console.error("Failed to load cart:", error);
    localStorage.removeItem(CART_STORAGE_KEY);
    return [];
  }
};

const saveCartToStorage = (items) => {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  } catch (error) {
    console.error("Failed to save cart:", error);
  }
};

const normalizeCartItems = (items) => {
  return items.map((item) => ({
    id: item.id,
    product_id: item.product_id ?? item.productId,
    variant_id:
      item.product_variant_id ??
      item.variant_id ??
      item.variantId,
    name: item.product_name ?? item.name ?? "Unnamed Product",
    variant_name: item.variant_name ?? item.variantName ?? null,
    sku: item.sku ?? null,
    price: Number(item.unit_price ?? item.price ?? 0),
    quantity: Number(item.quantity || 1),
    image: item.image_url ?? item.image ?? null,
    color: item.color ?? null,
    material: item.material ?? null,
    size: item.size ?? null,
    width: item.width ?? null,
    height: item.height ?? null,
    depth: item.depth ?? null,
    dimension_unit: item.dimension_unit ?? null,
  }));
};

export const CartProvider = ({ children }) => {
  const { user } = useAuth();

  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const refreshServerCart = async () => {
    const response = await getCart();

    const serverItems =
      response.data?.cart?.items ??
      response.data?.items ??
      [];

    const normalizedItems = normalizeCartItems(serverItems);

    setCartItems(normalizedItems);

    return normalizedItems;
  };

  useEffect(() => {
    const loadCart = async () => {
      setLoading(true);

      try {
        if (!user) {
          setCartItems(loadCartFromStorage());
          return;
        }

        await refreshServerCart();
      } catch (error) {
        console.error("Failed to load cart:", error);
        setCartItems([]);
      } finally {
        setLoading(false);
      }
    };

    loadCart();
  }, [user]);

  useEffect(() => {
    if (!loading && !user) {
      saveCartToStorage(cartItems);
    }
  }, [cartItems, loading, user]);

  const addToCart = async (product, quantity = 1, variant = null) => {
    if (!product) {
      throw new Error("Product information is missing.");
    }

    const productId = product.id;

    const variantId =
      variant?.id ??
      product.variant_id ??
      product.product_variant_id ??
      null;

    const price = Number(
      variant?.discount_price ??
      variant?.price ??
      product.discount_price ??
      product.price ??
      0
    );

    const itemQuantity = Number(quantity);

    if (!Number.isInteger(itemQuantity) || itemQuantity < 1) {
      throw new Error("Please select a valid quantity.");
    }

    if (user) {
      try {
        if (!variantId) {
          throw new Error("Please select a product variant.");
        }

        await addCartItem({
          product_variant_id: Number(variantId),
          quantity: itemQuantity,
          unit_price: price,
        });

        await refreshServerCart();

        window.dispatchEvent(new Event("fernwood:cart-updated"));
      } catch (error) {
        console.error("Failed to add item to server cart:", error);
        throw error;
      }

      return;
    }

    setCartItems((currentItems) => {
      const existingItem = currentItems.find(
        (item) =>
          String(item.product_id) === String(productId) &&
          String(item.variant_id || "") === String(variantId || "")
      );

      if (existingItem) {
        return currentItems.map((item) =>
          item.id === existingItem.id
            ? {
                ...item,
                quantity: Number(item.quantity || 0) + itemQuantity,
              }
            : item
        );
      }

      const newItem = {
        id: `${productId}-${variantId || "default"}-${Date.now()}`,
        product_id: productId,
        variant_id: variantId,
        name: product.name || product.title || "Unnamed Product",
        variant_name: variant?.name || null,
        sku: variant?.sku || product.sku || null,
        price,
        quantity: itemQuantity,
        image:
          variant?.image_url ||
          product.image_url ||
          product.image ||
          product.images?.[0]?.image_url ||
          product.images?.[0]?.url ||
          null,
        color: variant?.color || product.color || null,
        material: variant?.material || product.material || null,
        size: variant?.size || product.size || null,
        width: variant?.width || product.width || null,
        height: variant?.height || product.height || null,
        depth: variant?.depth || product.depth || null,
        dimension_unit:
          variant?.dimension_unit ||
          product.dimension_unit ||
          null,
      };

      return [...currentItems, newItem];
    });

    window.dispatchEvent(new Event("fernwood:cart-updated"));
  };

  const updateQuantity = async (itemId, quantity) => {
    const newQuantity = Number(quantity);

    if (!Number.isInteger(newQuantity)) return;

    if (newQuantity <= 0) {
      await removeFromCart(itemId);
      return;
    }

    if (user) {
      try {
        await updateCartItem(itemId, { quantity: newQuantity });
        await refreshServerCart();
        window.dispatchEvent(new Event("fernwood:cart-updated"));
      } catch (error) {
        console.error("Failed to update cart item:", error);
        throw error;
      }

      return;
    }

    setCartItems((currentItems) =>
      currentItems.map((item) =>
        String(item.id) === String(itemId)
          ? { ...item, quantity: newQuantity }
          : item
      )
    );

    window.dispatchEvent(new Event("fernwood:cart-updated"));
  };

  const increaseQuantity = async (itemId) => {
    const item = cartItems.find(
      (item) => String(item.id) === String(itemId)
    );

    if (item) {
      await updateQuantity(itemId, Number(item.quantity) + 1);
    }
  };

  const decreaseQuantity = async (itemId) => {
    const item = cartItems.find(
      (item) => String(item.id) === String(itemId)
    );

    if (item) {
      await updateQuantity(itemId, Number(item.quantity) - 1);
    }
  };

  const removeFromCart = async (itemId) => {
    if (user) {
      try {
        await removeCartItem(itemId);
        await refreshServerCart();
        window.dispatchEvent(new Event("fernwood:cart-updated"));
      } catch (error) {
        console.error("Failed to remove cart item:", error);
        throw error;
      }

      return;
    }

    setCartItems((currentItems) =>
      currentItems.filter(
        (item) => String(item.id) !== String(itemId)
      )
    );

    window.dispatchEvent(new Event("fernwood:cart-updated"));
  };

  const clearCart = async () => {
    if (user) {
      try {
        await clearCartApi();
        await refreshServerCart();
        window.dispatchEvent(new Event("fernwood:cart-updated"));
      } catch (error) {
        console.error("Failed to clear server cart:", error);
        throw error;
      }

      return;
    }

    setCartItems([]);
    localStorage.removeItem(CART_STORAGE_KEY);

    window.dispatchEvent(new Event("fernwood:cart-updated"));
  };

  const cartCount = useMemo(
    () => cartItems.reduce(
      (total, item) => total + Number(item.quantity || 0),
      0
    ),
    [cartItems]
  );

  const subtotal = useMemo(
    () => cartItems.reduce(
      (total, item) =>
        total + Number(item.price || 0) * Number(item.quantity || 0),
      0
    ),
    [cartItems]
  );

  const shippingCost = useMemo(() => {
    if (cartItems.length === 0) return 0;
    return subtotal >= 5000 ? 0 : 300;
  }, [cartItems.length, subtotal]);

  const total = useMemo(
    () => subtotal + shippingCost,
    [subtotal, shippingCost]
  );

  const value = {
    cartItems,
    cartCount,
    subtotal,
    shippingCost,
    total,
    loading,
    addToCart,
    updateQuantity,
    increaseQuantity,
    decreaseQuantity,
    removeFromCart,
    clearCart,
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCart must be used inside a CartProvider.");
  }

  return context;
};

export default CartContext;