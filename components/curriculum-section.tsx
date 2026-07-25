"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Zap, Radio, Cpu, Orbit, ArrowUpRight, CheckCircle2 } from "lucide-react";

const curriculum = [
  {
    part: "الجزء الأول: الفيزياء الكهربية",
    color: "from-cyan-500 to-blue-600",
    glow: "shadow-cyan-500/20",
    chapters: [
      {
        id: "chapter-1",
        title: "الباب الأول: التيار الكهربي وقانون أوم وقوانين كيرشوف",
        desc: "شدة التيار، فرق الجهد، المقاومة الكهربية، وقوانين كيرشوف للدوائر المعقدة.",
        icon: Zap,
        badge: "5 أسابيع",
      },
      {
        id: "chapter-2",
        title: "الباب الثاني: التأثير المغناطيسي للتيار الكهربي وأجهزة القياس",
        desc: "المجال المغناطيسي للسلك والدائري والحلزوني، والقوة والقزم المغناطيسي والجلفانومتر.",
        icon: Orbit,
        badge: "4 أسابيع",
      },
      {
        id: "chapter-3",
        title: "الباب الثالث: الحث الكهرومغناطيسي",
        desc: "قانون فاراداي، الحث الذاتي والمتبادل، المحرك، الدينامو والمحول الكهربي.",
        icon: Radio,
        badge: "5 أسابيع",
      },
      {
        id: "chapter-4",
        title: "الباب الرابع: دوائر التيار المتردد",
        desc: "مفاعلة الحث والسعة، دوائر الرنين، وتدفق التيار المتردد في المكونات المختلفة.",
        icon: Zap,
        badge: "3 أسابيع",
      },
    ],
  },
  {
    part: "الجزء الثاني: الفيزياء الحديثة",
    color: "from-amber-500 to-orange-600",
    glow: "shadow-amber-500/20",
    chapters: [
      {
        id: "chapter-5",
        title: "الباب الخامس: ازدواجية الموجة والجسيم",
        desc: "إشعاع الجسم الأسود، الظاهرة الكهرودوئية، وتأثير كومبتون وميكروسكوب الإلكترونات.",
        icon: Orbit,
        badge: "2 أسابيع",
      },
      {
        id: "chapter-6",
        title: "الباب السادس: الأطياف الذرية",
        desc: "نموذج بور للذرة، طيف الهيدروجين، والأشعة السينية (X-Rays).",
        icon: Cpu,
        badge: "2 أسابيع",
      },
      {
        id: "chapter-7",
        title: "الباب السابع: الليزر",
        desc: "الانبعاث التلقائي والمستحث، إنتاج أجهزة ليزر الهيليوم-نيون وتطبيقته.",
        icon: Zap,
        badge: "2 أسابيع",
      },
      {
        id: "chapter-8",
        title: "الباب الثامن: الإلكترونيات الحديثة",
        desc: "أشباه الموصلات، الوصلة الثنائية (P-N Junction)، الترانزستور، والبوابات المنطقية.",
        icon: Cpu,
        badge: "3 أسابيع",
      },
    ],
  },
];

export function CurriculumSection() {
  const router = useRouter();

  const normalizeChapterId = (chapterId: string) => {
    const match = chapterId.match(/^chapter[-_]?([0-9]+)$/i);
    return match ? `chapter${match[1]}` : chapterId;
  };

  const handleSelectChapter = (chapterId: string) => {
    const normalizedChapterId = normalizeChapterId(chapterId);
    router.push(`/dashboard?chapter=${normalizedChapterId}`);
  };

  return (
    <section id="courses" className="relative py-12 bg-slate-950 text-slate-100 overflow-hidden">
      
      {/* خلفية تزيينية */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-cyan-500/5 rounded-full blur-[150px] pointer-events-none" />

      <div className="container relative z-30 mx-auto px-4 max-w-6xl">
        
        {/* العنوان الرئيسي */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-cyan-500/30 bg-cyan-500/10 text-cyan-400 text-xs font-semibold mb-4">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>خطة المنهج للثانوية العامة 2026</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight bg-gradient-to-r from-slate-100 via-slate-200 to-slate-400 bg-clip-text text-transparent">
            منهج فيزياء <span className="text-amber-400">الصف الثالث الثانوي</span>
          </h2>
          <p className="mt-4 text-slate-400 text-base sm:text-lg font-light">
            مقسم بالتفصيل طبقاً لأحدث مواصفات وزارة التربية والتعليم مع الشرح والمحاكاة وبنك الأسئلة.
          </p>
        </div>

        {/* الأجزاء والأبواب */}
        <div className="space-y-16">
          {curriculum.map((part, pIdx) => (
            <div key={pIdx} className="space-y-6">
              
              {/* عنوان الجزء */}
              <div className="flex items-center gap-4">
                <span className={`h-8 w-2 rounded-full bg-gradient-to-b ${part.color}`} />
                <h3 className="text-2xl font-bold text-slate-100">{part.part}</h3>
              </div>

              {/* شبكة أوراق/أبواب المنهج */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {part.chapters.map((chapter, cIdx) => {
                  const Icon = chapter.icon;
                  return (
                    <div
                      key={cIdx}
                      onClick={() => handleSelectChapter(chapter.id)}
                      className="group relative p-6 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-cyan-500/50 backdrop-blur-md transition-all duration-300 hover:shadow-xl hover:-translate-y-1 cursor-pointer z-40 select-none flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-4 mb-4">
                          <div className="flex items-center gap-3">
                            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-cyan-400 group-hover:text-amber-400 transition-colors">
                              <Icon className="w-6 h-6" />
                            </div>
                            <div>
                              <span className="text-xs text-slate-500 font-mono">الوحدة {cIdx + 1}</span>
                              <h4 className="text-lg font-bold text-slate-200 group-hover:text-cyan-300 transition-colors">
                                {chapter.title}
                              </h4>
                            </div>
                          </div>
                          <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-slate-800 text-slate-400 border border-slate-700/50 whitespace-nowrap">
                            {chapter.badge}
                          </span>
                        </div>

                        <p className="text-slate-400 text-sm font-light leading-relaxed mb-6">
                          {chapter.desc}
                        </p>
                      </div>

                      <div className="flex items-center justify-between pt-4 border-t border-slate-800/60 mt-auto">
                        <span className="text-xs text-slate-500">فيديوهات + بنك أسئلة + محاكاة</span>
                        <span className="inline-flex items-center text-xs text-cyan-400 group-hover:text-cyan-300 font-medium">
                          استعرض الباب
                          <ArrowUpRight className="w-4 h-4 mr-1 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

            </div>
          ))}
        </div>

      </div>
    </section>
  );
}