import Image from "next/image";
import site from "@/content/site.config";
import Hero from "@/components/home/hero";
import ApproachSlider from "@/components/home/approach-slider";
import ProcessSteps from "@/components/home/process";
import { Label } from "@/components/ui/label";
import { BlockButton } from "@/components/ui/button";
import { SectionHeading } from "@/components/ui/section-heading";
import { PathCard, AreaCard } from "@/components/ui/cards";
import { Blinds } from "@/components/ui/blinds";
import { Wordmark } from "@/components/wordmark";
import BlurHighlight from "@/components/motion/blur-highlight";
import ScrollMask from "@/components/motion/scroll-mask";
import Link from "next/link";
import Closing from "@/components/closing";

const half = "grid grid-cols-1 md:grid-cols-2";

function Accent({ text, words, className }: { text: string; words: string[]; className?: string }) {
  return (
    <BlurHighlight
      highlightedBits={words}
      highlightMode="text"
      highlightColor="var(--c-accent)"
      blurAmount={6}
      inactiveOpacity={0}
      highlightDelay={0.5}
      highlightDuration={1.2}
      viewportOptions={{ once: true, amount: 0.4 }}
      className={className}
    >
      {text}
    </BlurHighlight>
  );
}

export default function Home() {
  const h = site.home;
  const founder = site.team.find((m) => m.slug === h.founder.member) ?? site.team[0];
  return (
    <>
      <Hero />

      {/* La idea */}
      <section className="gx">
        <div className={`${half} border-t border-line`}>
          <div className="flex flex-col pb-[10px] md:border-r md:border-line md:pr-[10px]">
            <Label className="pt-[14px]">{h.idea.label}</Label>
            <h2 className="t-h2 mt-[34px] max-w-[14ch] md:text-[clamp(30px,2.5vw,38px)] md:leading-[1.02]">{h.idea.title}</h2>
            <p className="t-small mt-[60px] text-muted md:mt-auto md:pt-[80px]">{h.idea.note}</p>
            <div className="relative mt-[10px] aspect-[4/3] w-full overflow-hidden">
              <Image src={site.images.idea} alt="" fill sizes="(min-width:768px) 50vw, 100vw" className="object-cover" />
              <div className="absolute inset-0 grid place-items-center text-paper"><Wordmark className="text-[clamp(22px,2.2vw,32px)]" /></div>
            </div>
          </div>
          <div className="flex flex-col pb-[10px] md:pl-[10px]">
            <p className="t-small hidden pt-[14px] md:block">{h.idea.aside}</p>
            <div className="mt-[60px] md:mt-auto md:max-w-[34ch]">
              <Accent text={h.idea.heading} words={h.idea.highlight} className="t-h2 max-w-[13ch] text-[clamp(32px,2.9vw,42px)]" />
              <div className="t-body mt-6 space-y-4 max-w-[38ch]">
                {h.idea.paragraphs.map((p) => <p key={p}>{p}</p>)}
              </div>
              <div className="mt-[64px] md:mt-[90px]">
                <BlockButton href={h.idea.cta.href}>{h.idea.cta.label}</BlockButton>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Cifras */}
      <section className="gx mt-[120px] md:mt-[140px]">
        <div className={`${half} border-t border-line`}>
          <Label className="py-[14px] md:border-r md:border-line">{h.stats.label}</Label>
          <ul>
            {h.stats.items.map((s) => (
              <li key={s.label} className="grid grid-cols-[minmax(0,1fr)_38%] border-b border-line py-[10px] md:grid-cols-2 md:pl-[10px] first:md:pt-[14px]">
                <span className="t-num text-ink">{s.value}</span>
                <span className="flex items-start justify-between t-small pt-[10px]">
                  {s.label}
                  <span className="size-[9px] rounded-full bg-mist" />
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Cómo te ayudamos */}
      <section className="mt-[120px] md:mt-[160px]">
        <SectionHeading id="como-ayudamos">{h.paths.heading}</SectionHeading>
        <div className="mt-[60px] md:mt-[110px]">
          <div className={half}>
            <Label className="gx py-[14px]">{h.paths.label}</Label>
          </div>
          <div className="relative overflow-hidden">
            <Image src={site.images.paths} alt="" fill sizes="100vw" className="object-cover object-[50%_30%]" />
            <div className="absolute inset-0 bg-gradient-to-b from-night/10 via-transparent to-night/50" />
            <div className={`${half} gx relative min-h-[90vh] gap-[10px] pb-[30vh] pt-[14px] md:pb-[32vh]`}>
              <h3 className="t-h2 text-paper">{h.paths.title}</h3>
              <div className="no-scrollbar -mx-[var(--gutter)] flex snap-x snap-mandatory gap-[10px] overflow-x-auto px-[var(--gutter)] pt-[24px] sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 md:self-start md:pt-0">
                {h.paths.cards.map((c, i) => <PathCard key={c.title} n={i + 1} {...c} className="w-[78%] shrink-0 snap-start sm:w-auto" />)}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Áreas */}
      <section className="pt-[40px]">
        <SectionHeading>{h.areas.heading}</SectionHeading>
        <div className="mt-[60px] md:mt-[110px]">
          <div className={half}>
            <Label className="gx py-[14px]">{h.areas.label}</Label>
          </div>
          <div className="bg-mist">
            <div className={half}>
              <div />
              <div className="gx relative py-[14px]">
                <p className="t-small absolute right-[var(--gutter)] top-[18px] hidden text-muted md:block">{h.areas.note}</p>
                <Accent text={h.areas.title} words={h.areas.highlight} className="t-h2 max-w-[14ch] text-[clamp(32px,2.9vw,42px)]" />
                <p className="t-body mt-6 max-w-[42ch]">{h.areas.text}</p>
              </div>
            </div>
            <div className="gx no-scrollbar flex snap-x snap-mandatory gap-[10px] overflow-x-auto pt-[60px] sm:grid sm:grid-cols-2 sm:overflow-visible md:grid-cols-3 lg:grid-cols-6">
              {site.areas.map((a, i) => (
                <AreaCard key={a.slug} n={i + 1} title={a.title} short={a.short} href={`/areas/${a.slug}`} icon={a.icon} cta={h.areas.cardLink} className="w-[78%] shrink-0 snap-start sm:w-auto" />
              ))}
            </div>
            <div className="gx flex justify-center pb-[150px] pt-[50px]">
              <BlockButton href={h.areas.cta.href} className="md:w-[calc(33.333%+10px)]">{h.areas.cta.label}</BlockButton>
            </div>
          </div>
        </div>
      </section>

      {/* Enfoque */}
      <section className="bg-mist pt-[20px]">
        <SectionHeading>{h.approach.heading}</SectionHeading>
        <div className="mt-[60px] md:mt-[110px]">
          <div className={half}>
            <Label className="gx py-[14px]">{h.approach.label}</Label>
          </div>
          <div className={`${half} bg-paper`}>
            <div className="relative min-h-[60vh] md:min-h-[100vh]">
              <Image src={site.images.approach} alt="" fill sizes="(min-width:768px) 50vw, 100vw" className="object-cover" />
            </div>
            <div className="gx flex flex-col py-[14px] md:pb-[40px]">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <Accent text={h.approach.title} words={h.approach.highlight} className="t-h2 max-w-[12ch] text-[clamp(32px,2.9vw,42px)]" />
                <p className="t-small max-w-[34ch] pt-[6px]">{h.approach.text}</p>
              </div>
              <div className="mt-[60px] md:mt-auto">
                <ApproachSlider />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Proceso */}
      <section id="proceso" className="scroll-mt-[54px]">
        <div className="bg-mist pt-[20px]">
          <SectionHeading>{h.process.heading}</SectionHeading>
          <div className={`${half} mt-[60px] md:mt-[110px]`}>
            <Label className="gx py-[14px]">{h.process.label}</Label>
          </div>
        </div>
        <div className="pt-[120px]">
          <ProcessSteps steps={h.process.steps} />
          <div className="gx flex justify-center pb-[140px] pt-[60px]">
            <BlockButton href={h.process.cta.href} className="md:w-[calc(33.333%+10px)]">{h.process.cta.label}</BlockButton>
          </div>
        </div>
      </section>

      {/* Interludio */}
      <section className="relative">
        <ScrollMask variant="wipe" angle={180} src={site.images.interlude} scrollLength={0.8} settle={0.72} radius={0} inset={false} startOnEnter zoom={1.12} feather={18} revealContent background="var(--c-paper)">
          <div className="gx absolute inset-x-0 top-1/2 grid -translate-y-1/2 grid-cols-2 t-small text-paper md:grid-cols-[1fr_1fr_auto]">
            <Label light>{h.interlude.left}</Label>
            <p className="hidden md:block">{h.interlude.center}</p>
            <Link href={h.interlude.right.href} className="u-link justify-self-end">{h.interlude.right.label}</Link>
          </div>
        </ScrollMask>
        <Blinds count={10} mode="open" className="absolute inset-x-0 top-0 z-10 h-[18vh]" offset={["start 60%", "start start"]} />
      </section>

      {/* Socio fundador */}
      <section>
        <div className="relative h-[34vh] min-h-[220px] overflow-hidden">
          <Image src={site.images.founderStrip} alt="" fill sizes="100vw" className="object-cover object-[50%_35%]" />
        </div>
        <div className="bg-mist pt-[20px]">
          <SectionHeading>{h.founder.heading}</SectionHeading>
          <div className={`${half} mt-[60px] md:mt-[110px]`}>
            <Label className="gx py-[14px]">{h.founder.label}</Label>
          </div>
        </div>
        <div className={`${half} gx`}>
          <div className="flex flex-col py-[14px] md:border-r md:border-line md:pr-[10px]">
            <blockquote className="t-h2 max-w-[18ch] text-[clamp(28px,2.6vw,38px)]">{h.founder.quote}</blockquote>
            <p className="t-small mt-6 text-muted">{h.founder.quoteSource}</p>
            <div className="mt-[80px] grid grid-cols-1 gap-4 border-t border-line pt-[14px] md:mt-auto md:grid-cols-3">
              <p className="t-small">{h.founder.aboutLabel}</p>
              <div className="t-small space-y-3 md:col-span-2 md:max-w-[44ch]">
                <p className="font-medium">{founder.name}</p>
                {founder.bio.map((b) => <p key={b}>{b}</p>)}
              </div>
            </div>
            <div className="mt-8 grid grid-cols-1 gap-4 border-t border-line pt-[14px] md:grid-cols-3">
              <span className="hidden md:block" />
              <p className="t-small md:col-span-2">
                {h.founder.socialsLabel}{" "}
                {founder.links.map((l) => <a key={l.href} href={l.href} className="u-link" target="_blank" rel="noreferrer">{l.label}</a>)}
              </p>
            </div>
            <div className="mt-[50px]">
              <BlockButton href={h.founder.cta.href}>{h.founder.cta.label}</BlockButton>
            </div>
          </div>
          <figure className="py-[14px] md:pl-[10px]">
            <div className="relative aspect-[4/5] w-full overflow-hidden">
              <Image src={founder.image} alt={founder.name} fill sizes="(min-width:768px) 50vw, 100vw" className="object-cover object-[50%_20%]" />
              <Blinds count={11} mode="close" className="absolute inset-x-0 bottom-0 h-[28%]" offset={["start end", "end start"]} />
            </div>
            <figcaption className="t-small mt-2 text-muted">{founder.caption}</figcaption>
          </figure>
        </div>
      </section>

      {/* Primer paso */}
      <section className="pt-[140px]">
        <SectionHeading>{h.firstStep.heading}</SectionHeading>
        <div className={`${half} mt-[60px] md:mt-[110px]`}>
          <Label className="gx py-[14px]">{h.firstStep.label}</Label>
        </div>
        <div className="relative overflow-hidden text-paper">
          <Image src={site.images.firstStep} alt="" fill sizes="100vw" className="object-cover" />
          <div className="absolute inset-0 bg-night/25" />
          <div className={`${half} gx relative gap-[10px] pb-[40vh] pt-[14px]`}>
            <div>
              <h3 className="t-h2">{h.firstStep.title.map((t) => <span key={t} className="block">{t}</span>)}</h3>
              <p className="t-small mt-5 max-w-[40ch]">{h.firstStep.text}</p>
              <BlockButton href={h.firstStep.cta.href} variant="white" className="mt-8 md:w-1/2">{h.firstStep.cta.label}</BlockButton>
            </div>
            <div className="mt-10 space-y-[10px] md:mt-0">
              {h.firstStep.options.map((o, i) => (
                <Link key={o.title} href={o.href} className="group flex min-h-[156px] flex-col rounded-[8px] bg-white text-ink">
                  <div className="flex items-center justify-between border-b border-mist px-[10px] py-[7px] t-small text-muted">
                    <span>{String(i + 1).padStart(2, "0")}</span>
                    <span className="size-[9px] rounded-full bg-line transition-colors group-hover:bg-accent" />
                  </div>
                  <div className="grid grid-cols-1 gap-3 px-[10px] pt-[12px] md:grid-cols-2">
                    <h4 className="t-h3 text-[22px]">{o.title}</h4>
                    <p className="t-small max-w-[30ch]">{o.text}</p>
                  </div>
                  <div className="mt-auto flex justify-between border-t border-dashed border-line px-[10px] py-[9px] t-small text-muted group-hover:text-ink">
                    <span>{o.link}</span><span aria-hidden>→</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <Closing />
    </>
  );
}
