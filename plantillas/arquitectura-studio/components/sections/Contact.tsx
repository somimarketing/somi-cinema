import Image from "next/image";
import { site } from "@/content/site.config";
import AnimatedTitle from "@/components/AnimatedTitle";

export default function Contact() {
  const c = site.contact;
  return (
    <section id="contacto" className="relative overflow-hidden bg-ink text-[#f4f1ec]">
      <Image src={c.image.src} alt="" fill sizes="100vw" className="object-cover opacity-45" />
      <div className="absolute inset-0 bg-gradient-to-b from-ink/60 via-ink/30 to-ink/90" />
      <div className="wrap relative flex min-h-[100svh] flex-col justify-between pt-32 pb-10 md:pt-40">
        <div className="grid grid-cols-1 gap-y-6 md:grid-cols-12 md:gap-x-8">
          <p className="label !text-white/60 md:col-span-3">{c.label}</p>
          <div className="md:col-span-9">
            <a href={`mailto:${c.email}`} className="group block">
              <AnimatedTitle lines={[c.title]} className="display text-[clamp(3.2rem,9vw,9.5rem)] max-w-[12ch]" />
            </a>
            <p className="lead mt-8 max-w-[40ch] text-white/75">{c.text}</p>
            <a href={`mailto:${c.email}`} className="mt-10 inline-flex items-center gap-3 text-[clamp(1.2rem,1.8vw,1.6rem)] font-display tracking-[-0.01em]">
              <span className="link-line-on">{c.email}</span>
              <span aria-hidden>→</span>
            </a>
          </div>
        </div>

        <div className="mt-24 grid grid-cols-2 gap-x-6 gap-y-8 border-t border-white/20 pt-6 text-[15px] text-white/80 md:grid-cols-12 md:gap-x-8">
          <div className="md:col-span-3">
            <p className="label !text-white/50">Teléfono</p>
            <p className="mt-2">{c.phone}</p>
            {c.whatsapp ? (
              <a href={c.whatsapp} className="link-line mt-1 inline-block">
                WhatsApp
              </a>
            ) : null}
          </div>
          <div className="md:col-span-3">
            <p className="label !text-white/50">Estudio</p>
            <address className="mt-2 not-italic">
              {c.address.map((l) => (
                <span key={l} className="block">
                  {l}
                </span>
              ))}
            </address>
          </div>
          <div className="md:col-span-3">
            <p className="label !text-white/50">Horario</p>
            <p className="mt-2">{c.hours}</p>
          </div>
          <div className="md:col-span-3">
            <p className="label !text-white/50">Redes</p>
            <ul className="mt-2">
              {site.social.map((s) => (
                <li key={s.label}>
                  {/* Sin URL (href vacío) la red se muestra como texto, no como un enlace que no lleva a ningún lado. */}
                  {s.href ? (
                    <a href={s.href} className="link-line" target="_blank" rel="noreferrer">
                      {s.label}
                    </a>
                  ) : (
                    <span>{s.label}</span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
