import { NextRequest, NextResponse } from "next/server";
import { addToCartAndRegister, getBookInfo } from "@/lib/thalia";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { bookUrl, email, password, firstName, lastName, action } = body;

    if (!bookUrl) {
      return NextResponse.json(
        { error: "Book URL is required" },
        { status: 400 }
      );
    }

    // Validate Thalia URL
    if (!bookUrl.includes("thalia.de")) {
      return NextResponse.json(
        { error: "Invalid Thalia URL" },
        { status: 400 }
      );
    }

    if (action === "info") {
      // Just get book info
      const bookInfo = await getBookInfo(bookUrl);
      return NextResponse.json({ success: true, book: bookInfo });
    }

    // Full flow: add to cart and register
    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required for checkout" },
        { status: 400 }
      );
    }

    const result = await addToCartAndRegister(bookUrl, {
      email,
      password,
      firstName: firstName || "Test",
      lastName: lastName || "User",
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error("API Error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Server error" },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json({
    message: "Thalia Cart API",
    endpoints: {
      POST: {
        description: "Add book to cart and optionally register",
        body: {
          bookUrl: "required - Thalia book URL",
          action: "optional - 'info' to just get book details",
          email: "required for checkout",
          password: "required for checkout",
          firstName: "optional",
          lastName: "optional",
        },
      },
    },
  });
}
