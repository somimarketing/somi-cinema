import Nav from "@/components/nav";
import Hero from "@/components/hero";
import Manifesto from "@/components/manifesto";
import Cases from "@/components/cases";
import Voice from "@/components/voice";
import Steps from "@/components/steps";
import Integrations from "@/components/integrations";
import Plans from "@/components/plans";
import Faq from "@/components/faq";
import FinalCta from "@/components/final-cta";

export default function Home() {
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <Manifesto />
        <Cases />
        <Voice />
        <Steps />
        <Integrations />
        <Plans />
        <Faq />
        <FinalCta />
      </main>
    </>
  );
}
