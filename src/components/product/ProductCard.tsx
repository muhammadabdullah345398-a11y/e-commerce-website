"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Heart, ShoppingBag } from "lucide-react";
import type { ProductDTO } from "@/lib/types";
import { formatPrice, getDiscountPercent, getColorHex, cn } from "@/lib/utils";
import { useCart } from "@/components/providers/CartProvider";
import { useWishlist } from "@/components/providers/WishlistProvider";
import { StarRating } from "@/components/ui/StarRating";

interface ProductCardProps {
  product: ProductDTO;
}

export function ProductCard({ product }: ProductCardProps) {
  const router = useRouter();
  const { addItem } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();

  const discountPercent = getDiscountPercent(
    product.originalPrice,
    product.discountedPrice
  );
  const effectivePrice = product.discountedPrice ?? product.originalPrice;
  const wishlisted = isWishlisted(product.id);
  const defaultSize = product.sizes[0] ?? "One Size";
  const defaultColor = product.colors[0] ?? "Default";
  const outOfStock = product.stock <= 0;

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (outOfStock) return;
    addItem(
      {
        productId: product.id,
        slug: product.slug,
        name: product.name,
        imageUrl: product.imageUrl,
        unitPrice: effectivePrice,
        originalPrice: product.originalPrice,
        selectedSize: defaultSize,
        selectedColor: defaultColor,
        quantity: 1,
        stock: product.stock,
        categoryName: product.category.name,
      },
      true
    );
  };

  const handleBuyNow = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (outOfStock) return;
    addItem(
      {
        productId: product.id,
        slug: product.slug,
        name: product.name,
        imageUrl: product.imageUrl,
        unitPrice: effectivePrice,
        originalPrice: product.originalPrice,
        selectedSize: defaultSize,
        selectedColor: defaultColor,
        quantity: 1,
        stock: product.stock,
        categoryName: product.category.name,
      },
      false
    );
    router.push("/checkout");
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product.id, product.name);
  };

  return (
    <article className="group flex flex-col bg-transparent">
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-mist">
        <Link href={`/products/${product.slug}`} className="block h-full w-full">
          <Image
            src={product.imageUrl}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
          />
        </Link>

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 pointer-events-none">
          {discountPercent && (
            <span className="bg-obsidian text-ivory text-[10px] font-medium uppercase tracking-wider px-2.5 py-1">
              -{discountPercent}%
            </span>
          )}
          {product.isNewArrival && (
            <span className="bg-ivory/95 text-obsidian text-[10px] font-medium uppercase tracking-wider px-2.5 py-1 border border-borderline">
              New
            </span>
          )}
          {outOfStock && (
            <span className="bg-stone text-ivory text-[10px] font-medium uppercase tracking-wider px-2.5 py-1">
              Sold Out
            </span>
          )}
        </div>

        {/* Wishlist Button */}
        <button
          type="button"
          onClick={handleWishlist}
          aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
          className={cn(
            "absolute top-3 right-3 h-9 w-9 rounded-full flex items-center justify-center transition-all duration-300",
            wishlisted
              ? "bg-obsidian text-ivory"
              : "bg-ivory/90 text-obsidian hover:bg-obsidian hover:text-ivory"
          )}
        >
          <Heart
            className={cn("h-4 w-4", wishlisted && "fill-current")}
            strokeWidth={1.6}
          />
        </button>

        {/* Hover Actions */}
        {!outOfStock && (
          <div className="absolute inset-x-0 bottom-0 p-3 translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300 flex gap-2 bg-gradient-to-t from-obsidian/45 via-obsidian/10 to-transparent">
            <button
              type="button"
              onClick={handleQuickAdd}
              className="flex-1 bg-ivory text-obsidian hover:bg-obsidian hover:text-ivory transition-colors py-2.5 px-3 text-[10px] font-medium uppercase tracking-editorial flex items-center justify-center gap-1.5"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              Add to Bag
            </button>
            <button
              type="button"
              onClick={handleBuyNow}
              className="bg-obsidian text-ivory hover:bg-taupe transition-colors py-2.5 px-3 text-[10px] font-medium uppercase tracking-editorial whitespace-nowrap"
            >
              Buy Now
            </button>
          </div>
        )}
      </div>

      {/* Details */}
      <div className="pt-4 flex flex-col flex-1">
        <div className="flex items-center justify-between gap-2 mb-1">
          <span className="text-[10px] uppercase tracking-editorial text-stone">
            {product.category.name}
          </span>
          <StarRating rating={product.rating} count={product.reviewCount} />
        </div>

        <Link
          href={`/products/${product.slug}`}
          className="font-serif text-[17px] leading-snug text-obsidian hover:text-taupe transition-colors line-clamp-1"
        >
          {product.name}
        </Link>

        {/* Price + Colors */}
        <div className="mt-2 flex items-center justify-between gap-2">
          <div className="flex items-baseline gap-2">
            <span className="text-sm font-medium text-obsidian">
              {formatPrice(effectivePrice)}
            </span>
            {product.discountedPrice &&
              product.discountedPrice < product.originalPrice && (
                <span className="text-xs text-stone line-through">
                  {formatPrice(product.originalPrice)}
                </span>
              )}
          </div>

          {/* Color swatches */}
          <div className="flex items-center gap-1">
            {product.colors.slice(0, 3).map((color) => (
              <span
                key={color}
                title={color}
                className="h-3 w-3 rounded-full border border-borderline"
                style={{ backgroundColor: getColorHex(color) }}
              />
            ))}
          </div>
        </div>
      </div>
    </article>
  );
}
