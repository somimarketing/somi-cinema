import Header from "@/components/sections/header";
import Hero from "@/components/sections/hero";
import Manifesto from "@/components/sections/manifesto";
import Treatments from "@/components/sections/treatments";
import Visit from "@/components/sections/visit";
import Clinic from "@/components/sections/clinic";
import Team from "@/components/sections/team";
import Testimonial from "@/components/sections/testimonial";
import Faq from "@/components/sections/faq";
import Closing from "@/components/sections/closing";
import Footer from "@/components/sections/footer";
import MobileBar from "@/components/sections/mobile-bar";

export default function Home() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <Manifesto />
        <Treatments />
        <Visit />
        <Clinic />
        <Team />
        <Testimonial />
        <Faq />
        <Closing />
      </main>
      <Footer />
      <MobileBar />
    </>
  );
}
