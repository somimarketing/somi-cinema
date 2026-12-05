import { site } from "@/content/site.config";
import AnimatedTitle from "@/components/AnimatedTitle";

export default function Services() {
  const { services, process } = site;
  return (
    <section id="proceso" className="bg-ink text-paper">
      <div className="wrap py-28 md:py-44">
        <div className="grid grid-cols-1 gap-y-6 md:grid-cols-12 md:gap-x-8">
          <p className="label !text-paper/55 md:col-span-3">{services.label}</p>
          <AnimatedTitle lines={[services.title]} className="h-section md:col-span-9" />
        </div>

        <ul className="mt-16 border-t border-white/15 md:mt-28">
          {services.items.map((s, i) => (
            <li
              key={s.title}
              className="group grid grid-cols-[2.5rem_1fr] gap-x-4 gap-y-3 border-b border-white/15 py-7 md:grid-cols-12 md:items-baseline md:gap-x-8 md:py-10"
            >
              <span className="label !text-paper/55 tabular-nums md:col-span-1">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="font-display text-[clamp(1.9rem,4.4vw,4.25rem)] leading-[1] tracking-[-0.03em] transition-transform duration-700 ease-[var(--ease-out)] md:col-span-6 md:col-start-4 md:group-hover:translate-x-3">
                {s.title}
              </h3>
              <p className="col-start-2 max-w-[40ch] text-[16px] leading-[1.55] text-paper/65 md:col-span-3 md:col-start-10">{s.text}</p>
            </li>
          ))}
        </ul>

        <div className="mt-28 grid grid-cols-1 gap-y-6 md:mt-40 md:grid-cols-12 md:gap-x-8">
          <p className="label !text-paper/55 md:col-span-3">{process.label}</p>
          <ol className="grid grid-cols-1 gap-y-10 sm:grid-cols-2 sm:gap-x-8 md:col-span-9 lg:grid-cols-4">
            {process.steps.map((step, i) => (
              <li key={step.title} className="border-t border-white/25 pt-5">
                <span className="label !text-paper/55 tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-8 font-display text-[1.75rem] leading-[1.1] tracking-[-0.02em] md:mt-14">{step.title}</h3>
                <p className="mt-3 text-[15px] leading-[1.55] text-paper/65">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
