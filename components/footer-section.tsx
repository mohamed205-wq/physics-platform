"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Atom, Star, ArrowRight, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";

const stats = [
  { value: "+15,000", label: "طالب ثانوية عامة" },
  { value: "98%", label: "نسبة التفوق في الفيزياء" },
  { value: "+250", label: "ساعة محاكاة وشرح تفاعلي" },
  { value: "4.9/5", label: "تقييم أعداده الأوائل" },
];

const testimonials = [
  {
    name: "أحمد محمود",
    role: "دفعة ثانوية عامة 2025 - (99% في الفيزياء)",
    text: "المحاكاة التفاعلية لقوانين كيرشوف والدينامو خلّت الفيزياء أسهل مادة عندي، كنت بشوف الشحنات الكهربية بتتحرك قدام عيني بدلاً من حفظ القوانين الصماء!",
    rating: 5,
  },
  {
    name: "مريم خالد",
    role: "دفعة ثانوية عامة 2025",
    text: "الـ PhysX AI Assistant كان بينبهني للغلطات الصغيرة في حل المسائل المعقدة قبل ما أدخل الامتحان. المنصة دي بجد نقلة نوعية في التعليم.",
    rating: 5,
  },
];

export function FooterSection() {
  const router = useRouter();
  const [hasActiveUser, setHasActiveUser] = useState(false);

  useEffect(() => {
    const syncUserState = () => {
      if (typeof window === "undefined") return;
      const activeUser = window.localStorage.getItem("physics-platform-active-user");
      setHasActiveUser(Boolean(activeUser));
    };

    syncUserState();
    window.addEventListener("storage", syncUserState);
    return () => window.removeEventListener("storage", syncUserState);
  }, []);

  const handleRegisterClick = () => {
    router.push("/dashboard?mode=register");
  };

  return (
    <footer className="relative bg-slate-950 text-slate-100 overflow-hidden border-t border-slate-900">
      
      {/* 1. قسم الإحصائيات وآراء الطلاب */}
      <div className="py-20 border-b border-slate-900">
        <div className="container mx-auto px-4 max-w-6xl">
          
          {/* الإحصائيات */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-20 text-center">
            {stats.map((stat, idx) => (
              <div key={idx} className="p-6 rounded-2xl bg-slate-900/30 border border-slate-800/60 backdrop-blur-md">
                <p className="text-3xl sm:text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-amber-300 font-mono mb-2">
                  {stat.value}
                </p>
                <p className="text-xs sm:text-sm text-slate-400 font-light">{stat.label}</p>
              </div>
            ))}
          </div>

          {/* آراء الطلاب */}
          <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8">
            {testimonials.map((t, idx) => (
              <div key={idx} className="p-6 rounded-2xl bg-slate-900/50 border border-slate-800 relative space-y-4">
                <div className="flex text-amber-400 gap-1">
                  {[...Array(t.rating)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-amber-400" />
                  ))}
                </div>
                <p className="text-sm text-slate-300 font-light leading-relaxed">&quot;{t.text}&quot;</p>
                <div>
                  <h4 className="text-sm font-bold text-slate-100">{t.name}</h4>
                  <p className="text-xs text-cyan-400">{t.role}</p>
                </div>
              </div>
            ))}
          </div>

        </div>
      </div>

      {/* 2. قسم الانضمام للتعلم (CTA Section) */}
      <div className="py-24 relative text-center">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-cyan-950/20 to-transparent pointer-events-none" />
        <div className="container relative z-10 mx-auto px-4 max-w-4xl space-y-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-amber-500/30 bg-amber-500/10 text-amber-400 text-xs font-semibold">
            <Trophy className="w-4 h-4" />
            <span>انضم لدفعة متفوقي الفيزياء 2026</span>
          </div>

          <h2 className="text-4xl sm:text-6xl font-extrabold tracking-tight">
            جاهز تقفل <span className="text-cyan-400">مادة الفيزياء</span> السنة دي؟
          </h2>

          <p className="text-slate-400 text-base sm:text-lg max-w-2xl mx-auto font-light">
            ابدأ رحلتك الآن وجرّب المحاكاة التفاعلية بنفسك واستمتع بشرح أعقد أجزاء الكهربية والحديثة بكل سهولة.
          </p>

          {!hasActiveUser && (
            <div className="pt-4">
              <Button
                size="lg"
                onClick={handleRegisterClick}
                className="bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold px-10 py-7 text-lg rounded-2xl shadow-[0_0_35px_rgba(6,182,212,0.4)]"
              >
                سجل حسابك مجاناً الآن
                <ArrowRight className="w-5 h-5 mr-2 rotate-180" />
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* 3. الـ Footer الختامي */}
      <div className="py-8 bg-slate-950 border-t border-slate-900/80 text-xs text-slate-500">
        <div className="container mx-auto px-4 max-w-6xl flex flex-col sm:flex-row items-center justify-between gap-4">
          
          <div className="flex items-center gap-2">
            <Atom className="w-5 h-5 text-cyan-400" />
            <span className="font-bold text-slate-300">فيزكس | PhysX</span>
            <span>— جميع الحقوق محفوظة © 2026</span>
          </div>

          <div className="flex items-center gap-6 text-slate-400">
            <Link href="/terms" className="hover:text-cyan-400 transition-colors">الشروط والأحكام</Link>
            <Link href="/privacy" className="hover:text-cyan-400 transition-colors">سياسة الخصوصية</Link>
            <Link href="/support" className="hover:text-cyan-400 transition-colors">الدعم الفني</Link>
          </div>

        </div>
      </div>

    </footer>
  );
}
