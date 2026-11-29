import { site } from "@/content/site.config";

export default function Press() {
  const p = site.press;
  return (
    <section className="wrap pb-28 md:pb-44">
      <div className="grid grid-cols-1 gap-y-6 md:grid-cols-12 md:gap-x-8">
        <p className="label md:col-span-3">{p.label}</p>
        <ul className="border-t border-line md:col-span-9">
          {p.items.map((item, i) => (
            <li key={i}>
              <a
                href={item.href}
                className="group grid grid-cols-[1fr_auto] items-baseline gap-x-6 gap-y-1 border-b border-line py-5 transition-colors duration-500 hover:text-accent md:grid-cols-[14rem_1fr_5rem_1.5rem] md:py-6"
              >
                <span className="label !text-current md:text-[15px]">{item.outlet}</span>
                <span className="col-span-2 font-display text-[1.3rem] leading-[1.2] tracking-[-0.015em] md:col-span-1 md:text-[1.6rem]">
                  {item.title}
                </span>
                <span className="label tabular-nums md:text-right">{item.year}</span>
                <span aria-hidden className="hidden text-right transition-transform duration-500 ease-[var(--ease-out)] group-hover:translate-x-1 md:block">
                  ↗
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
