import { AuthGuard } from "@/components/auth-guard";
import { Navbar } from "@/components/navbar";
import { HeroSection } from "@/components/hero-section";
import { FeaturesSection } from "@/components/features-section";
import { CurriculumSection } from "@/components/curriculum-section";
import { SimulationShowcase } from "@/components/simulation-showcase";
import { FooterSection } from "@/components/footer-section";

export default function Home() {
  return (
    <AuthGuard>
      <main className="min-h-screen bg-slate-950 text-slate-50 antialiased selection:bg-cyan-500 selection:text-slate-950">
        <Navbar />
        <HeroSection />
        <FeaturesSection />
        <CurriculumSection />
        <SimulationShowcase />
        <FooterSection />
      </main>
    </AuthGuard>
  );
}