import React from "react";
import { Zap, Cpu, Compass, Layers, ShieldCheck, Activity } from "lucide-react";

const features = [
  {
    icon: Compass,
    title: "محاكاة دوائر كهربية تفاعلية",
    description: "بناء وتجربة الدوائر الكهربية والمعقدة بأسلوب تفاعلي حي، مع حساب شدة التيار وفرق الجهد لحظياً.",
    glowColor: "from-cyan-500/20 to-blue-500/0",
    borderColor: "group-hover:border-cyan-500/50",
    iconColor: "text-cyan-400",
  },
  {
    icon: Cpu,
    title: "تحليل فيزيائي بالذكاء الاصطناعي",
    description: "مساعد ذكي يحلل طريقة حلك للمسائل، ويكتشف الثغرات في فهم القوانين ليقدم لك إرشادات مخصصة.",
    glowColor: "from-amber-500/20 to-orange-500/0",
    borderColor: "group-hover:border-amber-500/50",
    iconColor: "text-amber-400",
  },
  {
    icon: Zap,
    title: "تجارب فيزياء الكم والذرة",
    description: "تجسيد بصري ثلاثي الأبعاد لمستويات الطاقة، حركة الإلكترونات، والظواهر الكهرومغناطيسية.",
    glowColor: "from-sky-500/20 to-indigo-500/0",
    borderColor: "group-hover:border-sky-500/50",
    iconColor: "text-sky-400",
  },
  {
    icon: Activity,
    title: "مخططات ورسوم بيانية حية",
    description: "رسم متحرك للعلاقات بين المتغيرات (المقاومة، التردد، السعة) لفهم أعمق للمفاهيم الرياضية.",
    glowColor: "from-emerald-500/20 to-teal-500/0",
    borderColor: "group-hover:border-emerald-500/50",
    iconColor: "text-emerald-400",
  },
  {
    icon: Layers,
    title: "بنك أسئلة متدرج ومحلول",
    description: "آلاف الأسئلة المتدرجة من الأساسيات حتى مستويات التفكير العليا مع فيديوهات شرح تفصيلية لكل سؤال.",
    glowColor: "from-purple-500/20 to-pink-500/0",
    borderColor: "group-hover:border-purple-500/50",
    iconColor: "text-purple-400",
  },
  {
    icon: ShieldCheck,
    title: "متابعة وتقييم مستمر",
    description: "لوحة تحكم دقيقة تقيس تطورك في كل باب، مع اختبارات دورية محاكاة للامتحانات النهائية.",
    glowColor: "from-cyan-500/20 to-emerald-500/0",
    borderColor: "group-hover:border-cyan-500/50",
    iconColor: "text-cyan-400",
  },
];

export function FeaturesSection() {
  return (
    <section id="features" className="relative py-24 bg-slate-950 text-slate-100 overflow-hidden">
      {/* خلفية تزيينية خلفية */}
      <div className="absolute top-1/3 left-0 w-96 h-96 bg-cyan-500/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-10 right-0 w-96 h-96 bg-amber-500/10 rounded-full blur-[120px] pointer-events-none" />

      <div className="container relative z-10 mx-auto px-4 max-w-6xl">
        
        {/* العنون الرئيسي للقسم */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-xs font-semibold text-cyan-400 tracking-widest uppercase mb-3">
            تكنولوجيا التعليم الحديثة
          </h2>
          <p className="text-3xl sm:text-5xl font-extrabold tracking-tight bg-gradient-to-r from-slate-100 via-slate-200 to-slate-400 bg-clip-text text-transparent">
            لماذا تختار منصة <span className="text-cyan-400">فيزكس</span>؟
          </p>
          <p className="mt-4 text-slate-400 text-base sm:text-lg font-light">
            نحن لا نقدم مجرد دروس فيديو، بل بيئة تفاعلية تجعل المفاهيم الفيزيائية المجرّدة حقيقة ملموسة أمام عينيك.
          </p>
        </div>

        {/* شبكة الكروت */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <div
                key={index}
                className={`group relative p-8 rounded-2xl bg-slate-900/50 border border-slate-800/80 backdrop-blur-xl transition-all duration-300 hover:-translate-y-2 hover:shadow-[0_10px_30px_rgba(0,0,0,0.5)] ${feature.borderColor}`}
              >
                {/* تأثير الإضاءة عند التمرير (Hover Glow) */}
                <div
                  className={`absolute inset-0 rounded-2xl bg-gradient-to-br ${feature.glowColor} opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none`}
                />

                {/* أيقونة الميزة */}
                <div className="relative z-10 w-14 h-14 mb-6 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-center shadow-inner group-hover:scale-110 transition-transform duration-300">
                  <Icon className={`w-7 h-7 ${feature.iconColor}`} />
                </div>

                {/* المحتوى */}
                <h3 className="relative z-10 text-xl font-bold mb-3 text-slate-100 group-hover:text-cyan-300 transition-colors">
                  {feature.title}
                </h3>
                <p className="relative z-10 text-slate-400 text-sm leading-relaxed font-light">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}