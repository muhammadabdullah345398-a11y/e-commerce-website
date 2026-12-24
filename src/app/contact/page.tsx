"use client";

import React, { useState } from "react";
import { MapPin, Phone, Mail, Clock, Check } from "lucide-react";
import { useToast } from "@/components/providers/ToastProvider";

export default function ContactPage() {
  const { showToast } = useToast();
  const [form, setForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to send message.");
      } else {
        setSent(true);
        setForm({ name: "", email: "", subject: "", message: "" });
        showToast("Your message has been received by our concierge.");
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-ivory flex-1">
      <section className="bg-sand/30 border-b border-borderline py-14 lg:py-16">
        <div className="section-container text-center max-w-2xl mx-auto">
          <p className="eyebrow mb-2">Client Concierge</p>
          <h1 className="font-serif text-4xl sm:text-5xl font-normal text-obsidian">
            Contact Us
          </h1>
          <p className="text-sm text-stone mt-3 leading-relaxed">
            Our dedicated styling and client care team is available to assist
            with sizing, orders, and timepiece inquiries.
          </p>
        </div>
      </section>

      <section className="section-container py-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Info Column */}
          <div className="lg:col-span-5 space-y-8">
            <div className="space-y-6">
              {[
                {
                  icon: MapPin,
                  title: "Flagship Boutique",
                  line1: "428 Mercer Street, SoHo",
                  line2: "New York, NY 10012",
                },
                {
                  icon: Phone,
                  title: "Telephone",
                  line1: "+1 (555) 019-2834",
                  line2: "WhatsApp & Concierge Support",
                },
                {
                  icon: Mail,
                  title: "Email",
                  line1: "concierge@ateliernoir.com",
                  line2: "Typical response within 24 hours",
                },
                {
                  icon: Clock,
                  title: "Boutique Hours",
                  line1: "Mon – Sat: 10:00 AM – 7:00 PM",
                  line2: "Sunday: 12:00 PM – 6:00 PM",
                },
              ].map(({ icon: Icon, title, line1, line2 }) => (
                <div key={title} className="flex items-start gap-4">
                  <div className="h-11 w-11 bg-white border border-borderline flex items-center justify-center shrink-0">
                    <Icon className="h-4 w-4 text-taupe" />
                  </div>
                  <div>
                    <h3 className="text-xs font-medium uppercase tracking-editorial text-obsidian">
                      {title}
                    </h3>
                    <p className="text-sm text-charcoal mt-1">{line1}</p>
                    <p className="text-xs text-stone mt-0.5">{line2}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-7">
            <div className="bg-white border border-borderline p-8 sm:p-10">
              {sent ? (
                <div className="text-center py-12 space-y-4">
                  <div className="h-14 w-14 mx-auto rounded-full bg-sand/60 flex items-center justify-center">
                    <Check className="h-6 w-6 text-obsidian" />
                  </div>
                  <h2 className="font-serif text-3xl text-obsidian">
                    Message Received
                  </h2>
                  <p className="text-sm text-stone max-w-md mx-auto">
                    Thank you for reaching out to Atelier Noir. A concierge
                    specialist will reply to your inquiry shortly.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSent(false)}
                    className="btn-secondary mt-4"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <h2 className="font-serif text-2xl text-obsidian pb-4 border-b border-borderline">
                    Send an Inquiry
                  </h2>

                  {error && (
                    <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 text-xs">
                      {error}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label className="label-editorial">Full Name</label>
                      <input
                        type="text"
                        required
                        value={form.name}
                        onChange={(e) =>
                          setForm((f) => ({ ...f, name: e.target.value }))
                        }
                        placeholder="Your name"
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className="label-editorial">Email Address</label>
                      <input
                        type="email"
                        required
                        value={form.email}
                        onChange={(e) =>
                          setForm((f) => ({ ...f, email: e.target.value }))
                        }
                        placeholder="you@example.com"
                        className="input-field"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="label-editorial">Subject</label>
                    <input
                      type="text"
                      required
                      value={form.subject}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, subject: e.target.value }))
                      }
                      placeholder="Order inquiry, sizing assistance, returns..."
                      className="input-field"
                    />
                  </div>

                  <div>
                    <label className="label-editorial">Message</label>
                    <textarea
                      required
                      rows={5}
                      value={form.message}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, message: e.target.value }))
                      }
                      placeholder="How may we assist you?"
                      className="input-field resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="btn-primary w-full sm:w-auto"
                  >
                    {loading ? "Sending..." : "Send Message"}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
