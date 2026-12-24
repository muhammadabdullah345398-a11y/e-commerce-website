import { NextResponse } from "next/server";
import { getAllCategories } from "@/lib/products";
import { handleApiError } from "@/lib/api-error";

export async function GET() {
  try {
    const categories = await getAllCategories();
    return NextResponse.json({ categories });
  } catch (error) {
    return handleApiError(error, "Unable to fetch categories.");
  }
}
