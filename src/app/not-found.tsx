import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function NotFound() {
  return (
    <div className="bg-ivory flex-1 flex items-center justify-center px-4 py-24 text-center">
      <div className="max-w-md space-y-5">
        <p className="eyebrow">Error 404</p>
        <h1 className="font-serif text-5xl font-normal text-obsidian">
          Page Not Found
        </h1>
        <p className="text-sm text-stone leading-relaxed">
          The page or piece you are looking for may have been moved or is no
          longer available.
        </p>
        <div className="pt-3 flex flex-wrap gap-3 justify-center">
          <Link href="/" className="btn-primary">
            Return Home
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <Link href="/shop" className="btn-secondary">
            Browse Collection
          </Link>
        </div>
      </div>
    </div>
  );
}
