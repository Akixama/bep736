import { Nav } from "@/components/site/Nav";
import { Hero } from "@/components/site/Hero";
import { Finding } from "@/components/site/Finding";
import { Comparison } from "@/components/site/Comparison";
import { Calculator } from "@/components/site/Calculator";
import { Spec } from "@/components/site/Spec";
import { Footer } from "@/components/site/Footer";

export default function Home() {
  return (
    <>
      <Nav />
      <main id="top" className="flex-1">
        <Hero />
        <Finding />
        <Comparison />
        <Calculator />
        <Spec />
      </main>
      <Footer />
    </>
  );
}
