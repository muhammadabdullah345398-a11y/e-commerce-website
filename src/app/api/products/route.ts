import { NextRequest, NextResponse } from "next/server";
import { queryProducts } from "@/lib/products";
import { handleApiError } from "@/lib/api-error";

export async function GET(request: NextRequest) {
  try {
    const sp = request.nextUrl.searchParams;
    const category = sp.get("category") ?? undefined;
    const q = sp.get("q") ?? undefined;
    const minPrice = sp.get("minPrice") ? Number(sp.get("minPrice")) : undefined;
    const maxPrice = sp.get("maxPrice") ? Number(sp.get("maxPrice")) : undefined;
    const size = sp.get("size") ?? undefined;
    const color = sp.get("color") ?? undefined;
    const inStock = sp.get("inStock") === "true";
    const sortParam = sp.get("sort");
    const sort =
      sortParam === "price_asc" ||
      sortParam === "price_desc" ||
      sortParam === "popular" ||
      sortParam === "newest"
        ? sortParam
        : undefined;
    const limit = sp.get("limit") ? Number(sp.get("limit")) : undefined;

    const products = await queryProducts({
      category,
      q,
      minPrice,
      maxPrice,
      size,
      color,
      inStock,
      sort,
      limit,
    });

    return NextResponse.json({ products });
  } catch (error) {
    return handleApiError(error, "Unable to fetch products.");
  }
}
