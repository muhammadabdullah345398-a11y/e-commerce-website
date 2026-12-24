"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";
import { useToast } from "@/components/providers/ToastProvider";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect") || "/account";
  const { setUser } = useAuth();
  const { showToast } = useToast();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Invalid credentials.");
        return;
      }
      setUser(data.user);
      showToast(`Welcome back, ${data.user.name.split(" ")[0]}`);
      const target =
        data.user.role === "ADMIN" && redirect === "/account"
          ? "/admin"
          : redirect;
      router.push(target);
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white border border-borderline p-8 sm:p-10 w-full max-w-md space-y-6">
      <div className="text-center space-y-2">
        <p className="eyebrow">Welcome Back</p>
        <h1 className="font-serif text-3xl font-normal text-obsidian">
          Sign In
        </h1>
        <p className="text-xs text-stone">
          Access your saved addresses, orders, and wishlist.
        </p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 text-xs">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="label-editorial">Email Address</label>
          <input
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="input-field"
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="label-editorial mb-0">Password</label>
            <Link
              href="/forgot-password"
              className="text-[11px] text-taupe hover:text-obsidian transition-colors"
            >
              Forgot Password?
            </Link>
          </div>
          <input
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            className="input-field"
          />
        </div>

        <button type="submit" disabled={loading} className="btn-primary w-full">
          {loading ? "Signing In..." : "Sign In"}
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </form>

      <div className="pt-4 border-t border-borderline text-center text-xs text-stone">
        New to Atelier Noir?{" "}
        <Link
          href="/register"
          className="text-obsidian font-medium underline underline-offset-4 hover:text-taupe"
        >
          Create an account
        </Link>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="bg-ivory flex-1 flex items-center justify-center px-4 py-16 lg:py-24">
      <Suspense fallback={<div className="text-xs text-stone">Loading...</div>}>
        <LoginForm />
      </Suspense>
    </div>
  );
}
