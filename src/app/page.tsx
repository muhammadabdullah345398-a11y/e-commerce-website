import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ShieldCheck, Truck, RotateCcw, Sparkles } from "lucide-react";
import {
  getAllCategories,
  getFeaturedReviews,
  queryProducts,
} from "@/lib/products";
import { ProductCard } from "@/components/product/ProductCard";
import { StarRating } from "@/components/ui/StarRating";
import { NewsletterForm } from "@/components/home/NewsletterForm";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let categories: Awaited<ReturnType<typeof getAllCategories>> = [];
  let trendingProducts: Awaited<ReturnType<typeof queryProducts>> = [];
  let newArrivals: Awaited<ReturnType<typeof queryProducts>> = [];
  let reviews: Awaited<ReturnType<typeof getFeaturedReviews>> = [];
  let dbConnected = true;

  try {
    [categories, trendingProducts, newArrivals, reviews] = await Promise.all([
      getAllCategories(),
      queryProducts({ isTrending: true, limit: 4 }),
      queryProducts({ isNewArrival: true, limit: 4 }),
      getFeaturedReviews(3),
    ]);
  } catch {
    dbConnected = false;
  }

  return (
    <div className="flex flex-col">
      {/* Database Setup Notice (only shown if MySQL isn't started yet) */}
      {!dbConnected && (
        <div className="bg-sand/80 border-b border-taupe/30 px-4 py-3 text-center text-xs text-obsidian">
          MySQL database is not connected yet. Configure <code className="font-mono bg-white/70 px-1.5 py-0.5">.env</code> and run{" "}
          <code className="font-mono bg-white/70 px-1.5 py-0.5">npm run db:push && npm run db:seed</code> to populate products.
        </div>
      )}

      {/* 1. Hero Section */}
      <section className="relative w-full min-h-[78vh] lg:min-h-[84vh] flex items-center bg-obsidian overflow-hidden">
        <Image
          src="/images/hero-banner.jpg"
          alt="Atelier Noir Seasonal Fashion Campaign"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center opacity-90"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-obsidian/80 via-obsidian/45 to-obsidian/10" />

        <div className="relative z-10 section-container py-20 lg:py-28">
          <div className="max-w-xl space-y-6 animate-fade-up">
            <p className="text-[11px] uppercase tracking-[0.28em] text-sand">
              Autumn / Winter Editorial · 2026
            </p>
            <h1 className="font-serif text-4xl sm:text-6xl lg:text-[68px] font-normal leading-[1.06] text-ivory">
              Quiet Luxury, Tailored for Every Day.
            </h1>
            <p className="text-sm sm:text-base text-ivory/80 leading-relaxed max-w-md font-light">
              Sculpted menswear, luminous women&apos;s silhouettes, and precision
              minimalist timepieces defined by black, ivory, and warm beige.
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-4">
              <Link href="/shop" className="btn-light">
                Shop Now
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/shop/new-arrivals"
                className="inline-flex items-center gap-2 text-xs uppercase tracking-editorial text-ivory border-b border-ivory/50 pb-1 hover:border-ivory transition-colors"
              >
                Explore New Arrivals
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Brand Value Pillars */}
      <section className="bg-white border-b border-borderline">
        <div className="section-container py-8 grid grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              icon: Truck,
              title: "Complimentary Shipping",
              desc: "Express delivery over $150",
            },
            {
              icon: ShieldCheck,
              title: "Cash on Delivery",
              desc: "Pay securely at your doorstep",
            },
            {
              icon: RotateCcw,
              title: "30-Day Returns",
              desc: "Effortless size exchanges",
            },
            {
              icon: Sparkles,
              title: "Curated Craftsmanship",
              desc: "Premium fabrics & steel",
            },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="flex items-start gap-3.5">
              <Icon className="h-5 w-5 text-taupe shrink-0 mt-0.5" strokeWidth={1.4} />
              <div>
                <h3 className="text-xs font-medium uppercase tracking-wider text-obsidian">
                  {title}
                </h3>
                <p className="text-xs text-stone mt-1">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 2. Featured Categories */}
      <section className="section-container py-20 lg:py-24">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
          <div>
            <p className="eyebrow mb-2">Shop by Department</p>
            <h2 className="font-serif text-3xl sm:text-4xl text-obsidian font-normal">
              Featured Categories
            </h2>
          </div>
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 text-xs uppercase tracking-editorial text-obsidian hover:text-taupe transition-colors"
          >
            View All Collections
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {(categories.length > 0
            ? categories
            : [
                {
                  id: 1,
                  name: "Men's Clothing",
                  slug: "men",
                  description: "Tailored shirts, heavyweight fleece & selvedge denim.",
                  imageUrl: "/images/men-hoodie.jpg",
                  productCount: 4,
                },
                {
                  id: 2,
                  name: "Women's Clothing",
                  slug: "women",
                  description: "Satin dresses, breathable tops, kurtis & wide-leg denim.",
                  imageUrl: "/images/women-jeans.jpg",
                  productCount: 4,
                },
                {
                  id: 3,
                  name: "Watches",
                  slug: "watches",
                  description: "Precision timepieces in steel, gold & calfskin leather.",
                  imageUrl: "/images/women-watch.jpg",
                  productCount: 2,
                },
              ]
          ).map((cat) => (
            <Link
              key={cat.slug}
              href={`/shop/${cat.slug}`}
              className="group relative aspect-[3/4] overflow-hidden bg-mist block"
            >
              <Image
                src={cat.imageUrl || "/images/hero-banner.jpg"}
                alt={cat.name}
                fill
                sizes="(max-width: 768px) 100vw, 33vw"
                className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-obsidian/75 via-obsidian/20 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-7 text-ivory">
                <p className="text-[10px] uppercase tracking-luxury text-sand mb-1.5">
                  {cat.productCount ?? ""} Pieces
                </p>
                <h3 className="font-serif text-2xl sm:text-3xl font-normal">
                  {cat.name}
                </h3>
                <span className="mt-3 inline-flex items-center gap-2 text-[11px] uppercase tracking-editorial border-b border-ivory/60 pb-0.5 group-hover:border-ivory transition-colors">
                  Explore
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. Trending Products */}
      <section className="bg-white border-y border-borderline py-20 lg:py-24">
        <div className="section-container">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <p className="eyebrow mb-2">Most Coveted</p>
              <h2 className="font-serif text-3xl sm:text-4xl text-obsidian font-normal">
                Trending Products
              </h2>
            </div>
            <Link
              href="/shop?sort=popular"
              className="inline-flex items-center gap-2 text-xs uppercase tracking-editorial text-obsidian hover:text-taupe transition-colors"
            >
              Shop Trending
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {trendingProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-10">
              {trendingProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12 border border-dashed border-borderline bg-ivory">
              <p className="text-sm text-stone">
                Connect MySQL and run <code className="font-mono">npm run db:seed</code> to display trending pieces.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* 4. Special Discount / Promotional Banner */}
      <section className="relative w-full overflow-hidden bg-sand/40">
        <div className="relative min-h-[460px] lg:min-h-[520px] flex items-center">
          <Image
            src="/images/promo-banner.jpg"
            alt="Seasonal Private Offer — Luxury Watches and Tailoring"
            fill
            sizes="100vw"
            className="object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-obsidian/80 via-obsidian/55 to-obsidian/15" />

          <div className="relative z-10 section-container py-16">
            <div className="max-w-lg space-y-5 text-ivory">
              <span className="inline-block bg-taupe text-ivory text-[10px] font-medium uppercase tracking-luxury px-3 py-1.5">
                Limited Time · Up to 25% Off
              </span>
              <h2 className="font-serif text-3xl sm:text-5xl font-normal leading-tight">
                The Timepiece &amp; Tailoring Edit
              </h2>
              <p className="text-sm text-ivory/80 leading-relaxed font-light">
                Elevate your seasonal wardrobe with savings across signature
                heavyweight essentials, champagne eveningwear, and precision
                minimalist watches. Available with Cash on Delivery.
              </p>
              <div className="pt-2 flex flex-wrap gap-4">
                <Link href="/shop/watches" className="btn-light">
                  Shop Watches
                </Link>
                <Link
                  href="/shop"
                  className="inline-flex items-center justify-center border border-ivory/60 px-7 py-3.5 text-xs uppercase tracking-editorial text-ivory hover:bg-ivory hover:text-obsidian transition-colors"
                >
                  Browse All Offers
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. New Arrivals */}
      <section className="section-container py-20 lg:py-24">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
          <div>
            <p className="eyebrow mb-2">Just Landed</p>
            <h2 className="font-serif text-3xl sm:text-4xl text-obsidian font-normal">
              New Arrivals
            </h2>
          </div>
          <Link
            href="/shop/new-arrivals"
            className="inline-flex items-center gap-2 text-xs uppercase tracking-editorial text-obsidian hover:text-taupe transition-colors"
          >
            View All New
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {newArrivals.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-10">
            {newArrivals.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 border border-dashed border-borderline bg-white">
            <p className="text-sm text-stone">
              New arrivals will appear here once the database is seeded.
            </p>
          </div>
        )}
      </section>

      {/* 6. Customer Reviews */}
      <section className="bg-sand/35 border-y border-borderline py-20 lg:py-24">
        <div className="section-container">
          <div className="text-center max-w-xl mx-auto mb-14">
            <p className="eyebrow mb-2">Client Reflections</p>
            <h2 className="font-serif text-3xl sm:text-4xl text-obsidian font-normal">
              Words From Our Community
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            {(reviews.length > 0
              ? reviews
              : [
                  {
                    id: 1,
                    productId: 1,
                    authorName: "Elena Vance",
                    rating: 5,
                    comment:
                      "The drape and fabric weight feel straight out of a Paris atelier. Effortlessly flattering and timeless.",
                    verified: true,
                    createdAt: "",
                    product: {
                      name: "Women's Elegant Dress",
                      slug: "womens-elegant-dress",
                      imageUrl: "/images/women-dress.jpg",
                    },
                  },
                  {
                    id: 2,
                    productId: 2,
                    authorName: "Sebastian Cole",
                    rating: 5,
                    comment:
                      "Exceptional watch craftsmanship for the price. The matte black sunray dial against brushed steel is iconic.",
                    verified: true,
                    createdAt: "",
                    product: {
                      name: "Men's Classic Luxury Watch",
                      slug: "mens-classic-luxury-watch",
                      imageUrl: "/images/men-watch.jpg",
                    },
                  },
                  {
                    id: 3,
                    productId: 3,
                    authorName: "Julian Mercer",
                    rating: 5,
                    comment:
                      "Heavyweight matte black fleece with zero visible logos. The structured hood sits cleanly every time.",
                    verified: true,
                    createdAt: "",
                    product: {
                      name: "Men's Black Hoodie",
                      slug: "mens-black-hoodie",
                      imageUrl: "/images/men-hoodie.jpg",
                    },
                  },
                ]
            ).map((review) => (
              <blockquote
                key={review.id}
                className="bg-white border border-borderline p-8 flex flex-col justify-between gap-6"
              >
                <div className="space-y-4">
                  <StarRating rating={review.rating} size="md" />
                  <p className="text-sm text-charcoal leading-relaxed">
                    &ldquo;{review.comment}&rdquo;
                  </p>
                </div>
                <footer className="flex items-center justify-between pt-4 border-t border-borderline">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wider text-obsidian">
                      {review.authorName}
                    </p>
                    <p className="text-[11px] text-taupe mt-0.5">
                      Verified Client
                    </p>
                  </div>
                  {review.product && (
                    <Link
                      href={`/products/${review.product.slug}`}
                      className="text-[11px] text-stone hover:text-obsidian underline underline-offset-4 transition-colors truncate max-w-[140px]"
                    >
                      {review.product.name}
                    </Link>
                  )}
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Newsletter Subscription */}
      <section className="section-container py-20 lg:py-24 text-center">
        <div className="max-w-xl mx-auto space-y-5">
          <p className="eyebrow">Private Access</p>
          <h2 className="font-serif text-3xl sm:text-4xl text-obsidian font-normal">
            Join the Atelier List
          </h2>
          <p className="text-sm text-stone leading-relaxed">
            Receive invitations to seasonal previews, limited watch releases, and
            10% off your first order.
          </p>
          <div className="pt-2">
            <NewsletterForm />
          </div>
        </div>
      </section>
    </div>
  );
}
