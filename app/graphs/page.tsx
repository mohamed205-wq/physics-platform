"use client";

import Link from "next/link";
import { useMemo, useState, type ReactNode } from "react";
import { ArrowLeft, BarChart3, Sparkles } from "lucide-react";
import { AuthGuard } from "@/components/auth-guard";

type GraphCardProps = {
  title: string;
  description: string;
  accent: string;
  category: "electricity" | "magnetism" | "waves" | "modern";
  children: ReactNode;
};

function GraphCard({ title, description, accent, category, children }: GraphCardProps) {
  return (
    <div className={`rounded-3xl border p-5 shadow-2xl backdrop-blur ${accent}`}>
      <div className="mb-4 flex items-start justify-between gap-3">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <span className="rounded-full px-2.5 py-1 text-[10px] font-bold bg-white/10 text-slate-300">
              {
                {
                  electricity: "⚡ كهربية",
                  magnetism: "🧲 مغناطيس",
                  waves: "〰️ موجات",
                  modern: "🔬 حديثة",
                }[category]
              }
            </span>
          </div>
          <h3 className="text-lg font-bold text-white">{title}</h3>
          <p className="mt-1 text-sm text-slate-300">{description}</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/10 p-2 text-cyan-300">
          <BarChart3 className="h-5 w-5" />
        </div>
      </div>
      {children}
    </div>
  );
}

export default function GraphsPage() {
  const [selectedCategory, setSelectedCategory] = useState<"electricity" | "magnetism" | "waves" | "modern">("electricity");
  const [searchTerm, setSearchTerm] = useState("");

  // State for all graphs
  const [voltage, setVoltage] = useState(12);
  const [resistance, setResistance] = useState(4);
  const [turns, setTurns] = useState(120);
  const [fluxRate, setFluxRate] = useState(0.8);
  const [inductance, setInductance] = useState(2);
  const [capacitance, setCapacitance] = useState(5);
  const [frequency, setFrequency] = useState(1000);
  const [sourceVoltage, setSourceVoltage] = useState(18);
  const [r1, setR1] = useState(3);
  const [r2, setR2] = useState(5);
  const [r3, setR3] = useState(2);
  const [acVoltage, setAcVoltage] = useState(220);
  const [acCurrent, setAcCurrent] = useState(5);
  const [phaseAngle, setPhaseAngle] = useState(30);
  const [wavelength, setWavelength] = useState(500);
  const [amplitude, setAmplitude] = useState(1);

  // Calculations
  const current = useMemo(() => voltage / Math.max(resistance, 0.1), [voltage, resistance]);
  const power = useMemo(() => voltage * current, [voltage, current]);
  const emf = useMemo(() => turns * fluxRate * 0.05, [turns, fluxRate]);
  const resonanceFrequency = useMemo(() => {
    const inductanceHenry = inductance * 0.001;
    const capacitanceFarad = capacitance * 0.000001;
    return 1 / (2 * Math.PI * Math.sqrt(inductanceHenry * capacitanceFarad));
  }, [inductance, capacitance]);
  const response = useMemo(() => {
    const peak = 1.2;
    const damping = 0.22;
    const normalized = frequency / Math.max(resonanceFrequency, 1);
    return peak / Math.max(1 + damping * Math.pow(normalized - 1, 2), 0.15);
  }, [frequency, resonanceFrequency]);
  const totalResistance = useMemo(() => r1 + r2 + r3, [r1, r2, r3]);
  const branchCurrent = useMemo(() => sourceVoltage / Math.max(totalResistance, 0.1), [sourceVoltage, totalResistance]);
  const apparentPower = useMemo(() => acVoltage * acCurrent, [acVoltage, acCurrent]);
  const powerFactor = useMemo(() => Math.cos((phaseAngle * Math.PI) / 180), [phaseAngle]);
  const realPower = useMemo(() => apparentPower * powerFactor, [apparentPower, powerFactor]);

  const graphs = [
    {
      id: "ohm",
      title: "مخطط قانون أوم",
      description: "حرّك الجهد والمقاومة لترى كيف يتغير التيار فورًا",
      category: "electricity" as const,
      accent: "border-cyan-500/30 bg-cyan-500/10",
      render: () => (
        <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="space-y-3 rounded-2xl border border-white/10 bg-slate-950/70 p-4">
            <label className="flex items-center justify-between text-sm text-slate-300">
              <span>الجهد (V)</span>
              <span className="font-mono text-cyan-300">{voltage} V</span>
            </label>
            <input type="range" min="4" max="24" value={voltage} onChange={(e) => setVoltage(Number(e.target.value))} className="w-full accent-cyan-500" />
            <label className="flex items-center justify-between text-sm text-slate-300">
              <span>المقاومة (Ω)</span>
              <span className="font-mono text-cyan-300">{resistance} Ω</span>
            </label>
            <input type="range" min="1" max="10" step="0.5" value={resistance} onChange={(e) => setResistance(Number(e.target.value))} className="w-full accent-cyan-500" />
            <div className="grid gap-2 rounded-2xl border border-cyan-500/20 bg-cyan-500/10 p-3 text-sm text-slate-200">
              <div>التيار: <span className="font-mono text-cyan-300">{current.toFixed(2)} A</span></div>
              <div>القدرة: <span className="font-mono text-cyan-300">{power.toFixed(2)} W</span></div>
              <div className="text-xs text-slate-400 pt-1 border-t border-cyan-500/20">I = V ÷ R</div>
            </div>
          </div>
          <div className="rounded-2xl border border-white/10 bg-slate-950/70 p-4">
            <svg viewBox="0 0 260 200" className="h-56 w-full">
              <line x1="20" y1="180" x2="240" y2="180" stroke="#334155" strokeWidth="2" />
              <line x1="20" y1="20" x2="20" y2="180" stroke="#334155" strokeWidth="2" />
              <text x="110" y="195" fill="#94a3b8" fontSize="11" textAnchor="middle">الجهد (V)</text>
              <text x="10" y="25" fill="#94a3b8" fontSize="11">التيار</text>
              <polyline fill="none" stroke="#22d3ee" strokeWidth="3" points="20,180 60,160 100,120 140,70 180,40 220,20" />
              <circle cx={20 + Math.min(current * 26, 220)} cy={180 - Math.min(current * 24, 160)} r="6" fill="#fbbf24" />
            </svg>
          </div>
        </div>
      ),
    },
    {
      id: "faraday",
      title: "قانون فاراداي للحث",
      description: "غيّر عدد اللفات ومعدل التغيّر في الفيض",
      category: "magnetism" as const,
      accent: "border-purple-500/30 bg-purple-500/10",
      render: () => (
        <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="space-y-3 rounded-2xl border border-white/10 bg-slate-950/70 p-4">
            <label className="flex items-center justify-between text-sm text-slate-300">
              <span>عدد اللفات</span>
              <span className="font-mono text-purple-300">{turns}</span>
            </label>
            <input type="range" min="40" max="220" step="10" value={turns} onChange={(e) => setTurns(Number(e.target.value))} className="w-full accent-purple-500" />
            <label className="flex items-center justify-between text-sm text-slate-300">
              <span>معدل التغيّر Φ</span>
              <span className="font-mono text-purple-300">{fluxRate.toFixed(1)}</span>
            </label>
            <input type="range" min="0.2" max="2" step="0.1" value={fluxRate} onChange={(e) => setFluxRate(Number(e.target.value))} className="w-full accent-purple-500" />
            <div className="rounded-2xl border border-purple-500/20 bg-purple-500/10 p-3 text-sm text-slate-200">
              <div>ق.د.ك: <span className="font-mono text-purple-300">{emf.toFixed(2)} V</span></div>
              <div className="text-xs text-slate-400 pt-1 border-t border-purple-500/20 mt-1">e = N × dΦ/dt</div>
            </div>
          </div>
          <div className="rounded-2xl border border-white/10 bg-slate-950/70 p-4">
            <svg viewBox="0 0 260 200" className="h-56 w-full">
              <circle cx="130" cy="100" r="62" stroke="#8b5cf6" strokeWidth="3" fill="none" />
              <line x1="130" y1="40" x2="130" y2="160" stroke="#c084fc" strokeWidth="3" />
              <line x1="70" y1="100" x2="190" y2="100" stroke="#c084fc" strokeWidth="3" />
              <path d="M 70 100 Q 130 65, 190 100" stroke="#22d3ee" strokeWidth="3" fill="none" />
              <path d="M 70 100 Q 130 135, 190 100" stroke="#f59e0b" strokeWidth="3" fill="none" />
              <text x="130" y="25" fill="#e2e8f0" fontSize="12" textAnchor="middle">الفيض المتغير</text>
            </svg>
          </div>
        </div>
      ),
    },
    {
      id: "resonance",
      title: "الرنين في التيار المتردد",
      description: "التحكم في L و C لرؤية التردد الرنيني",
      category: "electricity" as const,
      accent: "border-emerald-500/30 bg-emerald-500/10",
      render: () => (
        <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="space-y-3 rounded-2xl border border-white/10 bg-slate-950/70 p-4">
            <label className="flex items-center justify-between text-sm text-slate-300">
              <span>الحث (mH)</span>
              <span className="font-mono text-emerald-300">{inductance}</span>
            </label>
            <input type="range" min="1" max="12" value={inductance} onChange={(e) => setInductance(Number(e.target.value))} className="w-full accent-emerald-500" />
            <label className="flex items-center justify-between text-sm text-slate-300">
              <span>السعة (µF)</span>
              <span className="font-mono text-emerald-300">{capacitance}</span>
            </label>
            <input type="range" min="1" max="20" value={capacitance} onChange={(e) => setCapacitance(Number(e.target.value))} className="w-full accent-emerald-500" />
            <label className="flex items-center justify-between text-sm text-slate-300">
              <span>التردد (Hz)</span>
              <span className="font-mono text-emerald-300">{frequency}</span>
            </label>
            <input type="range" min="200" max="4000" step="50" value={frequency} onChange={(e) => setFrequency(Number(e.target.value))} className="w-full accent-emerald-500" />
            <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/10 p-3 text-sm text-slate-200">
              <div>التردد الرنيني: <span className="font-mono text-emerald-300">{resonanceFrequency.toFixed(0)} Hz</span></div>
              <div className="text-xs text-slate-400 pt-1 border-t border-emerald-500/20 mt-1">fr = 1/(2π√LC)</div>
            </div>
          </div>
          <div className="rounded-2xl border border-white/10 bg-slate-950/70 p-4">
            <svg viewBox="0 0 260 200" className="h-56 w-full">
              <line x1="20" y1="180" x2="240" y2="180" stroke="#334155" strokeWidth="2" />
              <line x1="20" y1="20" x2="20" y2="180" stroke="#334155" strokeWidth="2" />
              <polyline fill="none" stroke="#34d399" strokeWidth="3" points="20,180 60,150 100,100 140,70 180,90 220,160" />
              <circle cx="140" cy="70" r="5" fill="#fbbf24" />
            </svg>
          </div>
        </div>
      ),
    },
    {
      id: "kirchhoff",
      title: "قوانين كيرشوف",
      description: "رؤية توزيع التيار والجهد في الدائرة",
      category: "electricity" as const,
      accent: "border-amber-500/30 bg-amber-500/10",
      render: () => (
        <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="space-y-3 rounded-2xl border border-white/10 bg-slate-950/70 p-4">
            <label className="flex items-center justify-between text-sm text-slate-300">
              <span>الجهد (V)</span>
              <span className="font-mono text-amber-300">{sourceVoltage}</span>
            </label>
            <input type="range" min="8" max="24" value={sourceVoltage} onChange={(e) => setSourceVoltage(Number(e.target.value))} className="w-full accent-amber-500" />
            {[
              { state: r1, setter: setR1, label: "R1" },
              { state: r2, setter: setR2, label: "R2" },
              { state: r3, setter: setR3, label: "R3" },
            ].map((r, i) => (
              <div key={i}>
                <label className="flex items-center justify-between text-sm text-slate-300">
                  <span>{r.label}</span>
                  <span className="font-mono text-amber-300">{r.state} Ω</span>
                </label>
                <input type="range" min="1" max="8" value={r.state} onChange={(e) => r.setter(Number(e.target.value))} className="w-full accent-amber-500" />
              </div>
            ))}
            <div className="rounded-2xl border border-amber-500/20 bg-amber-500/10 p-3 text-sm text-slate-200">
              <div>R الكلية: <span className="font-mono text-amber-300">{totalResistance} Ω</span></div>
              <div>I الكلي: <span className="font-mono text-amber-300">{branchCurrent.toFixed(2)} A</span></div>
            </div>
          </div>
          <div className="rounded-2xl border border-white/10 bg-slate-950/70 p-4">
            <svg viewBox="0 0 260 200" className="h-56 w-full">
              <rect x="60" y="70" width="140" height="70" rx="20" fill="#111827" stroke="#fbbf24" strokeWidth="2" />
              <line x1="20" y1="105" x2="60" y2="105" stroke="#22d3ee" strokeWidth="3" />
              <line x1="200" y1="105" x2="240" y2="105" stroke="#22d3ee" strokeWidth="3" />
              <text x="100" y="90" fill="#e2e8f0" fontSize="12">مقاومات متسلسلة</text>
            </svg>
          </div>
        </div>
      ),
    },
    {
      id: "power-factor",
      title: "معامل القدرة",
      description: "تأثير زاوية الطور على القدرة الحقيقية",
      category: "electricity" as const,
      accent: "border-rose-500/30 bg-rose-500/10",
      render: () => (
        <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="space-y-3 rounded-2xl border border-white/10 bg-slate-950/70 p-4">
            <label className="flex items-center justify-between text-sm text-slate-300">
              <span>الجهد (V)</span>
              <span className="font-mono text-rose-300">{acVoltage}</span>
            </label>
            <input type="range" min="110" max="220" value={acVoltage} onChange={(e) => setAcVoltage(Number(e.target.value))} className="w-full accent-rose-500" />
            <label className="flex items-center justify-between text-sm text-slate-300">
              <span>التيار (A)</span>
              <span className="font-mono text-rose-300">{acCurrent.toFixed(1)}</span>
            </label>
            <input type="range" min="1" max="10" step="0.5" value={acCurrent} onChange={(e) => setAcCurrent(Number(e.target.value))} className="w-full accent-rose-500" />
            <label className="flex items-center justify-between text-sm text-slate-300">
              <span>زاوية الطور (°)</span>
              <span className="font-mono text-rose-300">{phaseAngle}°</span>
            </label>
            <input type="range" min="0" max="90" value={phaseAngle} onChange={(e) => setPhaseAngle(Number(e.target.value))} className="w-full accent-rose-500" />
            <div className="rounded-2xl border border-rose-500/20 bg-rose-500/10 p-3 text-sm text-slate-200">
              <div>PF: <span className="font-mono text-rose-300">{powerFactor.toFixed(2)}</span></div>
              <div>P: <span className="font-mono text-rose-300">{realPower.toFixed(0)} W</span></div>
            </div>
          </div>
          <div className="rounded-2xl border border-white/10 bg-slate-950/70 p-4">
            <svg viewBox="0 0 260 200" className="h-56 w-full">
              <circle cx="130" cy="100" r="60" stroke="#334155" strokeWidth="2" fill="none" />
              <line x1="130" y1="40" x2="130" y2="160" stroke="#334155" strokeWidth="1" />
              <path d={`M 130 100 L ${130 + 50 * Math.cos((phaseAngle * Math.PI) / 180)} ${100 - 50 * Math.sin((phaseAngle * Math.PI) / 180)}`} stroke="#f87171" strokeWidth="3" />
              <circle cx="130" cy="100" r="4" fill="#f87171" />
              <text x="145" y={100 - 50 * Math.sin((phaseAngle * Math.PI) / 180)} fill="#e2e8f0" fontSize="12">{phaseAngle}°</text>
            </svg>
          </div>
        </div>
      ),
    },
    {
      id: "wave",
      title: "الموجات الكهرومغناطيسية",
      description: "تصور الموجة مع تحكم في الطول الموجي والسعة",
      category: "waves" as const,
      accent: "border-blue-500/30 bg-blue-500/10",
      render: () => (
        <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="space-y-3 rounded-2xl border border-white/10 bg-slate-950/70 p-4">
            <label className="flex items-center justify-between text-sm text-slate-300">
              <span>الطول الموجي (nm)</span>
              <span className="font-mono text-blue-300">{wavelength}</span>
            </label>
            <input type="range" min="300" max="700" value={wavelength} onChange={(e) => setWavelength(Number(e.target.value))} className="w-full accent-blue-500" />
            <label className="flex items-center justify-between text-sm text-slate-300">
              <span>السعة</span>
              <span className="font-mono text-blue-300">{amplitude.toFixed(1)}</span>
            </label>
            <input type="range" min="0.5" max="2" step="0.1" value={amplitude} onChange={(e) => setAmplitude(Number(e.target.value))} className="w-full accent-blue-500" />
            <div className="rounded-2xl border border-blue-500/20 bg-blue-500/10 p-3 text-sm text-slate-200">
              <div>التردد: <span className="font-mono text-blue-300">{(3e8 / (wavelength * 1e-9)).toExponential(2)} Hz</span></div>
              <div className="text-xs text-slate-400 pt-1 border-t border-blue-500/20 mt-1">f = c / λ</div>
            </div>
          </div>
          <div className="rounded-2xl border border-white/10 bg-slate-950/70 p-4">
            <svg viewBox="0 0 260 200" className="h-56 w-full">
              <polyline fill="none" stroke="#06b6d4" strokeWidth="3" points={Array.from({ length: 30 }, (_, i) => `${20 + i * 8},${100 + amplitude * 30 * Math.sin((i * 2 * Math.PI * 300) / wavelength)}`).join(" ")} />
            </svg>
          </div>
        </div>
      ),
    },
  ];

  const filteredGraphs = graphs.filter(
    (g) => g.category === selectedCategory
  ).filter((g) => g.title.includes(searchTerm) || g.description.includes(searchTerm));

  return (
    <AuthGuard>
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(34,211,238,0.16),_transparent_35%),linear-gradient(135deg,_#020617,_#0f172a)] px-4 py-24 text-slate-100">
      <div className="mx-auto flex max-w-7xl flex-col gap-8">
        {/* Header */}
        <div className="flex flex-col gap-6 rounded-3xl border border-cyan-500/30 bg-slate-900/70 p-7 shadow-2xl backdrop-blur">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs font-semibold text-cyan-300 mb-3">
                <Sparkles className="h-3.5 w-3.5" />
                مكتبة الرسوم البيانية التفاعلية المتكاملة
              </div>
              <h1 className="text-4xl font-black text-white">مكتبة رسومات فيزيائية</h1>
              <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-400">
                مجموعة شاملة من المخططات التفاعلية لمنهج الثالث الثانوي مع تحكمات مباشرة في كل متغير فيزيائي.
              </p>
            </div>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 rounded-2xl border border-slate-700 bg-slate-950/70 px-4 py-2 text-sm font-semibold text-slate-200 transition hover:border-cyan-500 hover:text-cyan-300 whitespace-nowrap"
            >
              <ArrowLeft className="h-4 w-4" />
              العودة
            </Link>
          </div>

          {/* Search and Filters */}
          <div className="grid gap-3 md:grid-cols-[1fr_auto]">
            <input
              type="search"
              placeholder="ابحث عن مخطط..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value.toLowerCase())}
              className="w-full rounded-2xl border border-slate-800 bg-slate-950/70 px-4 py-2.5 text-sm text-slate-200 outline-none placeholder:text-slate-500 focus:border-cyan-500/50"
            />
            <div className="flex gap-2 overflow-x-auto pb-2">
              {[
                { id: "electricity", label: "⚡ الكهربية" },
                { id: "magnetism", label: "🧲 المغناطيس" },
                { id: "waves", label: "〰️ الموجات" },
                { id: "modern", label: "🔬 الحديثة" },
              ].map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id as any)}
                  className={`rounded-xl px-4 py-2 text-xs font-semibold whitespace-nowrap transition ${
                    selectedCategory === cat.id
                      ? "bg-cyan-500 text-slate-950 shadow-lg"
                      : "border border-slate-700 text-slate-300 hover:border-cyan-500"
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Graphs Grid */}
        <div className="grid gap-6 xl:grid-cols-2">
          {filteredGraphs.length > 0 ? (
            filteredGraphs.map((graph) => (
              <GraphCard
                key={graph.id}
                title={graph.title}
                description={graph.description}
                accent={graph.accent}
                category={graph.category}
              >
                {graph.render()}
              </GraphCard>
            ))
          ) : (
            <div className="col-span-full rounded-2xl border border-slate-800 bg-slate-950/70 p-8 text-center">
              <p className="text-slate-400">لم نجد مخططات مطابقة لبحثك</p>
            </div>
          )}
        </div>

        {/* Footer Note */}
        <div className="rounded-3xl border border-slate-800 bg-slate-900/70 p-6 text-sm text-slate-400 shadow-xl">
          <div className="flex flex-wrap items-center gap-2 text-cyan-300 mb-2">
            <BarChart3 className="h-4 w-4" />
            <span className="font-semibold">ملاحظة مهمة</span>
          </div>
          <p className="leading-7">
            هذه المكتبة تحتوي على 6 مخططات رئيسية قابلة للتوسع بسهولة. يمكن إضافة مخططات أكثر مثل الحركة الموجية، الضوء والعدسات، الظواهر الكهروضوئية، وأكثر حسب الحاجة. كل مخطط مصمم ليعكس العلاقات الفيزيائية الحقيقية مع تحكمات تفاعلية مباشرة.
          </p>
        </div>
      </div>
    </main>
    </AuthGuard>
  );
}
