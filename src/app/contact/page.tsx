"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Mail, MessageSquare, Clock, CheckCircle2, Send } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setSubmitted(true);
  };

  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-12 sm:px-6">
      <div className="mb-8 space-y-2">
        <div className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1 text-xs font-medium text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
          <Mail className="h-3.5 w-3.5 text-[#4F46E5] dark:text-indigo-400" />
          Contact Us
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
          Get in touch with PixelMart
        </h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Questions about orders, licenses, seller applications, or account
          access? Reach out and our team will respond promptly.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          <Card className="p-5 dark:border-zinc-800 dark:bg-zinc-950">
            <div className="flex items-start gap-3">
              <Mail className="mt-0.5 h-4 w-4 text-[#4F46E5] dark:text-indigo-400" />
              <div>
                <h2 className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                  Support Email
                </h2>
                <a
                  href="mailto:hello@pixelmart.example"
                  className="mt-0.5 inline-block text-xs text-[#4F46E5] hover:underline dark:text-indigo-400"
                >
                  hello@pixelmart.example
                </a>
              </div>
            </div>
          </Card>

          <Card className="p-5 dark:border-zinc-800 dark:bg-zinc-950">
            <div className="flex items-start gap-3">
              <Clock className="mt-0.5 h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              <div>
                <h2 className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                  Response Window
                </h2>
                <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                  Typically within 1 business day (Sunday–Thursday, 9:00 AM –
                  6:00 PM BST).
                </p>
              </div>
            </div>
          </Card>

          <Card className="p-5 dark:border-zinc-800 dark:bg-zinc-950">
            <div className="flex items-start gap-3">
              <MessageSquare className="mt-0.5 h-4 w-4 text-amber-500" />
              <div>
                <h2 className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                  Looking for quick answers?
                </h2>
                <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                  Check the{" "}
                  <Link
                    href="/help"
                    className="font-medium text-[#4F46E5] hover:underline dark:text-indigo-400"
                  >
                    Help Center
                  </Link>{" "}
                  for download, review, and payout guides.
                </p>
              </div>
            </div>
          </Card>
        </div>

        <div className="lg:col-span-7">
          <Card className="p-6 dark:border-zinc-800 dark:bg-zinc-950">
            {submitted ? (
              <div className="py-8 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400">
                  <CheckCircle2 className="h-6 w-6" />
                </div>
                <h2 className="mt-4 text-lg font-semibold text-zinc-950 dark:text-zinc-50">
                  Message received
                </h2>
                <p className="mt-1.5 text-sm text-zinc-500 dark:text-zinc-400">
                  Thanks, {name}. We have noted your inquiry and will follow up
                  at <span className="font-medium">{email}</span>.
                </p>
                <div className="mt-6">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setSubmitted(false);
                      setName("");
                      setEmail("");
                      setSubject("");
                      setMessage("");
                    }}
                  >
                    Send Another Message
                  </Button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    id="contact-name"
                    label="Full Name"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                  />
                  <Input
                    id="contact-email"
                    label="Email Address"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@studio.com"
                  />
                </div>

                <Input
                  id="contact-subject"
                  label="Subject"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Order help, licensing, or creator support"
                />

                <div className="space-y-1.5">
                  <label
                    htmlFor="contact-message"
                    className="block text-sm font-medium text-zinc-900 dark:text-zinc-200"
                  >
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    rows={5}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="How can we help?"
                    className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-950 placeholder:text-zinc-400 focus:border-[#4F46E5] focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
                  />
                </div>

                <Button type="submit" className="w-full sm:w-auto">
                  <Send className="h-4 w-4" />
                  Send Message
                </Button>
              </form>
            )}
          </Card>
        </div>
      </div>
    </main>
  );
}
