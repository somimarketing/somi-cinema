import Hero from "@/components/Hero";
import Manifesto from "@/components/sections/Manifesto";
import Work from "@/components/sections/Work";
import Marquee from "@/components/sections/Marquee";
import Services from "@/components/sections/Services";
import Featured from "@/components/sections/Featured";
import Studio from "@/components/sections/Studio";
import Press from "@/components/sections/Press";
import Contact from "@/components/sections/Contact";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <main id="top">
      <Hero />
      <Manifesto />
      <Work />
      <Marquee />
      <Services />
      <Featured />
      <Studio />
      <Press />
      <Contact />
      <Footer />
    </main>
  );
}
