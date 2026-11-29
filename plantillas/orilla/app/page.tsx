import SmoothScroll from "@/components/smooth-scroll";
import MotionDirector from "@/components/motion/motion-director";
import Nav from "@/components/nav";
import Cursor from "@/components/cursor";
import WhatsappFloat from "@/components/whatsapp-float";
import Hero from "@/components/sections/hero";
import Manifesto from "@/components/sections/manifesto";
import Listings from "@/components/sections/listings";
import Development from "@/components/sections/development";
import Life from "@/components/sections/life";
import Place from "@/components/sections/place";
import Process from "@/components/sections/process";
import Agent from "@/components/sections/agent";
import Footer from "@/components/sections/footer";

export default function Home() {
  return (
    <>
      <SmoothScroll />
      <Nav />
      <main className="relative z-10 overflow-x-clip bg-salt">
        <Hero />
        <Manifesto />
        <Listings />
        <Development />
        <Life />
        <Place />
        <Process />
        <Agent />
      </main>
      <Footer />
      <WhatsappFloat />
      <Cursor />
      <MotionDirector />
    </>
  );
}
