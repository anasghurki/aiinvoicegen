import React from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AdSlot from "@/components/AdSlot";
import { BLOG_POSTS } from "@/lib/blogPosts";

export const metadata = {
  title: "Invoicing Blog — Guides for Freelancers & Small Businesses",
  description:
    "Practical guides on creating professional invoices, calculating invoice tax and discounts, invoice vs receipt, and getting paid faster.",
  alternates: { canonical: "/blog" },
};

export default function BlogIndexPage() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h1 className="text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
            Invoicing Guides & Resources
          </h1>
          <p className="mt-3 text-base text-slate-600 dark:text-slate-400">
            Actionable articles on billing best practices, tax calculations, and getting paid on time.
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {BLOG_POSTS.map((post) => (
            <Link
              key={post.slug}
              href={`/blog/${post.slug}`}
              className="pti-card group flex flex-col justify-between p-6 transition-all hover:border-indigo-300"
            >
              <div>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                    {post.category}
                  </span>
                  <span className="text-slate-400">{post.readTime}</span>
                </div>
                <h2 className="mt-2.5 text-lg font-semibold text-slate-900 group-hover:text-indigo-600 dark:text-white">
                  {post.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {post.description}
                </p>
              </div>
              <div className="mt-5 text-xs font-medium text-indigo-600 dark:text-indigo-400">
                Read article →
              </div>
            </Link>
          ))}
        </div>

        <div className="mt-12">
          <AdSlot slot="blog-inline" />
        </div>
      </main>
      <Footer />
    </div>
  );
}
