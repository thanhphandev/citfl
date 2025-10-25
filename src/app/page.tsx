import { Navbar } from "@/components/landing/navbar";
import { HeroSection } from "@/components/landing/hero-section";
import { DeviceMockup } from "@/components/landing/device-mockup";
import { FeaturesGrid } from "@/components/landing/features-grid";
import { CTASection } from "@/components/landing/cta-section";
import { Footer } from "@/components/landing/footer";

export default function Home() {
  return (
    <div className="bg-background relative min-h-screen">
      <Navbar />
      <HeroSection />
      <DeviceMockup />
      <FeaturesGrid />
      <CTASection />
      <Footer />
    </div>
  );
}
