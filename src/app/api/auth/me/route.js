import { NextResponse } from "next/server";
import { getUserFromToken } from "@/app/lib/auth";

export async function GET() {
  try {
    const user = await getUserFromToken();
    return NextResponse.json(
      {
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      },
      { status: 200 }
    );
  } catch {
    return NextResponse.json(
      { message: "Not authenticated" },
      { status: 401 }
    );
  }
}
