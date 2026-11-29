import StaggeredText from "@/components/motion/staggered-text";
import { Label } from "./ui/label";

/** Encabezado de subpágina: título gigante, etiqueta y entrada a la mitad derecha. */
export default function PageIntro({ title, label, lead }: { title: string; label: string; lead: string }) {
  return (
    <section className="gx pt-[calc(var(--header-h)+8px)]">
      <StaggeredText as="h1" text={title} segmentBy="words" delay={80} duration={1} direction="bottom" blur={false} className="t-giant" />
      <div className="mt-[18vh] grid grid-cols-1 gap-6 pb-[14px] md:mt-[24vh] md:grid-cols-2">
        <Label className="pt-[8px]">{label}</Label>
        <p className="t-h2 max-w-[22ch] text-[clamp(28px,2.6vw,40px)] font-medium leading-[1.05]">{lead}</p>
      </div>
    </section>
  );
}
