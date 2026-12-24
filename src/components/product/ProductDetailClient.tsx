"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Heart,
  Minus,
  Plus,
  ShoppingBag,
  Truck,
  ShieldCheck,
  RotateCcw,
  Star,
  Check,
} from "lucide-react";
import type { ProductDTO, ReviewDTO } from "@/lib/types";
import { formatPrice, getDiscountPercent, getColorHex, cn } from "@/lib/utils";
import { useCart } from "@/components/providers/CartProvider";
import { useWishlist } from "@/components/providers/WishlistProvider";
import { useAuth } from "@/components/providers/AuthProvider";
import { useToast } from "@/components/providers/ToastProvider";
import { StarRating } from "@/components/ui/StarRating";

interface ProductDetailClientProps {
  product: ProductDTO;
  initialReviews: ReviewDTO[];
}

export function ProductDetailClient({
  product,
  initialReviews,
}: ProductDetailClientProps) {
  const router = useRouter();
  const { addItem } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [selectedImage, setSelectedImage] = useState(
    product.gallery[0] ?? product.imageUrl
  );
  const [selectedSize, setSelectedSize] = useState(product.sizes[0] ?? "One Size");
  const [selectedColor, setSelectedColor] = useState(
    product.colors[0] ?? "Default"
  );
  const [quantity, setQuantity] = useState(1);

  // Reviews state
  const [reviews, setReviews] = useState<ReviewDTO[]>(initialReviews);
  const [authorName, setAuthorName] = useState(user?.name ?? "");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  const effectivePrice = product.discountedPrice ?? product.originalPrice;
  const discountPercent = getDiscountPercent(
    product.originalPrice,
    product.discountedPrice
  );
  const outOfStock = product.stock <= 0;
  const wishlisted = isWishlisted(product.id);

  const handleAddToCart = () => {
    if (outOfStock) return;
    addItem(
      {
        productId: product.id,
        slug: product.slug,
        name: product.name,
        imageUrl: product.imageUrl,
        unitPrice: effectivePrice,
        originalPrice: product.originalPrice,
        selectedSize,
        selectedColor,
        quantity,
        stock: product.stock,
        categoryName: product.category.name,
      },
      true
    );
  };

  const handleBuyNow = () => {
    if (outOfStock) return;
    addItem(
      {
        productId: product.id,
        slug: product.slug,
        name: product.name,
        imageUrl: product.imageUrl,
        unitPrice: effectivePrice,
        originalPrice: product.originalPrice,
        selectedSize,
        selectedColor,
        quantity,
        stock: product.stock,
        categoryName: product.category.name,
      },
      false
    );
    router.push("/checkout");
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingReview(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: product.id,
          authorName: authorName.trim() || user?.name || "",
          rating,
          comment,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Unable to submit review.", "error");
        return;
      }
      setReviews((prev) => [data.review, ...prev]);
      setComment("");
      showToast("Thank you — your review has been published.");
    } catch {
      showToast("Network error while submitting review.", "error");
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="space-y-20">
      {/* Main Product Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
        {/* Image Gallery */}
        <div className="lg:col-span-7 space-y-4">
          <div className="relative aspect-[3/4] w-full bg-mist overflow-hidden">
            <Image
              src={selectedImage}
              alt={product.name}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 55vw"
              className="object-cover object-center"
            />
            {discountPercent && (
              <span className="absolute top-4 left-4 bg-obsidian text-ivory text-[11px] font-medium uppercase tracking-editorial px-3 py-1.5">
                Save {discountPercent}%
              </span>
            )}
          </div>

          {product.gallery.length > 1 && (
            <div className="grid grid-cols-4 gap-3">
              {product.gallery.map((img, idx) => (
                <button
                  key={`${img}-${idx}`}
                  type="button"
                  onClick={() => setSelectedImage(img)}
                  className={cn(
                    "relative aspect-[3/4] overflow-hidden bg-mist border-2 transition-colors",
                    selectedImage === img
                      ? "border-obsidian"
                      : "border-transparent hover:border-borderline"
                  )}
                >
                  <Image
                    src={img}
                    alt={`${product.name} view ${idx + 1}`}
                    fill
                    sizes="160px"
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details Column */}
        <div className="lg:col-span-5 flex flex-col">
          <div className="lg:sticky lg:top-28 space-y-6">
            <div>
              <Link
                href={`/shop/${product.category.slug}`}
                className="eyebrow hover:text-obsidian transition-colors"
              >
                {product.category.name}
              </Link>
              <h1 className="font-serif text-3xl sm:text-4xl font-normal text-obsidian mt-2 leading-tight">
                {product.name}
              </h1>

              <div className="mt-3 flex items-center gap-4">
                <StarRating
                  rating={product.rating}
                  count={reviews.length}
                  showNumber
                  size="md"
                />
                <span className="text-borderline">|</span>
                <span
                  className={cn(
                    "text-xs uppercase tracking-wider font-medium",
                    outOfStock
                      ? "text-red-700"
                      : product.stock <= 8
                      ? "text-taupe"
                      : "text-emerald-800"
                  )}
                >
                  {outOfStock
                    ? "Out of Stock"
                    : product.stock <= 8
                    ? `Only ${product.stock} Left`
                    : `In Stock (${product.stock})`}
                </span>
              </div>
            </div>

            {/* Price */}
            <div className="flex items-baseline gap-3 pb-6 border-b border-borderline">
              <span className="text-2xl sm:text-3xl font-medium text-obsidian">
                {formatPrice(effectivePrice)}
              </span>
              {product.discountedPrice &&
                product.discountedPrice < product.originalPrice && (
                  <>
                    <span className="text-lg text-stone line-through">
                      {formatPrice(product.originalPrice)}
                    </span>
                    <span className="text-xs uppercase tracking-wider text-taupe font-medium">
                      Save {formatPrice(product.originalPrice - product.discountedPrice)}
                    </span>
                  </>
                )}
            </div>

            {/* Description */}
            <p className="text-sm text-charcoal leading-relaxed">
              {product.description}
            </p>

            {/* Color Selection */}
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <span className="label-editorial mb-0">
                  Color: <strong className="text-obsidian">{selectedColor}</strong>
                </span>
              </div>
              <div className="flex flex-wrap gap-2.5">
                {product.colors.map((color) => {
                  const active = selectedColor === color;
                  return (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setSelectedColor(color)}
                      className={cn(
                        "flex items-center gap-2 border px-3.5 py-2 text-xs transition-all",
                        active
                          ? "border-obsidian bg-white text-obsidian font-medium"
                          : "border-borderline bg-transparent text-stone hover:border-obsidian"
                      )}
                    >
                      <span
                        className="h-3.5 w-3.5 rounded-full border border-borderline"
                        style={{ backgroundColor: getColorHex(color) }}
                      />
                      {color}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Size Selection */}
            <div>
              <span className="label-editorial">
                Size: <strong className="text-obsidian">{selectedSize}</strong>
              </span>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((size) => {
                  const active = selectedSize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={cn(
                        "min-w-[54px] px-4 py-2.5 text-xs uppercase tracking-wider border transition-colors",
                        active
                          ? "bg-obsidian text-ivory border-obsidian"
                          : "bg-white text-obsidian border-borderline hover:border-obsidian"
                      )}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quantity & Actions */}
            <div className="pt-2 space-y-3">
              <div className="flex items-center gap-3">
                <div className="inline-flex items-center border border-borderline bg-white h-12">
                  <button
                    type="button"
                    disabled={quantity <= 1}
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="px-3.5 h-full text-stone hover:text-obsidian disabled:opacity-40"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-10 text-center text-sm font-medium tabular-nums">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    disabled={outOfStock || quantity >= product.stock}
                    onClick={() =>
                      setQuantity((q) => Math.min(product.stock, q + 1))
                    }
                    className="px-3.5 h-full text-stone hover:text-obsidian disabled:opacity-40"
                    aria-label="Increase quantity"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  disabled={outOfStock}
                  onClick={handleAddToCart}
                  className="btn-primary flex-1 h-12"
                >
                  <ShoppingBag className="h-4 w-4" />
                  {outOfStock ? "Out of Stock" : "Add to Cart"}
                </button>

                <button
                  type="button"
                  onClick={() => toggleWishlist(product.id, product.name)}
                  aria-label={
                    wishlisted ? "Remove from wishlist" : "Save to wishlist"
                  }
                  className={cn(
                    "h-12 w-12 border flex items-center justify-center transition-colors",
                    wishlisted
                      ? "bg-obsidian text-ivory border-obsidian"
                      : "bg-white text-obsidian border-borderline hover:border-obsidian"
                  )}
                >
                  <Heart className={cn("h-4 w-4", wishlisted && "fill-current")} />
                </button>
              </div>

              <button
                type="button"
                disabled={outOfStock}
                onClick={handleBuyNow}
                className="btn-secondary w-full h-12"
              >
                Buy Now — Express Checkout
              </button>
            </div>

            {/* Guarantees */}
            <div className="pt-6 border-t border-borderline space-y-3 text-xs text-stone">
              <div className="flex items-center gap-3">
                <Truck className="h-4 w-4 text-taupe shrink-0" />
                <span>Complimentary express shipping on orders over $150</span>
              </div>
              <div className="flex items-center gap-3">
                <ShieldCheck className="h-4 w-4 text-taupe shrink-0" />
                <span>Cash on Delivery available nationwide</span>
              </div>
              <div className="flex items-center gap-3">
                <RotateCcw className="h-4 w-4 text-taupe shrink-0" />
                <span>30-day complimentary returns &amp; size exchanges</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Customer Reviews Section */}
      <section className="pt-16 border-t border-borderline grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-5 space-y-6">
          <div>
            <p className="eyebrow mb-2">Client Feedback</p>
            <h2 className="font-serif text-3xl font-normal text-obsidian">
              Customer Reviews
            </h2>
            <p className="text-sm text-stone mt-2">
              Share your experience with the {product.name}.
            </p>
          </div>

          <form
            onSubmit={handleReviewSubmit}
            className="bg-white border border-borderline p-6 space-y-4"
          >
            <h3 className="text-xs font-medium uppercase tracking-editorial text-obsidian">
              Write a Review
            </h3>

            <div>
              <label className="label-editorial">Your Name</label>
              <input
                type="text"
                required
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder="e.g. Elena Vance"
                className="input-field"
              />
            </div>

            <div>
              <label className="label-editorial">Rating</label>
              <div className="flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className="p-1"
                    aria-label={`Rate ${star} stars`}
                  >
                    <Star
                      className={cn(
                        "h-5 w-5 transition-colors",
                        star <= rating
                          ? "fill-taupe text-taupe"
                          : "fill-transparent text-borderline hover:text-taupe"
                      )}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="label-editorial">Review</label>
              <textarea
                required
                rows={4}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share your thoughts on fit, fabric, and craftsmanship..."
                className="input-field resize-none"
              />
            </div>

            <button
              type="submit"
              disabled={submittingReview}
              className="btn-primary w-full"
            >
              {submittingReview ? "Publishing..." : "Submit Review"}
            </button>
          </form>
        </div>

        <div className="lg:col-span-7 space-y-4">
          {reviews.length === 0 ? (
            <div className="border border-dashed border-borderline bg-white py-14 px-6 text-center">
              <p className="text-sm text-stone">
                No reviews yet. Be the first to review this piece.
              </p>
            </div>
          ) : (
            reviews.map((rev) => (
              <article
                key={rev.id}
                className="bg-white border border-borderline p-6 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <StarRating rating={rev.rating} size="sm" />
                  <span className="text-[11px] text-stone">
                    {new Date(rev.createdAt).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                  </span>
                </div>
                <p className="text-sm text-charcoal leading-relaxed">
                  {rev.comment}
                </p>
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-medium text-obsidian">
                    {rev.authorName}
                  </span>
                  {rev.verified && (
                    <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-wider text-taupe">
                      <Check className="h-3 w-3" />
                      Verified Client
                    </span>
                  )}
                </div>
              </article>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
