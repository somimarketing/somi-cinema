import Hero from "@/components/sections/hero";
import Intro from "@/components/sections/intro";
import Journey from "@/components/sections/journey";
import Menu from "@/components/sections/menu";
import Place from "@/components/sections/place";
import Kitchen from "@/components/sections/kitchen";
import Reserve from "@/components/sections/reserve";
import Footer from "@/components/sections/footer";

export default function Home() {
  return (
    <main>
      <Hero />
      <Intro />
      <Journey />
      <Menu />
      <Place />
      <Kitchen />
      <Reserve />
      <Footer />
    </main>
  );
}
