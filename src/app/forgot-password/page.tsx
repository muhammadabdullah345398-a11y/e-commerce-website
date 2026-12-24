"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, ArrowLeft } from "lucide-react";
import { useToast } from "@/components/providers/ToastProvider";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const { showToast } = useToast();

  const [step, setStep] = useState<"request" | "reset" | "done">("request");
  const [email, setEmail] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [demoTokenNotice, setDemoTokenNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to initiate password reset.");
        return;
      }
      if (data.devResetToken) {
        setDemoTokenNotice(data.devResetToken);
        setResetToken(data.devResetToken);
      }
      setStep("reset");
      showToast("Password reset token generated.", "info");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: resetToken, password: newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to reset password.");
        return;
      }
      setStep("done");
      showToast("Password updated successfully.");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-ivory flex-1 flex items-center justify-center px-4 py-16 lg:py-24">
      <div className="bg-white border border-borderline p-8 sm:p-10 w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <p className="eyebrow">Account Recovery</p>
          <h1 className="font-serif text-3xl font-normal text-obsidian">
            {step === "done" ? "Password Updated" : "Reset Password"}
          </h1>
          <p className="text-xs text-stone">
            {step === "request" &&
              "Enter your account email to receive a secure password reset token."}
            {step === "reset" &&
              "Enter the reset token and choose a strong new password."}
            {step === "done" &&
              "Your password has been securely updated. You may now sign in."}
          </p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 text-xs">
            {error}
          </div>
        )}

        {step === "request" && (
          <form onSubmit={handleRequest} className="space-y-4">
            <div>
              <label className="label-editorial">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="input-field"
              />
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading ? "Generating Token..." : "Send Reset Link"}
            </button>
          </form>
        )}

        {step === "reset" && (
          <form onSubmit={handleReset} className="space-y-4">
            {demoTokenNotice && (
              <div className="bg-sand/40 border border-taupe/40 px-4 py-3 text-[11px] text-charcoal break-all">
                <strong className="uppercase tracking-wider block mb-1 text-obsidian">
                  Development Reset Token (No SMTP Configured)
                </strong>
                <code>{demoTokenNotice}</code>
              </div>
            )}
            <div>
              <label className="label-editorial">Reset Token</label>
              <input
                type="text"
                required
                value={resetToken}
                onChange={(e) => setResetToken(e.target.value)}
                placeholder="Paste reset token"
                className="input-field font-mono text-xs"
              />
            </div>
            <div>
              <label className="label-editorial">New Password</label>
              <input
                type="password"
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Minimum 8 characters"
                className="input-field"
              />
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading ? "Updating..." : "Update Password"}
            </button>
          </form>
        )}

        {step === "done" && (
          <div className="text-center space-y-5 pt-2">
            <div className="h-12 w-12 mx-auto rounded-full bg-obsidian text-ivory flex items-center justify-center">
              <Check className="h-6 w-6" />
            </div>
            <button
              type="button"
              onClick={() => router.push("/login")}
              className="btn-primary w-full"
            >
              Return to Sign In
            </button>
          </div>
        )}

        <div className="pt-4 border-t border-borderline text-center">
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 text-xs text-stone hover:text-obsidian transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
