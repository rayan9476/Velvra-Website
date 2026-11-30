import { NextResponse } from "next/server";
import { z } from "zod";
import db from "@/app/lib/db";
import { getUserFromToken } from "@/app/lib/auth";
import { sendOrderConfirmationEmail } from "@/app/lib/email";
import { sharedShippingSchema } from "@/lib/v2/shippingRules";

const shippingSchema = sharedShippingSchema;

const deliveryMethodSchema = z.enum(["standard", "express", "pickup"]);

export async function POST(request) {
  try {
    // Check if user is logged in
    const result = await getUserFromToken();

    if (result.error) {
      return NextResponse.json(
        { message: "Unauthorized please login first" },
        { status: 401 },
      );
    }

    const body = await request.json();
    const paymentMethod = body.paymentMethod || "cashondelivery";

    if (!["cashondelivery", "cod", "card", "jazzcash", "stripe"].includes(paymentMethod)) {
      return NextResponse.json(
        { message: "Invalid payment method" },
        { status: 400 },
      );
    }

    // Optional deliveryMethod validation
    let validatedDeliveryMethod = null;
    if (body.deliveryMethod !== undefined && body.deliveryMethod !== null && body.deliveryMethod !== "") {
      const dmResult = deliveryMethodSchema.safeParse(body.deliveryMethod);
      if (!dmResult.success) {
        return NextResponse.json(
          { message: "Invalid delivery method: must be 'standard', 'express', or 'pickup'" },
          { status: 400 },
        );
      }
      validatedDeliveryMethod = dmResult.data;
    }

    // Optional shipping validation
    let validatedShipping = null;
    if (body.shipping !== undefined && body.shipping !== null) {
      if (typeof body.shipping !== "object" || Array.isArray(body.shipping)) {
        return NextResponse.json(
          { message: "Invalid shipping details" },
          { status: 400 },
        );
      }
      const shipResult = shippingSchema.safeParse(body.shipping);
      if (!shipResult.success) {
        const errorMessages = shipResult.error.issues.map((i) => i.message);
        return NextResponse.json(
          {
            message: `Invalid shipping details: ${errorMessages.join(", ")}`,
            errors: errorMessages,
          },
          { status: 400 },
        );
      }
      validatedShipping = shipResult.data;
    }

    const userId = result.id;

    // get user cart items from db
    const [cartItems] = await db.query(
      `SELECT 
        cart.quantity,
        cart.size,
        cart.color,
        products.id as product_id,
        products.name,
        products.price,
        products.stock
      FROM cart
      JOIN products ON cart.product_id = products.id
      WHERE cart.user_id = ?`,
      [userId],
    );

    let itemsToOrder = cartItems;
    if (itemsToOrder.length === 0 && Array.isArray(body.items) && body.items.length > 0) {
      itemsToOrder = body.items.map((it) => ({
        product_id: it.product_id || it.id,
        name: it.name,
        price: Number(it.price) || 0,
        quantity: Number(it.qty || it.quantity) || 1,
        size: it.size || "M",
        color: it.color || "#111111",
        stock: 999,
      }));
    }

    // check if cart is empty
    if (itemsToOrder.length === 0) {
      return NextResponse.json(
        { message: "Your cart is empty" },
        { status: 400 },
      );
    }

    // check stock
    for (const item of itemsToOrder) {
      if (item.stock != null && item.stock < item.quantity) {
        return NextResponse.json(
          { message: `Not enough stock for product ${item.name || item.product_id}` },
          { status: 400 },
        );
      }
    }

    // calculate total price
    const totalPrice = itemsToOrder.reduce((sum, item) => {
      return sum + Number(item.price) * Number(item.quantity);
    }, 0);

    const tax = totalPrice * 0.17; // 17% GST
    const finalTotal = totalPrice + tax;

    const initialStatus =
      paymentMethod === "cashondelivery" || paymentMethod === "cod"
        ? "pending"
        : "processing";

    // create order with new nullable address and delivery columns
    const [newOrder] = await db.query(
      `INSERT INTO orders (
        user_id,
        total_price,
        tax,
        final_total,
        payment_method,
        status,
        contact_phone,
        shipping_name,
        shipping_phone,
        shipping_address,
        shipping_city,
        shipping_postal_code,
        delivery_method
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        userId,
        totalPrice.toFixed(2),
        tax.toFixed(2),
        finalTotal.toFixed(2),
        paymentMethod,
        initialStatus,
        validatedShipping ? validatedShipping.contactPhone : null,
        validatedShipping ? validatedShipping.name : null,
        validatedShipping ? validatedShipping.phone : null,
        validatedShipping ? validatedShipping.address : null,
        validatedShipping ? validatedShipping.city : null,
        validatedShipping && validatedShipping.postalCode ? validatedShipping.postalCode : null,
        validatedDeliveryMethod || null,
      ],
    );

    const orderId = newOrder.insertId;

    // generate order number using date and id
    const date = new Date();
    const dateStr =
      date.getFullYear().toString() +
      String(date.getMonth() + 1).padStart(2, "0") +
      String(date.getDate()).padStart(2, "0");

    const orderNumber = `VLV-${dateStr}-${String(orderId).padStart(5, "0")}`;

    // save order number in database
    await db.query("UPDATE orders SET order_number = ? WHERE id = ?", [
      orderNumber,
      orderId,
    ]);

    // insert order items
    for (const item of itemsToOrder) {
      await db.query(
        "INSERT INTO order_items (order_id, product_id, quantity, price, size, color) VALUES (?, ?, ?, ?, ?, ?)",
        [
          orderId,
          item.product_id,
          item.quantity,
          item.price,
          item.size || "M",
          item.color || "#111111",
        ],
      );

      // reduce stock if product exists
      try {
        await db.query("UPDATE products SET stock = stock - ? WHERE id = ?", [
          item.quantity,
          item.product_id,
        ]);
      } catch {}
    }

    // clear cart after order placed
    await db.query("DELETE FROM cart WHERE user_id = ?", [userId]);

    // get user email & send email if possible
    try {
      const [users] = await db.query(
        "SELECT email, name FROM users WHERE id = ?",
        [userId],
      );
      if (users && users[0]?.email) {
        await sendOrderConfirmationEmail(users[0].email, {
          orderId,
          orderNumber,
          totalPrice: totalPrice.toFixed(2),
          tax: tax.toFixed(2),
          finalTotal: finalTotal.toFixed(2),
          paymentMethod,
          items: itemsToOrder,
        });
      }
    } catch {}

    const shippingResponse = validatedShipping
      ? {
          contactPhone: validatedShipping.contactPhone,
          name: validatedShipping.name,
          phone: validatedShipping.phone,
          address: validatedShipping.address,
          city: validatedShipping.city,
          postalCode: validatedShipping.postalCode || null,
        }
      : null;

    return NextResponse.json(
      {
        message: "Order placed successfully",
        orderId,
        orderNumber,
        totalPrice: totalPrice.toFixed(2),
        tax: tax.toFixed(2),
        finalTotal: finalTotal.toFixed(2),
        paymentMethod,
        status: initialStatus,
        items: itemsToOrder,
        shipping: shippingResponse,
        deliveryMethod: validatedDeliveryMethod || null,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Order error:", error);
    return NextResponse.json(
      { message: "Something went wrong" },
      { status: 500 },
    );
  }
}

export async function GET(request) {
  try {
    // Check if user is logged in
    const result = await getUserFromToken();

    if (result.error) {
      return NextResponse.json(
        { message: "Unauthorized please login first" },
        { status: 401 },
      );
    }

    const userId = result.id;
    const isAdmin = result.role === "admin";

    const { searchParams } = new URL(request.url);
    const statusFilter = searchParams.get("status");

    // query
    let query = `
      SELECT 
        orders.id,
        orders.order_number,
        orders.total_price,
        orders.tax,
        orders.final_total,
        orders.payment_method,
        orders.status,
        orders.created_at,
        orders.contact_phone,
        orders.shipping_name,
        orders.shipping_phone,
        orders.shipping_address,
        orders.shipping_city,
        orders.shipping_postal_code,
        orders.delivery_method
      FROM orders
      WHERE orders.user_id = ?`;

    const queryParams = [userId];

    if (statusFilter === "exclude_cancelled" && !isAdmin) {
      query += ` AND orders.status != 'cancelled'`;
    }

    query += ` ORDER BY orders.created_at DESC`;

    const [orders] = await db.query(query, queryParams);

    if (orders.length === 0) {
      return NextResponse.json({ orders: [], message: "No orders found" }, { status: 200 });
    }

    // get items and attach additive shipping/deliveryMethod fields for each order
    for (const order of orders) {
      const [orderItems] = await db.query(
        `SELECT
          order_items.quantity,
          order_items.price,
          order_items.size,
          order_items.color,
          products.name,
          products.image,
          products.category
        FROM order_items
        LEFT JOIN products ON order_items.product_id = products.id
        WHERE order_items.order_id = ?`,
        [order.id],
      );
      order.items = orderItems;

      const hasShipping = Boolean(
        order.contact_phone ||
        order.shipping_name ||
        order.shipping_phone ||
        order.shipping_address ||
        order.shipping_city ||
        order.shipping_postal_code
      );
      order.shipping = hasShipping
        ? {
            contactPhone: order.contact_phone || null,
            name: order.shipping_name || null,
            phone: order.shipping_phone || null,
            address: order.shipping_address || null,
            city: order.shipping_city || null,
            postalCode: order.shipping_postal_code || null,
          }
        : null;
      order.deliveryMethod = order.delivery_method || null;
    }

    return NextResponse.json(
      {
        orders,
        totalOrders: orders.length,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Order error:", error);
    return NextResponse.json(
      { message: "Something went wrong" },
      { status: 500 },
    );
  }
}
