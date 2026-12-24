"use client";

import React from "react";
import Link from "next/link";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="bg-ivory flex-1 flex items-center justify-center px-4 py-24 text-center">
      <div className="max-w-md space-y-5">
        <p className="eyebrow">Unexpected Issue</p>
        <h1 className="font-serif text-4xl font-normal text-obsidian">
          Something Went Wrong
        </h1>
        <p className="text-sm text-stone leading-relaxed">
          {error?.message || "We encountered an issue loading this page."}
        </p>
        <div className="pt-3 flex flex-wrap gap-3 justify-center">
          <button type="button" onClick={reset} className="btn-primary">
            Try Again
          </button>
          <Link href="/" className="btn-secondary">
            Go Home
          </Link>
        </div>
      </div>
    </div>
  );
}
