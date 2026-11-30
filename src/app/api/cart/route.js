import { NextResponse } from "next/server";
import db from "@/app/lib/db";
import { getUserFromToken } from "@/app/lib/auth";

// get all cart items for logged in user with product details and total price logic start her
export async function GET() {
  try {
    // Check if user is logged in
    const result = await getUserFromToken();

    if (result.error) {
      return NextResponse.json(
        { message: "Unauthorized please login first" },
        { status: 401 },
      );
    }
    const decoded = result;

    // Get cart items with product details
    const [cartItems] = await db.query(
      `SELECT 
        cart.id,
        cart.quantity,
        cart.size,
        cart.color,
        products.id as product_id,
        products.name,
        products.price,
        products.image,
        products.category
      FROM cart
      JOIN products ON cart.product_id = products.id
      WHERE cart.user_id = ?`,
      [decoded.id],
    );

    // calculate total price
    const total = cartItems.reduce((sum, item) => {
      return sum + item.price * item.quantity;
    }, 0);

    return NextResponse.json(
      {
        cartItems,
        total: total.toFixed(2),
        itemCount: cartItems.length,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Cart error:", error);
    return NextResponse.json(
      { message: "Something went wrong" },
      { status: 500 },
    );
  }
}
// get all cart items for logged in user with product details and total price logic start her

//  add item to cart if already exists then update quantity logic start here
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

    const userId = result.id;

    // get productId, quantity, size, color
    const { productId, quantity, size = "M", color = "#111111" } = await request.json();

    // check if productId and quantity are provided
    if (!productId || quantity == null) {
      return NextResponse.json(
        { message: "ProductId and quantity required" },
        { status: 400 },
      );
    }

    const [existing] = await db.query(
      "SELECT id, quantity FROM cart WHERE user_id = ? AND product_id = ? AND (size = ? OR (size IS NULL AND ? IS NULL)) AND (color = ? OR (color IS NULL AND ? IS NULL))",
      [userId, productId, size, size, color, color],
    );

    if (existing.length > 0) {
      await db.query("UPDATE cart SET quantity = quantity + ? WHERE id = ?", [
        quantity,
        existing[0].id,
      ]);
    } else {
      await db.query(
        "INSERT INTO cart (user_id, product_id, quantity, size, color) VALUES (?, ?, ?, ?, ?)",
        [userId, productId, quantity, size, color],
      );
    }

    return NextResponse.json(
      { message: "Item added to cart" },
      { status: 200 },
    );
  } catch (error) {
    console.error("Cart error:", error);
    return NextResponse.json(
      { message: "Something went wrong" },
      { status: 500 },
    );
  }
}
//  add item to cart if already exists then update quantity logic ends here

// update cart item quantity logic start here
export async function PUT(request) {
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

    const { productId, quantity } = await request.json();

    if (!productId || quantity == null) {
      return NextResponse.json(
        { message: "ProductId and quantity required" },
        { status: 400 },
      );
    }

    await db.query(
      "UPDATE cart SET quantity = ? WHERE user_id = ? AND product_id = ?",
      [quantity, userId, productId],
    );

    return NextResponse.json({ message: "Cart updated" }, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { message: "Something went wrong" },
      { status: 500 },
    );
  }
}
// update cart item quantity logic ends here

// remove item from cart logic start here
export async function DELETE(request) {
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

    const { productId } = await request.json();
    if (!productId) {
      return NextResponse.json(
        { message: "ProductId required" },
        { status: 400 },
      );
    }

    await db.query("DELETE FROM cart WHERE user_id = ? AND product_id = ?", [
      userId,
      productId,
    ]);

    return NextResponse.json(
      { message: "Item removed from cart" },
      { status: 200 },
    );
  } catch (error) {
    return NextResponse.json(
      { message: "Something went wrong" },
      { status: 500 },
    );
  }
}
// remove item from cart logic ends here
