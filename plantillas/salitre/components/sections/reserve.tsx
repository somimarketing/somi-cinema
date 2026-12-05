"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { site } from "@/content/site.config";
import SplitRise from "@/components/motion/split-rise";
import Reveal from "@/components/motion/reveal";

/**
 * Reservaciones como una frase: el visitante completa los huecos y el
 * botón abre WhatsApp con el mensaje listo. No guarda datos.
 */
export default function Reserve() {
  const { reserve, contact, brand } = site;
  const [guests, setGuests] = useState(2);
  const [date, setDate] = useState("");
  const [time, setTime] = useState(reserve.times[4] ?? reserve.times[0]);
  const [name, setName] = useState("");
  const [touched, setTouched] = useState(false);
  const [days, setDays] = useState<{ value: string; label: string }[]>([]);

  // Próximos días, calculados en el navegador para usar la fecha local
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("es-MX", { weekday: "long", day: "numeric", month: "long" });
    const list = Array.from({ length: reserve.daysAhead }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() + i);
      const value = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      return { value, label: i === 0 ? "hoy" : i === 1 ? "mañana" : fmt.format(d) };
    });
    setDays(list);
  }, [reserve.daysAhead]);

  const phone = contact.whatsapp.replace(/\D/g, "");
  const valid = date !== "" && name.trim().length > 1;

  const href = useMemo(() => {
    const d = date ? new Date(`${date}T12:00:00`).toLocaleDateString("es-MX", { weekday: "long", day: "numeric", month: "long" }) : "";
    const msg = `Hola ${brand.name}, quiero reservar una mesa para ${guests} ${guests === 1 ? "persona" : "personas"} el ${d} a las ${time}. A nombre de ${name.trim()}.`;
    return `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`;
  }, [brand.name, guests, date, time, name, phone]);

  const field = "focus-visible:outline-none border-b border-salt/40 bg-transparent text-salt outline-none transition-colors focus:border-ember placeholder:text-salt/35";

  return (
    <section id="reservar" className="relative overflow-hidden bg-night text-salt" aria-labelledby="reservar-title">
      <div className="absolute inset-0">
        <Image src={reserve.image.src} alt="" fill sizes="100vw" className="object-cover opacity-35" />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(14,20,18,0.96)_0%,rgba(14,20,18,0.82)_55%,rgba(14,20,18,0.55)_100%)]" />
      </div>

      <div className="wrap relative grid grid-cols-12 gap-x-6 gap-y-16 py-[clamp(110px,16vh,200px)]">
        <div className="col-span-12 lg:col-span-8">
          <p className="label mb-8 text-tide">{reserve.label}</p>
          <SplitRise id="reservar-title" text={reserve.title} className="display text-[clamp(56px,8vw,140px)] leading-[0.88] tracking-[-0.05em]" />
          <p className="mt-8 max-w-[44ch] text-[15px] leading-relaxed text-salt/70">{reserve.text}</p>

          <form
            className="display mt-14 text-[clamp(26px,3.3vw,52px)] font-normal leading-[1.45] tracking-[-0.03em]"
            onSubmit={(e) => {
              e.preventDefault();
              setTouched(true);
              if (valid) window.open(href, "_blank", "noopener,noreferrer");
            }}
            noValidate
          >
            <p>
              Mesa para{" "}
              <span className="inline-flex items-center gap-2 align-baseline">
                <button type="button" aria-label="Una persona menos" onClick={() => setGuests((g) => Math.max(1, g - 1))} className="text-[0.6em] text-salt/50 transition-colors hover:text-ember">−</button>
                <output aria-live="polite" className="italic tabular-nums text-ember">{guests}</output>
                <button type="button" aria-label="Una persona más" onClick={() => setGuests((g) => Math.min(reserve.maxGuests, g + 1))} className="text-[0.6em] text-salt/50 transition-colors hover:text-ember">+</button>
              </span>{" "}
              {guests === 1 ? "persona" : "personas"}, el{" "}
              <label className="sr-only" htmlFor="r-date">Fecha</label>
              <select
                id="r-date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                style={{ fieldSizing: "content" } as React.CSSProperties}
                className={`${field} min-w-[3.4em] max-w-[11em] cursor-pointer appearance-none font-[inherit] italic ${date ? "" : "text-salt/40"} ${touched && !date ? "border-ember" : ""}`}
              >
                <option value="" disabled className="bg-night text-[16px] not-italic">qué día</option>
                {days.map((d) => (
                  <option key={d.value} value={d.value} className="bg-night text-[16px] not-italic text-salt">{d.label}</option>
                ))}
              </select>{" "}
              a las{" "}
              <label className="sr-only" htmlFor="r-time">Hora</label>
              <select id="r-time" value={time} onChange={(e) => setTime(e.target.value)} style={{ fieldSizing: "content" } as React.CSSProperties} className={`${field} cursor-pointer appearance-none font-[inherit] italic`}>
                {reserve.times.map((t) => (
                  <option key={t} value={t} className="bg-night text-[16px] not-italic">{t}</option>
                ))}
              </select>
              . A nombre de{" "}
              <label className="sr-only" htmlFor="r-name">Nombre</label>
              <input
                id="r-name"
                type="text"
                autoComplete="name"
                placeholder="tu nombre"
                style={{ fieldSizing: "content" } as React.CSSProperties}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={`${field} min-w-[5.5em] max-w-[12em] font-[inherit] italic ${touched && name.trim().length < 2 ? "border-ember" : ""}`}
              />
              .
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4 font-sans text-[15px] tracking-normal [word-spacing:normal]">
              <button type="submit" className="group inline-flex items-center gap-4">
                <span className="grid h-14 w-14 place-items-center rounded-full bg-ember text-night transition-transform duration-500 [transition-timing-function:var(--ease-out)] group-hover:scale-110">→</span>
                <span className="link-draw">{reserve.button}</span>
              </button>
              <p className="text-[13px] text-salt/55" role="status">
                {touched && !valid ? "Falta la fecha o tu nombre." : "Se abre WhatsApp con el mensaje listo."}
              </p>
              {/* LFPDPPP: quien deja su nombre ve el enlace al aviso de privacidad (el mismo del pie). */}
              <Link href={site.footer.privacy.href} className="text-[13px] text-salt/70 underline underline-offset-[3px]">{site.footer.privacy.label}</Link>
            </div>
          </form>
        </div>

        <Reveal className="col-span-12 grid content-end gap-10 text-[14px] lg:col-span-3 lg:col-start-10" stagger={0.07}>
          <div>
            <p className="label mb-4 text-tide">Horario</p>
            {contact.hours.map((h) => (
              <div key={h.days} className="flex justify-between gap-4 border-b border-salt/15 py-2.5">
                <span className="text-salt/70">{h.days}</span>
                <span>{h.time}</span>
              </div>
            ))}
          </div>
          <div id="direccion">
            <p className="label mb-4 text-tide">Dirección</p>
            <address className="not-italic leading-relaxed">
              {contact.address.map((l) => (
                <span key={l} className="block">{l}</span>
              ))}
            </address>
            {/* Sin enlace a mapas no se muestra: la dirección ya está aquí. */}
            {contact.mapsUrl && (
              <a href={contact.mapsUrl} target="_blank" rel="noreferrer" className="link-draw mt-3 inline-block text-salt/80">Abrir en mapas ↗</a>
            )}
          </div>
          <div className="grid gap-1.5">
            <p className="label mb-3 text-tide">Contacto</p>
            <span>{contact.phone}</span>
            <span>{contact.email}</span>
            {contact.instagram.href ? (
              <a href={contact.instagram.href} target="_blank" rel="noreferrer" className="link-draw w-fit">{contact.instagram.label}</a>
            ) : (
              <span>{contact.instagram.label}</span>
            )}
          </div>
          <p className="text-[13px] text-salt/55">{reserve.groups}</p>
        </Reveal>
      </div>
    </section>
  );
}
