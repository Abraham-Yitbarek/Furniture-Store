
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  CreditCard,
  MapPin,
  Package,
  ShieldCheck,
  ShoppingBag,
  Truck,
  User,
  AlertCircle,
  LoaderCircle,
} from "lucide-react";

import CustomerNavbar from "../components/layout/CustomerNavbar.jsx";
import Footer from "../components/layout/Footer.jsx";

import { getCart, clearCart } from "../services/cartApi.js";
import { createOrder } from "../services/orderApi.js";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const formatPrice = (price) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(Number(price || 0));

const imageUrl = (value) => {
  if (!value || typeof value !== "string") return "";

  const trimmed = value.trim();

  if (
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://")
  ) {
    return trimmed;
  }

  return `${API_URL.replace("/api", "")}${
    trimmed.startsWith("/") ? trimmed : `/${trimmed}`
  }`;
};

const getImage = (item) => {
  const product = item.product || {};

  let image =
    item.image ||
    item.product_image ||
    item.image_url ||
    product.image ||
    product.image_url ||
    product.images?.[0] ||
    "";

  if (Array.isArray(image)) {
    image = image[0];
  }

  if (typeof image === "object" && image !== null) {
    image =
      image.url ||
      image.secure_url ||
      image.image_url ||
      image.src ||
      image.path ||
      "";
  }

  if (typeof image === "string" && image.startsWith("[")) {
    try {
      const parsed = JSON.parse(image);
      image = Array.isArray(parsed) ? parsed[0] : image;
    } catch {
      // Keep original image value.
    }
  }

  if (typeof image === "object" && image !== null) {
    image =
      image.url ||
      image.secure_url ||
      image.image_url ||
      image.src ||
      image.path ||
      "";
  }

  return imageUrl(image);
};

const getProductId = (item) =>
  item.product_id ||
  item.productId ||
  item.product?.id ||
  item.variant?.product_id ||
  item.variant?.productId;

const getProductName = (item) =>
  item.name ||
  item.product_name ||
  item.product?.name ||
  item.variant?.name ||
  "Furniture Item";

const getProductPrice = (item) =>
  Number(
    item.unit_price ??
      item.price ??
      item.product?.discount_price ??
      item.product?.discountPrice ??
      item.product?.price ??
      0
  );

const getQuantity = (item) =>
  Number(item.quantity ?? item.qty ?? 1);

const initialAddress = {
  fullName: "",
  phone: "",
  line1: "",
  line2: "",
  city: "",
  region: "",
  postalCode: "",
  country: "Ethiopia",
};

const Checkout = () => {
  const [cart, setCart] = useState({ items: [] });
  const [loading, setLoading] = useState(true);
  const [placingOrder, setPlacingOrder] = useState(false);
  const [error, setError] = useState("");
  const [orderSuccess, setOrderSuccess] = useState(null);

  const [shippingAddress, setShippingAddress] =
    useState(initialAddress);

  const [paymentMethod, setPaymentMethod] =
    useState("Cash on Delivery");

  useEffect(() => {
    const loadCheckoutCart = async () => {
      try {
        setLoading(true);

        const response = await getCart();

        setCart(
          response?.cart ||
            response ||
            { items: [] }
        );
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to load your shopping cart."
        );
      } finally {
        setLoading(false);
      }
    };

    loadCheckoutCart();
  }, []);

  const items = cart?.items || [];

  const subtotal = useMemo(
    () =>
      items.reduce(
        (total, item) =>
          total + getProductPrice(item) * getQuantity(item),
        0
      ),
    [items]
  );

  // Shipping and tax are currently free.
  // You can connect your actual shipping and tax rules later.
  const shippingPrice = 0;
  const taxPrice = 0;

  const totalPrice =
    subtotal + shippingPrice + taxPrice;

  const handleAddressChange = (event) => {
    const { name, value } = event.target;

    setShippingAddress((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handlePlaceOrder = async (event) => {
    event.preventDefault();

    setError("");

    if (items.length === 0) {
      setError("Your shopping cart is empty.");
      return;
    }

    const orderItems = items.map((item) => ({
      productId: getProductId(item),
      name: getProductName(item),
      image: getImage(item),
      price: getProductPrice(item),
      qty: getQuantity(item),
    }));

    const invalidItem = orderItems.some(
      (item) =>
        !item.productId ||
        !item.name ||
        item.price < 0 ||
        item.qty < 1
    );

    if (invalidItem) {
      setError(
        "Some cart items have missing or invalid product information. Please review your cart."
      );
      return;
    }

    try {
      setPlacingOrder(true);

      const orderData = {
        items: orderItems,
        shippingAddress,
        paymentMethod,
        itemsPrice: subtotal,
        shippingPrice,
        taxPrice,
        totalPrice,
      };

      const createdOrder = await createOrder(orderData);

      setOrderSuccess(createdOrder);

      // Clear the cart after the order has been created.
      try {
        await clearCart();
        setCart({ items: [] });
      } catch (clearError) {
        console.error(
          "Order created, but cart could not be cleared:",
          clearError
        );
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "We could not place your order. Please try again."
      );
    } finally {
      setPlacingOrder(false);
    }
  };

  const orderId =
    orderSuccess?.id ||
    orderSuccess?.order?.id ||
    orderSuccess?.order_id;

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8F5EF]">
        <CustomerNavbar />

        <main className="mx-auto flex min-h-[60vh] max-w-7xl items-center justify-center px-5">
          <div className="text-center">
            <LoaderCircle
              className="mx-auto animate-spin text-[#8B5E3C]"
              size={38}
            />
            <p className="mt-4 text-sm font-medium text-[#75685D]">
              Preparing your checkout...
            </p>
          </div>
        </main>

        <Footer />
      </div>
    );
  }

  if (orderSuccess) {
    return (
      <div className="min-h-screen bg-[#F8F5EF]">
        <CustomerNavbar />

        <main className="mx-auto flex min-h-[70vh] max-w-4xl items-center justify-center px-5 py-16">
          <div className="w-full rounded-3xl border border-[#EAE5DE] bg-white px-6 py-12 text-center shadow-sm sm:px-12">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#F0E9DF] text-[#8B5E3C]">
              <CheckCircle2 size={40} />
            </div>

            <p className="mt-7 text-[11px] font-bold uppercase tracking-[0.25em] text-[#A17C50]">
              Order Confirmed
            </p>

            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-[#211B16] sm:text-4xl">
              Thank you for shopping with Fernwood.
            </h1>

            <p className="mx-auto mt-4 max-w-lg text-sm leading-7 text-[#81756A]">
              Your order has been successfully placed. We appreciate
              your trust in Fernwood and will prepare your furniture
              for delivery.
            </p>

            {orderId && (
              <div className="mx-auto mt-8 max-w-sm rounded-2xl bg-[#F8F5EF] p-5">
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#A17C50]">
                  Order Number
                </p>
                <p className="mt-2 text-2xl font-semibold text-[#211B16]">
                  #{orderId}
                </p>
              </div>
            )}

            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Link
                to="/products"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#8B5E3C] px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-[#71492F]"
              >
                Continue Shopping
                <ArrowRight size={16} />
              </Link>

              <Link
                to="/"
                className="inline-flex items-center justify-center rounded-full border border-[#EAE5DE] px-7 py-3.5 text-sm font-semibold text-[#51453B] transition hover:bg-[#F8F5EF]"
              >
                Back to Home
              </Link>
            </div>
          </div>
        </main>

        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F5EF]">
      <CustomerNavbar />

      <main className="mx-auto max-w-[1400px] px-5 py-10 sm:px-8 lg:px-12 lg:py-14">
        {/* Page Header */}
        <div className="relative mb-10 overflow-hidden rounded-3xl border border-[#EAE5DE] bg-white p-6 shadow-sm sm:p-9">
          <div className="pointer-events-none absolute -right-16 -top-28 h-72 w-72 rounded-full border border-[#EAE5DE]" />
          <div className="pointer-events-none absolute -right-6 -top-20 h-52 w-52 rounded-full border border-[#EAE5DE]" />

          <div className="relative">
            <Link
              to="/cart"
              className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-[#8B5E3C] transition hover:gap-3"
            >
              <ArrowLeft size={16} />
              Back to Cart
            </Link>

            <div className="flex flex-col justify-between gap-7 lg:flex-row lg:items-end">
              <div className="max-w-2xl">
                <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-[#F8F5EF] px-3 py-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[#A17C50]">
                  <ShoppingBag size={14} />
                  Fernwood Checkout
                </div>

                <h1 className="text-4xl font-semibold tracking-tight text-[#211B16] sm:text-5xl">
                  Almost yours.
                </h1>

                <p className="mt-4 max-w-xl text-sm leading-7 text-[#81756A] sm:text-base">
                  Complete your delivery information and review
                  your order before making it official.
                </p>
              </div>

              <div className="grid min-w-0 grid-cols-2 gap-3 sm:min-w-[280px]">
                <div className="min-w-0 rounded-2xl bg-[#F8F5EF] p-4 sm:p-5">
                  <Package size={17} className="text-[#A17C50]" />
                  <p className="mt-3 text-[10px] font-bold uppercase tracking-[0.13em] text-[#968A7D]">
                    Items
                  </p>
                  <p className="mt-1 text-2xl font-semibold text-[#211B16]">
                    {items.reduce(
                      (sum, item) => sum + getQuantity(item),
                      0
                    )}
                  </p>
                </div>

                <div className="min-w-0 rounded-2xl bg-[#F8F5EF] p-4 sm:p-5">
                  <ShoppingBag
                    size={17}
                    className="text-[#A17C50]"
                  />
                  <p className="mt-3 text-[10px] font-bold uppercase tracking-[0.13em] text-[#968A7D]">
                    Order Total
                  </p>
                  <p className="mt-1 break-words text-lg font-semibold leading-tight text-[#211B16] sm:text-xl">
                    {formatPrice(totalPrice)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {error && (
          <div className="mb-7 flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle
              size={19}
              className="mt-0.5 shrink-0"
            />
            <p>{error}</p>
          </div>
        )}

        {items.length === 0 ? (
          <div className="rounded-3xl border border-[#EAE5DE] bg-white px-6 py-16 text-center shadow-sm">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#F8F5EF] text-[#A17C50]">
              <ShoppingBag size={34} />
            </div>

            <h2 className="mt-6 text-2xl font-semibold text-[#211B16]">
              Your cart is empty.
            </h2>

            <p className="mt-3 text-sm text-[#81756A]">
              Add some furniture to your bag before checking out.
            </p>

            <Link
              to="/products"
              className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#8B5E3C] px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-[#71492F]"
            >
              Explore Furniture
              <ArrowRight size={16} />
            </Link>
          </div>
        ) : (
          <form onSubmit={handlePlaceOrder}>
            <div className="grid items-start gap-7 lg:grid-cols-[minmax(0,1fr)_390px]">
              {/* Checkout Form */}
              <div className="space-y-6">
                {/* Shipping Details */}
                <section className="overflow-hidden rounded-3xl border border-[#EAE5DE] bg-white shadow-sm">
                  <div className="border-b border-[#EEE9E2] px-6 py-6 sm:px-8">
                    <div className="flex items-center gap-4">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F8F5EF] text-[#8B5E3C]">
                        <MapPin size={20} />
                      </div>

                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#A17C50]">
                          Step 01
                        </p>
                        <h2 className="mt-1 text-xl font-semibold text-[#211B16]">
                          Delivery Information
                        </h2>
                      </div>
                    </div>

                    <p className="mt-4 text-sm leading-6 text-[#81756A]">
                      Tell us where your furniture should be delivered.
                    </p>
                  </div>

                  <div className="grid gap-5 p-6 sm:grid-cols-2 sm:p-8">
                    <div className="sm:col-span-2">
                      <label className="mb-2 block text-xs font-bold text-[#51453B]">
                        Full Name *
                      </label>
                      <div className="relative">
                        <User
                          size={17}
                          className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A89B8E]"
                        />
                        <input
                          type="text"
                          name="fullName"
                          value={shippingAddress.fullName}
                          onChange={handleAddressChange}
                          required
                          placeholder="Enter your full name"
                          className="w-full rounded-xl border border-[#EAE5DE] bg-[#FDFCFA] py-3.5 pl-11 pr-4 text-sm text-[#211B16] outline-none transition placeholder:text-[#B2A69A] focus:border-[#A17C50] focus:ring-2 focus:ring-[#A17C50]/10"
                        />
                      </div>
                    </div>

                    <div className="sm:col-span-2">
                      <label className="mb-2 block text-xs font-bold text-[#51453B]">
                        Phone Number *
                      </label>
                      <input
                        type="tel"
                        name="phone"
                        value={shippingAddress.phone}
                        onChange={handleAddressChange}
                        required
                        placeholder="Enter your phone number"
                        className="w-full rounded-xl border border-[#EAE5DE] bg-[#FDFCFA] px-4 py-3.5 text-sm text-[#211B16] outline-none transition placeholder:text-[#B2A69A] focus:border-[#A17C50] focus:ring-2 focus:ring-[#A17C50]/10"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="mb-2 block text-xs font-bold text-[#51453B]">
                        Address Line 1 *
                      </label>
                      <input
                        type="text"
                        name="line1"
                        value={shippingAddress.line1}
                        onChange={handleAddressChange}
                        required
                        placeholder="House number, street name"
                        className="w-full rounded-xl border border-[#EAE5DE] bg-[#FDFCFA] px-4 py-3.5 text-sm text-[#211B16] outline-none transition placeholder:text-[#B2A69A] focus:border-[#A17C50] focus:ring-2 focus:ring-[#A17C50]/10"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="mb-2 block text-xs font-bold text-[#51453B]">
                        Address Line 2
                      </label>
                      <input
                        type="text"
                        name="line2"
                        value={shippingAddress.line2}
                        onChange={handleAddressChange}
                        placeholder="Apartment, floor, landmark (optional)"
                        className="w-full rounded-xl border border-[#EAE5DE] bg-[#FDFCFA] px-4 py-3.5 text-sm text-[#211B16] outline-none transition placeholder:text-[#B2A69A] focus:border-[#A17C50] focus:ring-2 focus:ring-[#A17C50]/10"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-xs font-bold text-[#51453B]">
                        City *
                      </label>
                      <input
                        type="text"
                        name="city"
                        value={shippingAddress.city}
                        onChange={handleAddressChange}
                        required
                        placeholder="City"
                        className="w-full rounded-xl border border-[#EAE5DE] bg-[#FDFCFA] px-4 py-3.5 text-sm text-[#211B16] outline-none transition placeholder:text-[#B2A69A] focus:border-[#A17C50] focus:ring-2 focus:ring-[#A17C50]/10"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-xs font-bold text-[#51453B]">
                        Region / State
                      </label>
                      <input
                        type="text"
                        name="region"
                        value={shippingAddress.region}
                        onChange={handleAddressChange}
                        placeholder="Region"
                        className="w-full rounded-xl border border-[#EAE5DE] bg-[#FDFCFA] px-4 py-3.5 text-sm text-[#211B16] outline-none transition placeholder:text-[#B2A69A] focus:border-[#A17C50] focus:ring-2 focus:ring-[#A17C50]/10"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-xs font-bold text-[#51453B]">
                        Postal Code
                      </label>
                      <input
                        type="text"
                        name="postalCode"
                        value={shippingAddress.postalCode}
                        onChange={handleAddressChange}
                        placeholder="Postal code (optional)"
                        className="w-full rounded-xl border border-[#EAE5DE] bg-[#FDFCFA] px-4 py-3.5 text-sm text-[#211B16] outline-none transition placeholder:text-[#B2A69A] focus:border-[#A17C50] focus:ring-2 focus:ring-[#A17C50]/10"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-xs font-bold text-[#51453B]">
                        Country *
                      </label>
                      <input
                        type="text"
                        name="country"
                        value={shippingAddress.country}
                        onChange={handleAddressChange}
                        required
                        className="w-full rounded-xl border border-[#EAE5DE] bg-[#FDFCFA] px-4 py-3.5 text-sm text-[#211B16] outline-none transition focus:border-[#A17C50] focus:ring-2 focus:ring-[#A17C50]/10"
                      />
                    </div>
                  </div>
                </section>

                {/* Payment Method */}
                <section className="overflow-hidden rounded-3xl border border-[#EAE5DE] bg-white shadow-sm">
                  <div className="border-b border-[#EEE9E2] px-6 py-6 sm:px-8">
                    <div className="flex items-center gap-4">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F8F5EF] text-[#8B5E3C]">
                        <CreditCard size={20} />
                      </div>

                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#A17C50]">
                          Step 02
                        </p>
                        <h2 className="mt-1 text-xl font-semibold text-[#211B16]">
                          Payment Method
                        </h2>
                      </div>
                    </div>
                  </div>

                  <div className="p-6 sm:p-8">
                    <label className="flex cursor-pointer items-center gap-4 rounded-2xl border-2 border-[#A17C50] bg-[#F8F5EF] p-5">
                      <input
                        type="radio"
                        name="paymentMethod"
                        value="Cash on Delivery"
                        checked={
                          paymentMethod === "Cash on Delivery"
                        }
                        onChange={(event) =>
                          setPaymentMethod(event.target.value)
                        }
                        className="h-4 w-4 accent-[#8B5E3C]"
                      />

                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-[#8B5E3C]">
                        <Truck size={21} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-bold text-[#211B16]">
                          Cash on Delivery
                        </p>
                        <p className="mt-1 text-xs leading-5 text-[#81756A]">
                          Pay when your furniture arrives.
                        </p>
                      </div>

                      <CheckCircle2
                        size={20}
                        className="shrink-0 text-[#8B5E3C]"
                      />
                    </label>

                    <p className="mt-4 flex items-start gap-2 text-xs leading-5 text-[#968A7D]">
                      <ShieldCheck
                        size={16}
                        className="mt-0.5 shrink-0 text-[#A17C50]"
                      />
                      Your order will be placed with Cash on Delivery.
                      Online payment options can be added when a payment
                      provider is connected.
                    </p>
                  </div>
                </section>
              </div>

              {/* Order Summary */}
              <aside className="lg:sticky lg:top-6">
                <div className="overflow-hidden rounded-3xl border border-[#EAE5DE] bg-white shadow-sm">
                  <div className="bg-[#211B16] p-6 text-white sm:p-7">
                    <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#C7A27D]">
                      Your Order
                    </p>

                    <h2 className="mt-2 text-2xl font-semibold">
                      Order Summary
                    </h2>

                    <p className="mt-2 text-xs leading-5 text-white/60">
                      A final look at the pieces you've chosen.
                    </p>

                    <div className="mt-6 border-t border-white/15 pt-5">
                      <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-white/55">
                        Total Amount
                      </p>

                      <p className="mt-2 break-words text-3xl font-semibold tracking-tight sm:text-4xl">
                        {formatPrice(totalPrice)}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-5 p-6 sm:p-7">
                    <div className="space-y-4">
                      {items.map((item, index) => {
                        const image = getImage(item);
                        const name = getProductName(item);
                        const quantity = getQuantity(item);
                        const price = getProductPrice(item);

                        return (
                          <div
                            key={
                              item.id ||
                              item.cart_item_id ||
                              `${getProductId(item)}-${index}`
                            }
                            className="flex min-w-0 gap-3"
                          >
                            <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-[#F8F5EF]">
                              {image ? (
                                <img
                                  src={image}
                                  alt={name}
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <div className="flex h-full items-center justify-center text-[#A17C50]">
                                  <Package size={22} />
                                </div>
                              )}

                              <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#8B5E3C] px-1 text-[9px] font-bold text-white">
                                {quantity}
                              </span>
                            </div>

                            <div className="min-w-0 flex-1">
                              <p className="line-clamp-2 text-sm font-semibold leading-5 text-[#211B16]">
                                {name}
                              </p>
                              <p className="mt-1 text-xs text-[#968A7D]">
                                Qty: {quantity}
                              </p>
                            </div>

                            <p className="shrink-0 text-right text-sm font-semibold tabular-nums text-[#51453B]">
                              {formatPrice(price * quantity)}
                            </p>
                          </div>
                        );
                      })}
                    </div>

                    <div className="border-t border-[#EEE9E2] pt-5">
                      <div className="flex justify-between gap-3 text-sm">
                        <span className="text-[#81756A]">
                          Subtotal
                        </span>
                        <span className="font-semibold tabular-nums text-[#211B16]">
                          {formatPrice(subtotal)}
                        </span>
                      </div>

                      <div className="mt-4 flex justify-between gap-3 text-sm">
                        <span className="text-[#81756A]">
                          Shipping
                        </span>
                        <span className="font-semibold text-[#8B5E3C]">
                          {shippingPrice === 0
                            ? "Free"
                            : formatPrice(shippingPrice)}
                        </span>
                      </div>

                      <div className="mt-4 flex justify-between gap-3 text-sm">
                        <span className="text-[#81756A]">
                          Tax
                        </span>
                        <span className="font-semibold tabular-nums text-[#211B16]">
                          {formatPrice(taxPrice)}
                        </span>
                      </div>
                    </div>

                    <div className="flex justify-between gap-3 border-t border-[#EEE9E2] pt-5">
                      <span className="font-semibold text-[#211B16]">
                        Total
                      </span>
                      <span className="break-words text-xl font-semibold tabular-nums text-[#8B5E3C]">
                        {formatPrice(totalPrice)}
                      </span>
                    </div>

                    <button
                      type="submit"
                      disabled={placingOrder || items.length === 0}
                      className="flex w-full items-center justify-center gap-3 rounded-full bg-[#8B5E3C] px-6 py-4 text-sm font-bold text-white shadow-sm transition hover:bg-[#71492F] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {placingOrder ? (
                        <>
                          <LoaderCircle
                            size={18}
                            className="animate-spin"
                          />
                          Placing Order...
                        </>
                      ) : (
                        <>
                          Place Order
                          <ArrowRight size={17} />
                        </>
                      )}
                    </button>

                    <div className="space-y-3 border-t border-[#EEE9E2] pt-5">
                      <div className="flex items-center gap-3 text-xs text-[#81756A]">
                        <ShieldCheck
                          size={16}
                          className="shrink-0 text-[#A17C50]"
                        />
                        Secure order processing
                      </div>

                      <div className="flex items-center gap-3 text-xs text-[#81756A]">
                        <Truck
                          size={16}
                          className="shrink-0 text-[#A17C50]"
                        />
                        Delivery information included
                      </div>

                      <div className="flex items-center gap-3 text-xs text-[#81756A]">
                        <Package
                          size={16}
                          className="shrink-0 text-[#A17C50]"
                        />
                        Carefully prepared furniture
                      </div>
                    </div>

                    <p className="text-center text-[10px] leading-5 text-[#A89B8E]">
                      By placing your order, you confirm that your
                      delivery information is correct.
                    </p>
                  </div>
                </div>
              </aside>
            </div>
          </form>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default Checkout;