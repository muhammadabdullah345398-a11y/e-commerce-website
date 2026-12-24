"use client";

import React, { useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import { useToast } from "@/components/providers/ToastProvider";

export function NewsletterForm() {
  const { showToast } = useToast();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [subscribed, setSubscribed] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to subscribe right now.");
      } else {
        setSubscribed(true);
        setEmail("");
        showToast(data.message || "Welcome to Atelier Noir Private Access.");
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (subscribed) {
    return (
      <div className="inline-flex items-center gap-2.5 bg-white border border-borderline px-6 py-4 text-sm text-obsidian">
        <Check className="h-4 w-4 text-taupe" />
        <span>You are subscribed to private drops & seasonal invitations.</span>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-md mx-auto">
      <div className="flex flex-col sm:flex-row gap-3">
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter your email address"
          aria-label="Email address for newsletter"
          className="input-field flex-1 bg-white"
        />
        <button
          type="submit"
          disabled={loading}
          className="btn-primary whitespace-nowrap"
        >
          {loading ? "Joining..." : "Subscribe"}
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
      {error && <p className="text-xs text-red-700 mt-2 text-left">{error}</p>}
    </form>
  );
}
