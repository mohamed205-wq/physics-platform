import Link from "next/link";

interface LegalSection {
  title: string;
  body: string[];
}

interface LegalPageProps {
  title: string;
  intro: string;
  sections: LegalSection[];
}

export function LegalPage({ title, intro, sections }: LegalPageProps) {
  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 px-4 py-16" dir="rtl">
      <div className="mx-auto flex max-w-4xl flex-col gap-8 rounded-3xl border border-slate-800 bg-slate-900/90 p-8 shadow-2xl">
        <div className="flex flex-col gap-3">
          <Link href="/" className="w-fit text-sm text-cyan-400 transition hover:text-cyan-300">
            ← العودة إلى الصفحة الرئيسية
          </Link>
          <h1 className="text-3xl font-extrabold text-cyan-400">{title}</h1>
          <p className="text-sm leading-7 text-slate-400">{intro}</p>
        </div>

        <div className="flex flex-col gap-5">
          {sections.map((section) => (
            <section key={section.title} className="rounded-2xl border border-slate-800 bg-slate-950/70 p-5">
              <h2 className="mb-3 text-lg font-bold text-white">{section.title}</h2>
              {section.body.map((paragraph) => (
                <p key={paragraph} className="mb-2 text-sm leading-7 text-slate-300">
                  {paragraph}
                </p>
              ))}
            </section>
          ))}
        </div>
      </div>
    </main>
  );
}
