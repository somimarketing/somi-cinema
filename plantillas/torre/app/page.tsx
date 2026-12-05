import SmoothScroll from "@/components/smooth-scroll";
import MotionDirector from "@/components/motion-director";
import Nav from "@/components/nav";
import Cursor from "@/components/cursor";
import CookieBanner from "@/components/cookie-banner";
import HelixLayer from "@/components/three/helix-layer";
import Hero from "@/components/sections/hero";
import Momentum from "@/components/sections/momentum";
import Format from "@/components/sections/format";
import Interlude from "@/components/sections/interlude";
import Towers from "@/components/sections/towers";
import Materials from "@/components/sections/materials";
import Location from "@/components/sections/location";
import People from "@/components/sections/people";
import Status from "@/components/sections/status";
import Floors from "@/components/sections/floors";
import Footer from "@/components/sections/footer";

export default function Home() {
  return (
    <>
      <SmoothScroll />
      <HelixLayer />
      <Nav />
      <main className="overflow-x-clip">
        <Hero />
        <Momentum />
        <Format />
        <Interlude />
        <Towers />
        <Materials />
        <Location />
        <People />
        <Status />
        <Floors />
      </main>
      <Footer />
      <CookieBanner />
      <Cursor />
      <MotionDirector />
    </>
  );
}
