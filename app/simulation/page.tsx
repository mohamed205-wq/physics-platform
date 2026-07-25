"use client";

import { useState, useRef, useEffect } from "react";
import { AuthGuard } from "@/components/auth-guard";

type ExperimentType = "ohm" | "electromagnetic" | "resonance" | "modern";
type OhmProbePoint = "battery" | "before" | "resistor" | "after";
type OhmComponentKey = "battery" | "resistor" | "switch" | "ammeter" | "voltmeter" | "wire";

const ohmComponentMeta: Record<
  OhmComponentKey,
  { label: string; color: string; description: string }
> = {
  battery: { label: "بطارية", color: "cyan", description: "المصدر الكهربائي" },
  resistor: { label: "مقاومة", color: "amber", description: "العنصر الذي يحد من التيار" },
  switch: { label: "مفتاح", color: "emerald", description: "يفتح أو يغلق الدائرة" },
  ammeter: { label: "أميتر", color: "violet", description: "يقيس شدة التيار" },
  voltmeter: { label: "فولتميتر", color: "rose", description: "يقيس فرق الجهد" },
  wire: { label: "سلك", color: "slate", description: "يربط المكونات معًا" },
};

export default function SimulationLabPage() {
  const [experimentType, setExperimentType] = useState<ExperimentType>("ohm");
  const [voltage, setVoltage] = useState<number>(12);
  const [resistance, setResistance] = useState<number>(4);
  const [wireLength, setWireLength] = useState<number>(6);
  const [switchOn, setSwitchOn] = useState(true);
  const [probePoint, setProbePoint] = useState<OhmProbePoint>("before");
  const [builtComponents, setBuiltComponents] = useState<OhmComponentKey[]>([
    "battery",
    "wire",
    "resistor",
    "switch",
  ]);

  const [speed, setSpeed] = useState<number>(5);
  const [turns, setTurns] = useState<number>(100);

  const [inductance, setInductance] = useState<number>(2);
  const [capacitance, setCapacitance] = useState<number>(5);

  const [animationTick, setAnimationTick] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setAnimationTick((prev) => prev + 1);
    }, 80);

    return () => window.clearInterval(interval);
  }, []);

  const effectiveResistance = resistance + wireLength / 5;
  const hasBattery = builtComponents.includes("battery");
  const hasResistor = builtComponents.includes("resistor");
  const hasWire = builtComponents.includes("wire");
  const hasSwitch = builtComponents.includes("switch");
  const circuitCanFlow = switchOn && hasBattery && hasResistor && hasWire && (!hasSwitch || switchOn);
  const current = circuitCanFlow ? voltage / Math.max(effectiveResistance, 0.1) : 0;
  const voltageDropAcrossResistor = current * resistance;
  const power = voltage * current;
  const emf = speed * turns * 0.05;
  const resonantFreq = 1 / (2 * Math.PI * Math.sqrt((inductance * 0.001) * (capacitance * 0.000001)));

  const circuitStatus = !hasBattery
    ? "ابدأ بإضافة بطارية إلى الدائرة"
    : !hasResistor
      ? "أضف مقاومة حتى تظهر العلاقة بين الجهد والتيار"
      : !hasWire
        ? "أضف سلكًا لربط العناصر"
        : hasSwitch && !switchOn
          ? "المفتاح مفتوح، والدائرة غير مكتملة للتيار"
          : "الدائرة جاهزة والطالب يقرر مكونات البناء بنفسه";

  const ohmProbeReadings = {
    battery: {
      label: "على البطارية",
      voltage: voltage,
      description: "الجهد الكلي للمصدر",
    },
    before: {
      label: "قبل المقاومة",
      voltage: voltage,
      description: "الجهد عند دخول التيار للمقاومة",
    },
    resistor: {
      label: "على المقاومة",
      voltage: voltageDropAcrossResistor,
      description: "فرق الجهد عبر المقاومة",
    },
    after: {
      label: "بعد المقاومة",
      voltage: Math.max(0, voltage - voltageDropAcrossResistor),
      description: "الجهد المتبقي بعد السحب على المقاومة",
    },
  } as const;

  const activeProbe = ohmProbeReadings[probePoint];

  const toggleComponent = (component: OhmComponentKey) => {
    setBuiltComponents((prev) =>
      prev.includes(component) ? prev.filter((item) => item !== component) : [...prev, component]
    );
  };

  const resetCircuit = () => {
    setBuiltComponents(["battery", "wire", "resistor", "switch"]);
    setSwitchOn(true);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const draw = () => {
      const width = canvas.width;
      const height = canvas.height;

      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = "#020617";
      ctx.fillRect(0, 0, width, height);

      ctx.strokeStyle = "rgba(148, 163, 184, 0.16)";
      ctx.lineWidth = 1;
      for (let x = 0; x < width; x += 30) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += 30) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      if (experimentType === "ohm") {
        const wireColor = circuitCanFlow ? "#38bdf8" : "#64748b";
        const resistorColor = circuitCanFlow ? "#f59e0b" : "#92400e";
        const isInteractive = builtComponents.length > 0;

        if (hasWire) {
          ctx.strokeStyle = wireColor;
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(90, 220);
          ctx.lineTo(140, 220);
          ctx.lineTo(140, 120);
          ctx.lineTo(250, 120);
          ctx.lineTo(250, 220);
          ctx.lineTo(330, 220);
          ctx.lineTo(330, 120);
          ctx.lineTo(470, 120);
          ctx.lineTo(470, 220);
          ctx.lineTo(560, 220);
          ctx.lineTo(620, 220);
          ctx.stroke();
        }

        if (hasBattery) {
          ctx.fillStyle = "#0f172a";
          ctx.fillRect(60, 180, 40, 80);
          ctx.fillStyle = circuitCanFlow ? "#22c55e" : "#64748b";
          ctx.fillRect(70, 190, 20, 20);
          ctx.fillStyle = "#e2e8f0";
          ctx.font = "bold 16px sans-serif";
          ctx.fillText("+", 75, 205);
          ctx.fillText("-", 75, 242);
          ctx.fillText("بطارية", 45, 165);
        }

        if (hasResistor) {
          ctx.fillStyle = "#f8fafc";
          ctx.beginPath();
          ctx.moveTo(330, 120);
          ctx.lineTo(350, 90);
          ctx.lineTo(370, 150);
          ctx.lineTo(390, 90);
          ctx.lineTo(410, 150);
          ctx.lineTo(430, 120);
          ctx.strokeStyle = resistorColor;
          ctx.lineWidth = 6;
          ctx.stroke();
          ctx.fillStyle = "#f59e0b";
          ctx.font = "bold 16px sans-serif";
          ctx.fillText("R", 368, 95);
        }

        if (builtComponents.includes("ammeter")) {
          ctx.fillStyle = "#0f172a";
          ctx.fillRect(240, 200, 100, 40);
          ctx.fillStyle = "#e2e8f0";
          ctx.font = "bold 14px sans-serif";
          ctx.fillText("A", 285, 225);
        }

        if (builtComponents.includes("voltmeter")) {
          ctx.fillStyle = "#0f172a";
          ctx.fillRect(470, 190, 100, 40);
          ctx.fillStyle = "#e2e8f0";
          ctx.font = "bold 14px sans-serif";
          ctx.fillText("V", 515, 215);
        }

        if (hasSwitch) {
          ctx.fillStyle = switchOn ? "#22c55e" : "#64748b";
          ctx.fillRect(200, 195, 34, 30);
          ctx.fillStyle = "#e2e8f0";
          ctx.fillText("S", 208, 215);
        }

        if (isInteractive) {
          const probePositions: Record<OhmProbePoint, { x: number; y: number }> = {
            battery: { x: 80, y: 220 },
            before: { x: 140, y: 220 },
            resistor: { x: 380, y: 120 },
            after: { x: 470, y: 220 },
          };
          const probe = probePositions[probePoint];
          ctx.beginPath();
          ctx.arc(probe.x, probe.y, 10, 0, Math.PI * 2);
          ctx.fillStyle = "#facc15";
          ctx.fill();
          ctx.strokeStyle = "#fde68a";
          ctx.lineWidth = 3;
          ctx.stroke();
        }

        if (circuitCanFlow) {
          const flowCount = 14;
          for (let i = 0; i < flowCount; i++) {
            const offset = ((animationTick + i * 2) % 20) / 20;
            const x = 90 + 500 * offset;
            const y = 222 + Math.sin((animationTick + i) / 3) * 6;
            ctx.beginPath();
            ctx.arc(x, y, 3, 0, Math.PI * 2);
            ctx.fillStyle = "#67e8f9";
            ctx.fill();
          }
        }

        ctx.fillStyle = "#e2e8f0";
        ctx.font = "bold 16px sans-serif";
        ctx.fillText(`التيار: ${current.toFixed(2)} A`, 120, 320);
        ctx.fillText(`الجهد على نقطة ${activeProbe.label}: ${activeProbe.voltage.toFixed(1)} V`, 120, 350);
        ctx.fillText(`القدرة: ${power.toFixed(2)} W`, 120, 380);
      } else if (experimentType === "electromagnetic") {
        ctx.strokeStyle = "#a855f7";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(220, 200, 90, 0, Math.PI * 2);
        ctx.stroke();

        ctx.save();
        ctx.translate(220, 200);
        ctx.rotate((animationTick / 10) * (Math.PI / 4));
        ctx.strokeStyle = "#c084fc";
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(-55, 0);
        ctx.lineTo(55, 0);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-35, -35);
        ctx.lineTo(35, 35);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, -55);
        ctx.lineTo(0, 55);
        ctx.stroke();
        ctx.restore();

        ctx.fillStyle = "#e2e8f0";
        ctx.font = "bold 18px sans-serif";
        ctx.fillText("محاكاة الحث الكهرومغناطيسي", 120, 70);
        ctx.font = "16px sans-serif";
        ctx.fillText(`سرعة الدوران: ${speed} دورة/ث`, 120, 120);
        ctx.fillText(`عدد اللفات: ${turns} لفة`, 120, 160);
        ctx.fillText(`ق.د.ك المستحثة: ${emf.toFixed(2)} V`, 120, 280);
      } else if (experimentType === "resonance") {
        ctx.strokeStyle = "#22c55e";
        ctx.lineWidth = 3;
        ctx.strokeRect(130, 120, 470, 170);
        ctx.fillStyle = "#4ade80";
        ctx.font = "bold 18px sans-serif";
        ctx.fillText("دائرة الرنين (LCR)", 140, 90);
        ctx.font = "16px sans-serif";
        ctx.fillText(`L = ${inductance} mH`, 140, 160);
        ctx.fillText(`C = ${capacitance} μF`, 140, 200);
        ctx.fillText(`التردد الرنيني = ${isFinite(resonantFreq) ? resonantFreq.toFixed(2) : 0} Hz`, 140, 240);

        const waveY = 330 + Math.sin(animationTick / 6) * 18;
        ctx.strokeStyle = "#86efac";
        ctx.lineWidth = 3;
        ctx.beginPath();
        for (let i = 0; i < 20; i++) {
          const x = 140 + i * 20;
          const y = waveY + Math.sin(i / 2 + animationTick / 8) * 20;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      } else if (experimentType === "modern") {
        ctx.fillStyle = "#fb7185";
        ctx.font = "bold 18px sans-serif";
        ctx.fillText("الفيزياء الحديثة - الخلية الكهروضوئية", 130, 80);
        ctx.fillStyle = "#cbd5e1";
        ctx.font = "16px sans-serif";
        ctx.fillText("الفوتونات ذات التردد الأعلى تؤدي إلى انبعاث إلكترونات أكثر كفاءة.", 140, 140);

        ctx.fillStyle = "#e2e8f0";
        ctx.fillRect(140, 200, 150, 20);
        ctx.fillStyle = "#fb7185";
        ctx.beginPath();
        ctx.arc(360, 210, 8, 0, Math.PI * 2);
        ctx.arc(390, 190, 8, 0, Math.PI * 2);
        ctx.arc(420, 220, 8, 0, Math.PI * 2);
        ctx.fill();

        const photonY = 180 + Math.sin(animationTick / 6) * 10;
        ctx.strokeStyle = "#fbbf24";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(220, photonY);
        ctx.lineTo(320, photonY);
        ctx.stroke();
      }
    };

    draw();
  }, [
    experimentType,
    voltage,
    resistance,
    wireLength,
    switchOn,
    probePoint,
    animationTick,
    speed,
    turns,
    inductance,
    capacitance,
    resonantFreq,
    current,
    effectiveResistance,
    power,
    emf,
    activeProbe.label,
    activeProbe.voltage,
    builtComponents,
    circuitCanFlow,
  ]);

  return (
    <AuthGuard>
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6 flex flex-col gap-6">
      <header className="flex flex-col sm:flex-row items-center justify-between border-b border-slate-800 pb-4 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-cyan-400">🔬 مختبر الفيزياء التفاعلي - منهج ثالثة ثانوي</h1>
          <p className="text-sm text-slate-400">مختبر متكامل لتجارب المنهج مع دارات تفاعلية ومؤشرات لحظية للتيار والجهد، والطالب هو من يبني الدائرة بنفسه.</p>
        </div>

        <select
          value={experimentType}
          onChange={(e) => setExperimentType(e.target.value as ExperimentType)}
          className="bg-slate-900 border border-slate-800 text-cyan-400 px-4 py-2 rounded-xl text-sm outline-none cursor-pointer"
        >
          <option value="ohm">1. قانون أوم والدوائر الكهربية</option>
          <option value="electromagnetic">2. الحث الكهرومغناطيسي والدينامو</option>
          <option value="resonance">3. دوائر التيار المتردد والرنين</option>
          <option value="modern">4. الفيزياء الحديثة (الكهروضوئية)</option>
        </select>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col gap-5">
          <h2 className="font-bold text-lg text-white border-b border-slate-800 pb-2">⚙️ إعدادات المتغيرات</h2>

          {experimentType === "ohm" && (
            <>
              <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/10 p-3 text-sm text-slate-200">
                <div className="font-bold text-cyan-300 mb-2">بناء الدائرة بنفسك</div>
                <p className="text-xs text-slate-400 mb-3">اختر المكونات التي تريدها ثم راقب كيف يتغير التيار عند تغير الجهد أو المقاومة.</p>
                <div className="grid grid-cols-2 gap-2">
                  {Object.entries(ohmComponentMeta).map(([key, meta]) => {
                    const componentKey = key as OhmComponentKey;
                    const active = builtComponents.includes(componentKey);
                    return (
                      <button
                        key={componentKey}
                        type="button"
                        onClick={() => toggleComponent(componentKey)}
                        className={`rounded-xl border px-3 py-2 text-right text-sm transition ${active ? "border-cyan-400 bg-cyan-500/20 text-cyan-200" : "border-slate-700 bg-slate-950 text-slate-300"}`}
                      >
                        <div className="font-semibold">{meta.label}</div>
                        <div className="text-[11px] text-slate-400">{meta.description}</div>
                      </button>
                    );
                  })}
                </div>
                <div className="mt-3 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setSwitchOn((prev) => !prev)}
                    className={`rounded-full px-3 py-1 text-sm font-bold ${switchOn ? "bg-emerald-500 text-slate-950" : "bg-slate-700 text-slate-200"}`}
                  >
                    {switchOn ? "المفتاح مغلق" : "المفتاح مفتوح"}
                  </button>
                  <button
                    type="button"
                    onClick={resetCircuit}
                    className="rounded-full border border-slate-700 bg-slate-950 px-3 py-1 text-sm text-slate-300"
                  >
                    إعادة ضبط
                  </button>
                </div>
                <p className="mt-2 text-xs text-slate-400">{circuitStatus}</p>
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-sm text-slate-300 flex justify-between">
                  <span>فرق الجهد (V):</span>
                  <span className="text-cyan-400 font-mono">{voltage} فولت</span>
                </label>
                <input type="range" min="1" max="24" value={voltage} onChange={(e) => setVoltage(Number(e.target.value))} className="accent-cyan-500 cursor-pointer" />
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-sm text-slate-300 flex justify-between">
                  <span>المقاومة (R):</span>
                  <span className="text-cyan-400 font-mono">{resistance} Ω</span>
                </label>
                <input type="range" min="1" max="20" value={resistance} onChange={(e) => setResistance(Number(e.target.value))} className="accent-cyan-500 cursor-pointer" />
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-sm text-slate-300 flex justify-between">
                  <span>طول السلك:</span>
                  <span className="text-cyan-400 font-mono">{wireLength} م</span>
                </label>
                <input type="range" min="1" max="12" value={wireLength} onChange={(e) => setWireLength(Number(e.target.value))} className="accent-cyan-500 cursor-pointer" />
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-sm text-slate-300">اختيار نقطة القياس</label>
                <select value={probePoint} onChange={(e) => setProbePoint(e.target.value as OhmProbePoint)} className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-200">
                  <option value="battery">على البطارية</option>
                  <option value="before">قبل المقاومة</option>
                  <option value="resistor">على المقاومة</option>
                  <option value="after">بعد المقاومة</option>
                </select>
              </div>

              <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/10 p-4 text-sm text-slate-200">
                <div className="font-bold text-cyan-300 mb-2">النتائج العملية</div>
                <p>التيار في الدائرة: <span className="font-mono text-cyan-400">{current.toFixed(2)} A</span></p>
                <p>الجهد عند {activeProbe.label}: <span className="font-mono text-cyan-400">{activeProbe.voltage.toFixed(1)} V</span></p>
                <p>القدرة المستهلكة: <span className="font-mono text-cyan-400">{power.toFixed(2)} W</span></p>
                <p className="mt-2 text-xs text-slate-400">{activeProbe.description}</p>
              </div>
            </>
          )}

          {experimentType === "electromagnetic" && (
            <>
              <div className="flex flex-col gap-2">
                <label className="text-sm text-slate-300 flex justify-between">
                  <span>سرعة الدوران:</span>
                  <span className="text-purple-400 font-mono">{speed} دورة/ث</span>
                </label>
                <input type="range" min="1" max="20" value={speed} onChange={(e) => setSpeed(Number(e.target.value))} className="accent-purple-500 cursor-pointer" />
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-sm text-slate-300 flex justify-between">
                  <span>عدد اللفات (N):</span>
                  <span className="text-purple-400 font-mono">{turns} لفة</span>
                </label>
                <input type="range" min="10" max="500" step="10" value={turns} onChange={(e) => setTurns(Number(e.target.value))} className="accent-purple-500 cursor-pointer" />
              </div>

              <div className="rounded-xl border border-purple-500/30 bg-purple-500/10 p-4 text-sm text-slate-200">
                <div className="font-bold text-purple-300 mb-2">النتيجة العملية</div>
                <p>قيمة القوة الدافعة الكهربية المستحثة: <span className="font-mono text-purple-400">{emf.toFixed(2)} V</span></p>
              </div>
            </>
          )}

          {experimentType === "resonance" && (
            <>
              <div className="flex flex-col gap-2">
                <label className="text-sm text-slate-300 flex justify-between">
                  <span>الحث الذاتي (L):</span>
                  <span className="text-green-400 font-mono">{inductance} م.هنري</span>
                </label>
                <input type="range" min="1" max="20" value={inductance} onChange={(e) => setInductance(Number(e.target.value))} className="accent-green-500 cursor-pointer" />
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-sm text-slate-300 flex justify-between">
                  <span>السعة الكهربية (C):</span>
                  <span className="text-green-400 font-mono">{capacitance} ميكروفاراد</span>
                </label>
                <input type="range" min="1" max="50" value={capacitance} onChange={(e) => setCapacitance(Number(e.target.value))} className="accent-green-500 cursor-pointer" />
              </div>

              <div className="rounded-xl border border-green-500/30 bg-green-500/10 p-4 text-sm text-slate-200">
                <div className="font-bold text-green-300 mb-2">النتيجة العملية</div>
                <p>التردد الرنيني: <span className="font-mono text-green-400">{isFinite(resonantFreq) ? resonantFreq.toFixed(2) : 0} Hz</span></p>
              </div>
            </>
          )}

          {experimentType === "modern" && (
            <div className="flex flex-col gap-4 text-sm text-slate-300">
              <p>دراسة تأثير تردد الضوء الساقط على انبعاث الإلكترونات وإنتاج التيار الكهروضوئي.</p>
              <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-slate-200">
                <div className="font-bold text-rose-300 mb-2">حالة التجربة</div>
                <p>الانبعاث الإلكتروني يكون فعالاً عند تردد أعلى من حد الشغل.</p>
              </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col items-center justify-center relative overflow-hidden">
          <canvas ref={canvasRef} width={700} height={400} className="w-full h-[400px] bg-slate-950 border border-slate-800 rounded-xl" />
          <div className="absolute top-8 right-8 bg-slate-900/80 backdrop-blur border border-slate-700 px-3 py-1.5 rounded-lg text-xs text-slate-300">
            {experimentType === "ohm" && "شاشة محاكاة حية لدائرة قانون أوم - الطالب يبنيها بنفسه"}
            {experimentType === "electromagnetic" && "شاشة محاكاة الحث الكهرومغناطيسي"}
            {experimentType === "resonance" && "شاشة محاكاة دائرة الرنين"}
            {experimentType === "modern" && "شاشة محاكاة الفيزياء الحديثة"}
          </div>
        </div>
      </div>
    </div>
    </AuthGuard>
  );
}
