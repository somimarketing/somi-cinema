import { site } from "@/content/site.config";
import Loader from "@/components/loader";
import Hero from "@/components/hero";
import Intro from "@/components/intro";
import Stats from "@/components/stats";
import RouteMap from "@/components/route-map";
import Chapter from "@/components/chapter";
import Hop from "@/components/hop";
import WindowGallery from "@/components/window-gallery";
import Itineraries from "@/components/itineraries";
import Tips from "@/components/tips";
import Plan from "@/components/plan";
import Footer from "@/components/footer";
import Nav from "@/components/nav";
import Passport from "@/components/passport";

const tones = ["light", "sea", "light", "night", "light"] as const;

export default function Page() {
  const stops = site.stops;
  return (
    <>
      <Nav />
      <Passport />
      <main>
        <Loader />
        <Hero />
        <Intro />
        <Stats />
        <RouteMap />
        <Hop id="paradas" from={null} to={0} tone={tones[0]} />
        {stops.map((s, i) => (
          <div key={s.id}>
            <Chapter stop={s} tone={tones[i % tones.length]} />
            {s.next && i === stops.length - 2 && <WindowGallery />}
            {s.next && <Hop from={i} to={i + 1} tone={tones[(i + 1) % tones.length]} />}
          </div>
        ))}
        <Itineraries />
        <Tips />
        <Plan />
        <Footer />
      </main>
    </>
  );
}
