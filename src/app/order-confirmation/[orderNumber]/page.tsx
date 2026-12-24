import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Check, Package, MapPin, Banknote, ArrowRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function OrderConfirmationPage({
  params,
}: {
  params: Promise<{ orderNumber: string }>;
}) {
  const { orderNumber } = await params;

  const order = await prisma.order.findUnique({
    where: { orderNumber },
    include: { items: true },
  });

  if (!order) {
    notFound();
  }

  return (
    <div className="bg-ivory flex-1 py-14 lg:py-20">
      <div className="section-container max-w-3xl">
        <div className="bg-white border border-borderline p-8 sm:p-12 space-y-8">
          <div className="text-center space-y-3 pb-8 border-b border-borderline">
            <div className="h-14 w-14 mx-auto rounded-full bg-obsidian text-ivory flex items-center justify-center">
              <Check className="h-7 w-7" />
            </div>
            <p className="eyebrow pt-2">Order Confirmed</p>
            <h1 className="font-serif text-3xl sm:text-4xl font-normal text-obsidian">
              Thank You, {order.fullName.split(" ")[0]}
            </h1>
            <p className="text-sm text-stone max-w-md mx-auto">
              Your order has been registered and is now being prepared by our
              atelier team.
            </p>
            <div className="pt-2 inline-flex items-center gap-3 bg-sand/40 border border-borderline px-5 py-2.5 text-xs">
              <span className="uppercase tracking-editorial text-stone">
                Order Number
              </span>
              <span className="font-mono font-semibold text-obsidian">
                {order.orderNumber}
              </span>
            </div>
          </div>

          {/* Meta Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-sm pb-8 border-b border-borderline">
            <div className="space-y-1.5">
              <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-editorial text-stone">
                <MapPin className="h-3.5 w-3.5 text-taupe" />
                Shipping To
              </div>
              <p className="font-medium text-obsidian">{order.fullName}</p>
              <p className="text-xs text-stone">{order.address}</p>
              <p className="text-xs text-stone">
                {order.city}, {order.postalCode}
              </p>
              <p className="text-xs text-stone">{order.phone}</p>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-editorial text-stone">
                <Banknote className="h-3.5 w-3.5 text-taupe" />
                Payment
              </div>
              <p className="font-medium text-obsidian">Cash on Delivery</p>
              <p className="text-xs text-stone">
                Amount due upon delivery: {formatPrice(Number(order.totalAmount))}
              </p>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-editorial text-stone">
                <Package className="h-3.5 w-3.5 text-taupe" />
                Status
              </div>
              <span className="inline-block bg-sand text-obsidian text-[11px] font-medium uppercase tracking-wider px-2.5 py-1">
                {order.status}
              </span>
              <p className="text-xs text-stone">
                {new Date(order.createdAt).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </p>
            </div>
          </div>

          {/* Items */}
          <div className="space-y-4">
            <h2 className="text-xs font-medium uppercase tracking-editorial text-stone">
              Order Items
            </h2>
            <ul className="divide-y divide-borderline">
              {order.items.map((item) => (
                <li key={item.id} className="py-4 flex items-center gap-4">
                  <div className="relative w-16 h-20 bg-mist shrink-0 overflow-hidden">
                    <Image
                      src={item.productImage}
                      alt={item.productName}
                      fill
                      sizes="64px"
                      className="object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-obsidian">
                      {item.productName}
                    </p>
                    <p className="text-xs text-stone mt-0.5">
                      {item.selectedSize ?? "Standard"} ·{" "}
                      {item.selectedColor ?? "Default"} · Qty {item.quantity}
                    </p>
                  </div>
                  <p className="text-sm font-medium text-obsidian">
                    {formatPrice(Number(item.unitPrice) * item.quantity)}
                  </p>
                </li>
              ))}
            </ul>
          </div>

          {/* Totals */}
          <div className="pt-6 border-t border-borderline space-y-2 text-sm">
            <div className="flex justify-between text-stone">
              <span>Subtotal</span>
              <span className="text-obsidian">
                {formatPrice(Number(order.subtotal))}
              </span>
            </div>
            <div className="flex justify-between text-stone">
              <span>Shipping</span>
              <span className="text-obsidian">
                {Number(order.shippingFee) === 0
                  ? "Complimentary"
                  : formatPrice(Number(order.shippingFee))}
              </span>
            </div>
            <div className="flex justify-between items-baseline pt-3 border-t border-borderline font-medium">
              <span className="uppercase tracking-editorial text-xs text-obsidian">
                Total
              </span>
              <span className="text-2xl text-obsidian">
                {formatPrice(Number(order.totalAmount))}
              </span>
            </div>
          </div>

          <div className="pt-4 flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/shop" className="btn-primary">
              Continue Shopping
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link href="/account/orders" className="btn-secondary">
              View My Orders
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
