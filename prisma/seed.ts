import { PrismaClient, Role, OrderStatus, PaymentMethod } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding ATELIER NOIR database...");

  // 1. Seed Categories
  const categoryData = [
    {
      name: "Men's Clothing",
      slug: "men",
      description:
        "Architectural tailoring, heavyweight organic essentials, and refined menswear crafted in timeless neutral tones.",
      imageUrl: "/images/men-hoodie.jpg",
    },
    {
      name: "Women's Clothing",
      slug: "women",
      description:
        "Effortless silhouettes, luminous fabrics, and contemporary wardrobe staples designed for day-to-evening elegance.",
      imageUrl: "/images/women-dress.jpg",
    },
    {
      name: "Watches",
      slug: "watches",
      description:
        "Precision minimalist timepieces combining brushed metals, sapphire-grade clarity, and supple leather straps.",
      imageUrl: "/images/men-watch.jpg",
    },
  ];

  const categories = new Map<string, number>();
  for (const cat of categoryData) {
    const saved = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {
        name: cat.name,
        description: cat.description,
        imageUrl: cat.imageUrl,
      },
      create: cat,
    });
    categories.set(cat.slug, saved.id);
  }

  // 2. Seed Users (Admin + Demo Customer)
  const adminEmail = process.env.SEED_ADMIN_EMAIL || "admin@ateliernoir.com";
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || "AdminPassword123!";
  const adminPasswordHash = await bcrypt.hash(adminPassword, 12);

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: { role: Role.ADMIN },
    create: {
      name: "Atelier Admin",
      email: adminEmail,
      passwordHash: adminPasswordHash,
      phone: "+1 (555) 010-2000",
      role: Role.ADMIN,
    },
  });

  const customerHash = await bcrypt.hash("Customer123!", 12);
  const demoCustomer = await prisma.user.upsert({
    where: { email: "elena.vance@example.com" },
    update: {},
    create: {
      name: "Elena Vance",
      email: "elena.vance@example.com",
      passwordHash: customerHash,
      phone: "+1 (555) 234-8910",
      role: Role.CUSTOMER,
    },
  });

  const existingAddress = await prisma.address.findFirst({
    where: { userId: demoCustomer.id },
  });
  if (!existingAddress) {
    await prisma.address.create({
      data: {
        userId: demoCustomer.id,
        label: "Home",
        fullName: "Elena Vance",
        phone: "+1 (555) 234-8910",
        street: "428 Mercer Street, Suite 4B",
        city: "New York",
        postalCode: "10012",
        country: "United States",
        isDefault: true,
      },
    });
  }

  // 3. Seed 10 Initial Fashion & Watch Products
  const products = [
    // Men's Clothing (4)
    {
      name: "Premium Men's Casual T-Shirt",
      slug: "premium-mens-casual-t-shirt",
      description:
        "Crafted from 240gsm long-staple organic cotton jersey with a softly brushed hand-feel and structured ribbed collar. Designed in a relaxed architectural fit that drapes cleanly solo or layered beneath outerwear.",
      originalPrice: 65.0,
      discountedPrice: 49.0,
      imageUrl: "/images/men-tshirt.jpg",
      gallery: ["/images/men-tshirt.jpg"],
      sizes: ["S", "M", "L", "XL", "XXL"],
      colors: ["Stone Beige", "Obsidian Black", "Ivory White"],
      stock: 42,
      rating: 4.8,
      reviewCount: 2,
      isTrending: true,
      isNewArrival: true,
      isFeatured: true,
      categorySlug: "men",
    },
    {
      name: "Men's Black Hoodie",
      slug: "mens-black-hoodie",
      description:
        "A signature heavyweight silhouette cut from 460gsm loopback cotton fleece in deep matte obsidian. Features a double-lined sculpted hood, dropped shoulders, tonal flatlock stitching, and concealed welt pockets.",
      originalPrice: 120.0,
      discountedPrice: 95.0,
      imageUrl: "/images/men-hoodie.jpg",
      gallery: ["/images/men-hoodie.jpg"],
      sizes: ["S", "M", "L", "XL"],
      colors: ["Obsidian Black", "Charcoal", "Warm Grey"],
      stock: 28,
      rating: 4.9,
      reviewCount: 2,
      isTrending: true,
      isNewArrival: false,
      isFeatured: true,
      categorySlug: "men",
    },
    {
      name: "Men's Formal Shirt",
      slug: "mens-formal-shirt",
      description:
        "Impeccably tailored from crisp two-ply Egyptian cotton poplin with mother-of-pearl buttons and a refined semi-spread collar. Breathable, wrinkle-resistant, and finished with single-needle French seams.",
      originalPrice: 110.0,
      discountedPrice: null,
      imageUrl: "/images/men-shirt.jpg",
      gallery: ["/images/men-shirt.jpg"],
      sizes: ["S", "M", "L", "XL", "XXL"],
      colors: ["Ivory White", "Stone Grey", "Midnight Black"],
      stock: 34,
      rating: 4.7,
      reviewCount: 1,
      isTrending: false,
      isNewArrival: true,
      isFeatured: false,
      categorySlug: "men",
    },
    {
      name: "Men's Denim Jeans",
      slug: "mens-denim-jeans",
      description:
        "Slim-straight five-pocket denim woven in 13.5oz Japanese-inspired cotton twill with subtle comfort stretch. Finished with brushed matte-silver rivets, reinforced bar tacks, and a clean indigo rinse.",
      originalPrice: 135.0,
      discountedPrice: 109.0,
      imageUrl: "/images/men-jeans.jpg",
      gallery: ["/images/men-jeans.jpg"],
      sizes: ["30", "32", "34", "36"],
      colors: ["Deep Indigo", "Washed Black", "Slate Grey"],
      stock: 24,
      rating: 4.6,
      reviewCount: 1,
      isTrending: false,
      isNewArrival: false,
      isFeatured: true,
      categorySlug: "men",
    },
    // Women's Clothing (4)
    {
      name: "Women's Elegant Dress",
      slug: "womens-elegant-dress",
      description:
        "Fluid champagne-beige satin-blend midi dress sculpted with a draped cowl neckline, soft cinching waist tie, and effortless bias fall. Ideal for evening soirées, gallery openings, and timeless occasions.",
      originalPrice: 185.0,
      discountedPrice: 149.0,
      imageUrl: "/images/women-dress.jpg",
      gallery: ["/images/women-dress.jpg"],
      sizes: ["XS", "S", "M", "L"],
      colors: ["Champagne Beige", "Obsidian Black", "Ivory"],
      stock: 19,
      rating: 4.9,
      reviewCount: 2,
      isTrending: true,
      isNewArrival: true,
      isFeatured: true,
      categorySlug: "women",
    },
    {
      name: "Women's Casual Top",
      slug: "womens-casual-top",
      description:
        "Airy ivory linen-cotton blend blouse featuring softly gathered sleeves, a clean crew neckline, and a relaxed boxy drape. Pairs effortlessly with high-waisted denim or tailored trousers.",
      originalPrice: 78.0,
      discountedPrice: 59.0,
      imageUrl: "/images/women-top.jpg",
      gallery: ["/images/women-top.jpg"],
      sizes: ["XS", "S", "M", "L", "XL"],
      colors: ["Ivory White", "Warm Sand", "Black"],
      stock: 37,
      rating: 4.7,
      reviewCount: 1,
      isTrending: false,
      isNewArrival: true,
      isFeatured: false,
      categorySlug: "women",
    },
    {
      name: "Women's Stylish Kurti",
      slug: "womens-stylish-kurti",
      description:
        "Contemporary straight-cut kurti tailored from breathable textured cotton-silk in warm sand beige. Adorned with refined tonal threadwork across the placket and cuffs for understated everyday sophistication.",
      originalPrice: 92.0,
      discountedPrice: 74.0,
      imageUrl: "/images/women-kurti.jpg",
      gallery: ["/images/women-kurti.jpg"],
      sizes: ["XS", "S", "M", "L", "XL"],
      colors: ["Sand Beige", "Pearl Ivory", "Charcoal"],
      stock: 31,
      rating: 4.8,
      reviewCount: 1,
      isTrending: true,
      isNewArrival: false,
      isFeatured: true,
      categorySlug: "women",
    },
    {
      name: "Women's Denim Jeans",
      slug: "womens-denim-jeans",
      description:
        "High-waisted wide-straight denim crafted from rigid-look organic cotton with gentle give for all-day comfort. Features a lengthening full-length inseam and timeless vintage stone-wash finish.",
      originalPrice: 128.0,
      discountedPrice: null,
      imageUrl: "/images/women-jeans.jpg",
      gallery: ["/images/women-jeans.jpg"],
      sizes: ["26", "28", "30", "32"],
      colors: ["Vintage Blue", "Ecru White", "Washed Black"],
      stock: 22,
      rating: 4.6,
      reviewCount: 1,
      isTrending: false,
      isNewArrival: true,
      isFeatured: false,
      categorySlug: "women",
    },
    // Watches (2)
    {
      name: "Men's Classic Luxury Watch",
      slug: "mens-classic-luxury-watch",
      description:
        "Engineered with a 40mm brushed 316L stainless steel case, domed sapphire-coated crystal, matte black sunray dial, and precision Japanese quartz movement. Finished on a supple Italian black calfskin strap with quick-release pins.",
      originalPrice: 320.0,
      discountedPrice: 269.0,
      imageUrl: "/images/men-watch.jpg",
      gallery: ["/images/men-watch.jpg"],
      sizes: ["40mm"],
      colors: ["Black / Silver", "Espresso / Gold"],
      stock: 14,
      rating: 5.0,
      reviewCount: 2,
      isTrending: true,
      isNewArrival: true,
      isFeatured: true,
      categorySlug: "watches",
    },
    {
      name: "Women's Elegant Wrist Watch",
      slug: "womens-elegant-wrist-watch",
      description:
        "Delicate 30mm slim-profile watch cast in brushed champagne-gold stainless steel with a luminous mother-of-pearl dial and minimalist baton markers. Secured by a finely woven Milanese mesh bracelet strap.",
      originalPrice: 285.0,
      discountedPrice: 239.0,
      imageUrl: "/images/women-watch.jpg",
      gallery: ["/images/women-watch.jpg"],
      sizes: ["30mm"],
      colors: ["Champagne Gold", "Rose Gold", "Silver"],
      stock: 16,
      rating: 4.9,
      reviewCount: 2,
      isTrending: true,
      isNewArrival: false,
      isFeatured: true,
      categorySlug: "watches",
    },
  ];

  const productMap = new Map<string, number>();
  for (const prod of products) {
    const categoryId = categories.get(prod.categorySlug);
    if (!categoryId) throw new Error(`Missing category ${prod.categorySlug}`);
    const { categorySlug: _slug, ...data } = prod;

    const saved = await prisma.product.upsert({
      where: { slug: prod.slug },
      update: { ...data, categoryId },
      create: { ...data, categoryId },
    });
    productMap.set(prod.slug, saved.id);
  }

  // 4. Seed initial verified customer reviews
  const existingReviews = await prisma.review.count();
  if (existingReviews === 0) {
    const reviewEntries = [
      {
        slug: "premium-mens-casual-t-shirt",
        authorName: "Marcus Hale",
        rating: 5,
        comment:
          "The fabric weight is remarkable. Holds its collar structure after multiple washes and looks effortlessly sharp under a blazer.",
        verified: true,
      },
      {
        slug: "premium-mens-casual-t-shirt",
        authorName: "Daniel Brooks",
        rating: 5,
        comment:
          "Stone beige shade matches everything in my closet. Easily the finest minimalist tee I have owned.",
        verified: true,
      },
      {
        slug: "mens-black-hoodie",
        authorName: "Julian Mercer",
        rating: 5,
        comment:
          "Heavyweight matte black fleece with zero branding. The structured hood sits perfectly without slouching.",
        verified: true,
      },
      {
        slug: "mens-black-hoodie",
        authorName: "Omar Farooq",
        rating: 5,
        comment:
          "Worth every penny. Super warm, clean stitching, and the relaxed silhouette feels genuinely designer.",
        verified: true,
      },
      {
        slug: "mens-formal-shirt",
        authorName: "Arthur Chen",
        rating: 5,
        comment:
          "Crisp poplin weave and impeccable collar roll. Wore it to a formal dinner and received several compliments.",
        verified: true,
      },
      {
        slug: "mens-denim-jeans",
        authorName: "Liam Patel",
        rating: 4,
        comment:
          "Clean indigo tone and comfortable straight taper. True to waist size and nicely finished hardware.",
        verified: true,
      },
      {
        slug: "womens-elegant-dress",
        authorName: "Elena Vance",
        userId: demoCustomer.id,
        rating: 5,
        comment:
          "The champagne drape looks straight out of a Paris runway. Effortlessly flattering and comfortable all evening.",
        verified: true,
      },
      {
        slug: "womens-elegant-dress",
        authorName: "Claire Moreau",
        rating: 5,
        comment:
          "Silky satin-blend weight that doesn't cling. The waist tie creates such a graceful silhouette.",
        verified: true,
      },
      {
        slug: "womens-casual-top",
        authorName: "Sophia Lin",
        rating: 5,
        comment:
          "Breathable ivory linen-cotton blend with delicate sleeves. My go-to top for warm weekends and office days.",
        verified: true,
      },
      {
        slug: "womens-stylish-kurti",
        authorName: "Aisha Siddiqui",
        rating: 5,
        comment:
          "Understated tonal embroidery and gorgeous cotton-silk texture. Feels both modern and deeply refined.",
        verified: true,
      },
      {
        slug: "womens-denim-jeans",
        authorName: "Hannah Weber",
        rating: 4,
        comment:
          "Flattering high waist and lovely vintage wash. Holds its shape nicely without feeling stiff.",
        verified: true,
      },
      {
        slug: "mens-classic-luxury-watch",
        authorName: "Sebastian Cole",
        rating: 5,
        comment:
          "Exceptional build quality for the price. The sunray black dial against brushed steel is timeless minimalism.",
        verified: true,
      },
      {
        slug: "mens-classic-luxury-watch",
        authorName: "Tariq Ahmed",
        rating: 5,
        comment:
          "Arrived beautifully packaged. The calfskin leather strap softened immediately and wears like a much pricier timepiece.",
        verified: true,
      },
      {
        slug: "womens-elegant-wrist-watch",
        authorName: "Isabella Rossi",
        rating: 5,
        comment:
          "Subtle champagne gold finish and pearlescent dial catch the light delicately. So lightweight on the wrist.",
        verified: true,
      },
      {
        slug: "womens-elegant-wrist-watch",
        authorName: "Nadia Karim",
        rating: 5,
        comment:
          "Elegant proportions and easy-adjust mesh clasp. Easily transitions from tailored workwear to evening attire.",
        verified: true,
      },
    ];

    for (const r of reviewEntries) {
      const productId = productMap.get(r.slug);
      if (!productId) continue;
      await prisma.review.create({
        data: {
          productId,
          userId: r.userId ?? null,
          authorName: r.authorName,
          rating: r.rating,
          comment: r.comment,
          verified: r.verified,
        },
      });
    }
  }

  // 5. Seed 2 realistic sample orders for admin dashboard analytics
  const existingOrders = await prisma.order.count();
  if (existingOrders === 0) {
    const dressId = productMap.get("womens-elegant-dress")!;
    const watchId = productMap.get("womens-elegant-wrist-watch")!;
    const hoodieId = productMap.get("mens-black-hoodie")!;
    const menWatchId = productMap.get("mens-classic-luxury-watch")!;

    await prisma.order.create({
      data: {
        orderNumber: "AN-2026-1001",
        userId: demoCustomer.id,
        fullName: "Elena Vance",
        email: "elena.vance@example.com",
        phone: "+1 (555) 234-8910",
        address: "428 Mercer Street, Suite 4B",
        city: "New York",
        postalCode: "10012",
        paymentMethod: PaymentMethod.COD,
        status: OrderStatus.DELIVERED,
        subtotal: 388.0,
        shippingFee: 0.0,
        totalAmount: 388.0,
        items: {
          create: [
            {
              productId: dressId,
              productName: "Women's Elegant Dress",
              productImage: "/images/women-dress.jpg",
              unitPrice: 149.0,
              quantity: 1,
              selectedSize: "S",
              selectedColor: "Champagne Beige",
            },
            {
              productId: watchId,
              productName: "Women's Elegant Wrist Watch",
              productImage: "/images/women-watch.jpg",
              unitPrice: 239.0,
              quantity: 1,
              selectedSize: "30mm",
              selectedColor: "Champagne Gold",
            },
          ],
        },
      },
    });

    await prisma.order.create({
      data: {
        orderNumber: "AN-2026-1002",
        userId: null,
        fullName: "Marcus Hale",
        email: "marcus.hale@example.com",
        phone: "+1 (555) 982-4411",
        address: "1105 Melrose Avenue",
        city: "Los Angeles",
        postalCode: "90046",
        paymentMethod: PaymentMethod.COD,
        status: OrderStatus.CONFIRMED,
        subtotal: 364.0,
        shippingFee: 0.0,
        totalAmount: 364.0,
        items: {
          create: [
            {
              productId: hoodieId,
              productName: "Men's Black Hoodie",
              productImage: "/images/men-hoodie.jpg",
              unitPrice: 95.0,
              quantity: 1,
              selectedSize: "L",
              selectedColor: "Obsidian Black",
            },
            {
              productId: menWatchId,
              productName: "Men's Classic Luxury Watch",
              productImage: "/images/men-watch.jpg",
              unitPrice: 269.0,
              quantity: 1,
              selectedSize: "40mm",
              selectedColor: "Black / Silver",
            },
          ],
        },
      },
    });
  }

  console.log("Seed completed successfully: 3 categories, 10 products, admin & customer users, reviews, and sample orders.");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
