"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Cpu, Zap, Play, RotateCcw, Sliders, CheckCircle2, Sparkles, Activity } from "lucide-react";
import { Button } from "@/components/ui/button";

export function SimulationShowcase() {
  const router = useRouter();

  const handleOpenLab = () => {
    router.push("/simulation");
  };

  return (
    <section id="simulations" className="relative py-24 bg-slate-950 text-slate-100 overflow-hidden border-t border-slate-900">
      {/* هالات خلفية ملوّنة */}
      <div className="absolute top-1/2 right-10 w-80 h-80 bg-cyan-500/10 rounded-full blur-[130px] pointer-events-none" />
      <div className="absolute bottom-10 left-10 w-80 h-80 bg-amber-500/10 rounded-full blur-[130px] pointer-events-none" />

      <div className="container relative z-10 mx-auto px-4 max-w-6xl">
        
        {/* رأس القسم */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-cyan-500/30 bg-cyan-500/10 text-cyan-400 text-xs font-semibold mb-4">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>معمل الفيزياء التفاعلي</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight bg-gradient-to-r from-slate-100 via-slate-200 to-slate-400 bg-clip-text text-transparent">
            جرّب المعمل الافتراضي بأسلوب <span className="text-cyan-400">تفاعلي حي</span>
          </h2>
          <p className="mt-4 text-slate-400 text-base sm:text-lg font-light">
            ابنِ الدوائر الكهربية بيديك، غيّر المقاومة وفرق الجهد، وشاهد التغيرات في شدة التيار والمجال المغناطيسي في نفس اللحظة.
          </p>
        </div>

        {/* واجهة محاكاة وهمية (Mock Simulator Window) */}
        <div className="relative rounded-2xl border border-slate-800 bg-slate-900/60 backdrop-blur-2xl shadow-[0_20px_50px_rgba(0,0,0,0.6)] overflow-hidden">
          
          {/* الشريط العلوي للنافذة */}
          <div className="flex items-center justify-between px-6 py-4 bg-slate-950/80 border-b border-slate-800/80">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-rose-500/80" />
              <div className="w-3 h-3 rounded-full bg-amber-500/80" />
              <div className="w-3 h-3 rounded-full bg-emerald-500/80" />
              <span className="mr-4 text-xs font-mono text-slate-400">PhysX Lab v2.4 — [تجربة قانون أوم للدوائر المغلقة]</span>
            </div>
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="ghost"
                onClick={handleOpenLab}
                className="h-8 text-xs text-slate-400 hover:text-slate-200"
              >
                <RotateCcw className="w-3.5 h-3.5 ml-1" /> إعطاء ضبط
              </Button>
              <Button
                size="sm"
                onClick={handleOpenLab}
                className="h-8 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs"
              >
                <Play className="w-3.5 h-3.5 ml-1 fill-slate-950" /> تشغيل الدائرة
              </Button>
            </div>
          </div>

          {/* محتوى المحاكاة (الشاشة والتصميم) */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 p-6">
            
            {/* اللوحة الرئيسية لمسرح المحاكاة */}
            <div className="lg:col-span-2 relative min-h-[320px] sm:min-h-[380px] rounded-xl bg-slate-950 border border-slate-800/80 p-6 flex flex-col justify-between overflow-hidden">
              
              {/* شبكة الخلفية للمعمل */}
              <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:16px_16px] opacity-40 pointer-events-none" />

              {/* عناصر الدائرة التفاعلية المشروحة */}
              <div className="relative z-10 flex items-center justify-between">
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-mono">
                  <Activity className="w-4 h-4 animate-pulse" />
                  <span>الدائرة مغلقة (التيار يعمل)</span>
                </div>
                <div className="text-xs font-mono text-cyan-400 bg-cyan-500/10 px-3 py-1.5 rounded-lg border border-cyan-500/30">
                  I = 2.4 Amperes
                </div>
              </div>

              {/* الرسم التخطيطي الافتراضي للفيزياء */}
              <div className="relative z-10 my-auto flex items-center justify-center gap-6 sm:gap-12 py-8">
                {/* البطارية */}
                <div className="flex flex-col items-center gap-2 group cursor-pointer">
                  <div className="w-16 h-16 rounded-xl bg-slate-900 border-2 border-amber-400 flex items-center justify-center text-amber-400 shadow-[0_0_15px_rgba(251,191,36,0.3)]">
                    <Zap className="w-8 h-8" />
                  </div>
                  <span className="text-xs font-mono text-slate-300">V = 12 Volt</span>
                </div>

                {/* أسلاك مع تأثير النبض الكهربي */}
                <div className="flex-1 h-0.5 bg-gradient-to-r from-amber-400 via-cyan-400 to-sky-400 relative">
                  <div className="absolute -top-1 left-1/2 w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
                </div>

                {/* المقاومة */}
                <div className="flex flex-col items-center gap-2 group cursor-pointer">
                  <div className="w-16 h-16 rounded-xl bg-slate-900 border-2 border-cyan-400 flex items-center justify-center text-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.3)]">
                    <Sliders className="w-8 h-8" />
                  </div>
                  <span className="text-xs font-mono text-slate-300">R = 5 Ohm</span>
                </div>
              </div>

              {/* قيم حية وتحليلات */}
              <div className="relative z-10 grid grid-cols-3 gap-2 text-center text-xs border-t border-slate-800/80 pt-4">
                <div>
                  <span className="text-slate-500 block">شدة التيار (I)</span>
                  <span className="font-mono text-cyan-400 font-bold">2.4 A</span>
                </div>
                <div>
                  <span className="text-slate-500 block">القدرة المستهلكة (P)</span>
                  <span className="font-mono text-amber-400 font-bold">28.8 W</span>
                </div>
                <div>
                  <span className="text-slate-500 block">الشغل الكلي (W)</span>
                  <span className="font-mono text-emerald-400 font-bold">144 Joule</span>
                </div>
              </div>

            </div>

            {/* شريط التحكم الجانبي والذكاء الاصطناعي */}
            <div className="space-y-4 flex flex-col justify-between">
              
              {/* التحكم بالمتغيرات */}
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-4">
                <h4 className="text-xs font-bold text-slate-300 flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-cyan-400" /> تعديل قيم الدائرة
                </h4>
                
                <div className="space-y-2">
                  <div className="flex justify-between text-xs text-slate-400">
                    <span>القوة الدفعية (V_b)</span>
                    <span className="text-cyan-400 font-mono">12V</span>
                  </div>
                  <input type="range" min="1" max="24" defaultValue="12" className="w-full accent-cyan-400 cursor-pointer bg-slate-800 h-1.5 rounded-lg" />
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-xs text-slate-400">
                    <span>المقاومة الخارجية (R)</span>
                    <span className="text-amber-400 font-mono">5Ω</span>
                  </div>
                  <input type="range" min="1" max="20" defaultValue="5" className="w-full accent-amber-400 cursor-pointer bg-slate-800 h-1.5 rounded-lg" />
                </div>
              </div>

              {/* المساعد الذكي AI Physics Assistant */}
              <div className="p-4 rounded-xl bg-gradient-to-b from-cyan-950/30 to-slate-950 border border-cyan-500/30">
                <div className="flex items-center gap-2 mb-2 text-cyan-400 font-bold text-xs">
                  <Cpu className="w-4 h-4 animate-bounce" />
                  <span>PhysX AI Assistant</span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed font-light">
                  &quot;لاحظ أنه عند زيادة المقاومة الخارجية R إلى ضعف القيمة، تنخفض شدة التيار للنصف تبعاً لعلاقة قانون أوم عكسياً.&quot;
                </p>
                <div className="mt-3 flex items-center gap-1.5 text-[10px] text-emerald-400">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>ملاحظة دراسية دقيقة متوافقة مع الامتحان</span>
                </div>
              </div>

            </div>

          </div>

        </div>

      </div>
    </section>
  );
}