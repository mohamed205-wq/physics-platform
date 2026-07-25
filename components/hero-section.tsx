"use client";

import React from 'react';
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Zap, Sparkles, ArrowRight, Atom, Orbit, BarChart3 } from "lucide-react";
import { ParticlesBackground } from "./particles-background";

export function HeroSection() {
  const router = useRouter();

  const handleStartLearning = () => {
    router.push("/dashboard?mode=login");
  };

  const handleExploreCurriculum = () => {
    document.getElementById("courses")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleOpenGraphs = () => {
    router.push("/graphs");
  };

  return (
    <section className="relative overflow-hidden pt-32 pb-20 md:pt-40 md:pb-32 bg-slate-950 text-slate-50 min-h-screen flex items-center justify-center">
      
      {/* خلفية الشحنات والكهرباء */}
      <ParticlesBackground />

      {/* هالات التوهج الكهربائي (Glows) */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-cyan-500/15 rounded-full blur-[140px] pointer-events-none z-10" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[350px] h-[350px] bg-amber-500/15 rounded-full blur-[100px] pointer-events-none z-10" />

      <div className="container relative z-20 mx-auto px-4 text-center max-w-5xl">
        
        {/* العنصر المتحرك (مجسم أينشتاين / الذرة الكهربية المتحركة) */}
        <div className="relative mx-auto w-32 h-32 mb-8 flex items-center justify-center">
          {/* هالة ضوئية خلف الرسمة */}
          <div className="absolute inset-0 bg-cyan-500/30 rounded-full blur-xl animate-pulse" />
          
          {/* الحلقات الكهربية التي تدور حول المركز */}
          <div className="absolute inset-0 border-2 border-cyan-400/40 rounded-full animate-[spin_8s_linear_infinite] border-t-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.5)]" />
          <div className="absolute inset-2 border-2 border-amber-400/40 rounded-full animate-[spin_5s_linear_infinite_reverse] border-b-amber-400" />
          
          {/* أيقونة الذرة والفيزياء المركزية */}
          <div className="relative z-10 p-5 rounded-full bg-slate-900/90 border border-cyan-500/50 shadow-2xl backdrop-blur-sm">
            <Atom className="w-12 h-12 text-cyan-400 animate-spin-slow" />
          </div>
        </div>

        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-cyan-500/30 bg-cyan-500/10 text-cyan-400 text-xs md:text-sm font-medium mb-6 backdrop-blur-md">
          <Zap className="w-4 h-4 text-amber-400 fill-amber-400 animate-bounce" />
          <span>الجيل الجديد لتعلم الفيزياء والكهربية</span>
        </div>

        {/* Main Headline */}
        <h1 className="text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tight mb-6 leading-tight">
          اكتشف أسرار <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-sky-300 to-amber-300">الفيزياء</span> بأسلوب عصري
        </h1>

        {/* Subtitle */}
        <p className="text-lg md:text-xl text-slate-400 mb-10 max-w-2xl mx-auto font-light leading-relaxed">
          منصة تعليمية متكاملة تدمج بين التفاعل الذكي، المحاكاة البصرية للدوائر الكهربية، والشغف بالعلوم للوصول إلى القمة.
        </p>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Button
            size="lg"
            onClick={handleStartLearning}
            className="w-full sm:w-auto bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold px-8 py-6 rounded-xl shadow-[0_0_30px_rgba(6,182,212,0.5)] transition-all"
          >
            ابدأ رحلة التعلم
            <ArrowRight className="w-5 h-5 mr-2 rotate-180" />
          </Button>

          <Button
            size="lg"
            variant="outline"
            onClick={handleExploreCurriculum}
            className="w-full sm:w-auto border-slate-800 hover:bg-slate-900 text-slate-300 px-8 py-6 rounded-xl"
          >
            <Orbit className="w-5 h-5 ml-2 text-cyan-400" />
            استكشف المنهج
          </Button>

          <Button
            size="lg"
            variant="outline"
            onClick={handleOpenGraphs}
            className="w-full sm:w-auto border-cyan-500/30 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 px-8 py-6 rounded-xl"
          >
            <BarChart3 className="w-5 h-5 ml-2 text-cyan-400" />
            الرسوم التفاعلية
          </Button>
        </div>

        {/* Highlights Bar */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-6 mt-16 pt-8 border-t border-slate-800/60 text-slate-400 text-sm">
          <div className="flex items-center justify-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>شرح مبسط وعميق</span>
          </div>
          <div className="flex items-center justify-center gap-2">
            <Zap className="w-4 h-4 text-cyan-400" />
            <span>تجربة تفاعلية 100%</span>
          </div>
          <div className="flex items-center justify-center justify-self-center col-span-2 md:col-span-1 gap-2">
            <Atom className="w-4 h-4 text-sky-400" />
            <span>تطبيقات عملية للكهربية</span>
          </div>
        </div>

      </div>
    </section>
  );
}