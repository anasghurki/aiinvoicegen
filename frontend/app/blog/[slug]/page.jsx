import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AdSlot from "@/components/AdSlot";
import { BLOG_POSTS, getBlogPost } from "@/lib/blogPosts";

export function generateStaticParams() {
  return BLOG_POSTS.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const post = getBlogPost(slug);
  if (!post) return { title: "Article Not Found" };
  return {
    title: post.title,
    description: post.description,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      type: "article",
      title: post.title,
      description: post.description,
      publishedTime: post.date,
    },
  };
}

export default async function BlogPostPage({ params }) {
  const { slug } = await params;
  const post = getBlogPost(slug);
  if (!post) notFound();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.description,
    datePublished: post.date,
    author: { "@type": "Organization", name: "InvoiceGen" },
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Navbar />
      <main className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
        <Link
          href="/blog"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-600 hover:text-indigo-700"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Blog
        </Link>

        <article className="mt-6">
          <div className="flex items-center gap-3 text-xs text-slate-500">
            <span className="font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              {post.category}
            </span>
            <span>•</span>
            <span>{post.date}</span>
            <span>•</span>
            <span>{post.readTime}</span>
          </div>

          <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
            {post.title}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-slate-600 dark:text-slate-400">
            {post.description}
          </p>

          <div className="my-8">
            <AdSlot slot="blog-inline" />
          </div>

          <div className="space-y-8">
            {post.sections.map((sec) => (
              <section key={sec.heading}>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                  {sec.heading}
                </h2>
                <p className="mt-2.5 text-sm leading-7 text-slate-700 dark:text-slate-300">
                  {sec.body}
                </p>
              </section>
            ))}
          </div>

          <div className="pti-card mt-12 flex flex-col items-start justify-between gap-4 p-6 sm:flex-row sm:items-center">
            <div>
              <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                Ready to put this into practice?
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Create a clean, compliant PDF invoice in seconds with InvoiceGen.
              </p>
            </div>
            <Link href="/invoice-generator" className="pti-btn-primary shrink-0">
              Open Free Generator <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </article>
      </main>
      <Footer />
    </div>
  );
}
