import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default async function ChapterPage({ params }: { params: Promise<{ chapterId: string }> }) {
  const resolvedParams = await params;
  const chapterId = resolvedParams.chapterId;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-8" dir="rtl">
      <div className="max-w-4xl mx-auto">
        <Link 
          href="/dashboard" 
          className="inline-flex items-center gap-2 text-cyan-400 hover:text-cyan-300 mb-8 transition-colors"
        >
          <ArrowRight className="w-4 h-4" />
          العودة لوحة التحكم
        </Link>
        
        <div className="p-8 rounded-2xl bg-slate-900/50 border border-slate-800 backdrop-blur-md">
          <span className="text-xs font-mono text-cyan-400 bg-cyan-500/10 px-3 py-1 rounded-full border border-cyan-500/20">
            معرف الباب: {chapterId}
          </span>
          <h1 className="text-3xl font-bold mt-4 mb-4 text-slate-100">
            محتويات وشرح الفيديوهات والأسئلة
          </h1>
          <p className="text-slate-400">
            هنا سيتم عرض محتوى الباب بالكامل، الفيديوهات التعليمية، بنك الأسئلة، وتجارب المحاكاة التفاعلية.
          </p>
        </div>
      </div>
    </div>
  );
}