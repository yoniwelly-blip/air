"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Loader2, ArrowLeft, Calendar } from "lucide-react";

type News = {
  id: string;
  title: string;
  image: string;
  excerpt: string;
  content: string;
  createdAt: string;
};

export default function NewsDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [article, setArticle] = useState<News | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchArticle() {
      try {
        const res = await fetch(`/api/news/${id}`);
        if (res.ok) {
          const data = await res.json();
          setArticle(data);
        } else {
          router.push("/news");
        }
      } catch (error) {
        console.error("Failed to fetch news article:", error);
        router.push("/news");
      } finally {
        setIsLoading(false);
      }
    }
    
    if (id) fetchArticle();
  }, [id, router]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white flex justify-center items-center">
        <Loader2 className="w-12 h-12 animate-spin text-brand-gold" />
      </div>
    );
  }

  if (!article) return null;

  return (
    <div className="bg-white text-gray-900 min-h-screen antialiased pb-28 pt-10">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <Link href="/news" className="inline-flex items-center gap-2 text-sm font-semibold text-brand-900 hover:text-brand-gold transition-colors mb-8">
          <ArrowLeft className="w-4 h-4" /> Back to News
        </Link>

        <div className="space-y-6">
          <div className="flex items-center gap-2 text-sm font-bold text-gray-500 uppercase tracking-widest">
            <Calendar className="w-4 h-4" />
            {new Date(article.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight text-gray-900">
            {article.title}
          </h1>

          <div className="relative w-full h-[400px] sm:h-[500px] rounded-3xl overflow-hidden shadow-lg mt-8 mb-12">
            <Image
              src={article.image}
              alt={article.title}
              fill
              className="object-cover"
              unoptimized={article.image.startsWith("http")}
              priority
            />
          </div>

          <div className="prose prose-lg prose-gray max-w-none prose-p:leading-relaxed prose-headings:font-bold prose-a:text-brand-gold hover:prose-a:text-brand-900">
            {article.content.split('\n').map((paragraph, idx) => (
              paragraph.trim() ? <p key={idx} className="mb-6">{paragraph}</p> : <br key={idx} />
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
