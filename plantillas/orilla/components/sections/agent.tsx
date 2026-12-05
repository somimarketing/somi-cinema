"use client";
import { useState } from "react";
import site from "@/content/site.config";
import Media from "@/components/media";
import RevealWords from "@/components/motion/reveal-words";
import { waLink } from "@/lib/whatsapp";
import WaIcon from "@/components/wa-icon";

function Choice({ name, options, value, onChange, legend }: { name: string; options: string[]; value: string; onChange: (v: string) => void; legend: string }) {
  return (
    <fieldset>
      <legend className="label mb-3 text-muted">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <label key={o} className="cursor-pointer">
            <input type="radio" name={name} value={o} checked={value === o} onChange={() => onChange(o)} className="peer sr-only" />
            <span className="block rounded-[2px] border border-ink/20 px-3.5 py-2 text-[14px] transition-colors duration-300 hover:border-ink/50 peer-checked:border-ink peer-checked:bg-ink peer-checked:text-salt peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent">
              {o}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** Contacto: retrato del asesor y un formulario corto que arma el mensaje de WhatsApp. */
export default function Agent() {
  const a = site.agent;
  const f = a.form;
  const [name, setName] = useState("");
  const [interest, setInterest] = useState(f.interestOptions[0]);
  const [operation, setOperation] = useState(f.operationOptions[0]);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState(false);
  const [sent, setSent] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) { setError(true); return; }
    setError(false);
    const text = `Hola, soy ${name.trim()}. Busco: ${interest.toLowerCase()}, para ${operation.toLowerCase()}.${msg.trim() ? ` ${msg.trim()}` : ""}`;
    window.open(waLink(text), "_blank", "noopener,noreferrer");
    setSent(true);
  };

  return (
    <section id="contacto" data-nav="light" className="px-gutter relative scroll-mt-16 border-t border-line py-[clamp(5rem,11vw,10rem)]">
      <div className="grid grid-cols-12 gap-x-6 gap-y-14">
        <div className="col-span-12 md:col-span-5">
          <div data-horizon>
            <Media photo={a.photo} sizes="(min-width: 768px) 40vw, 92vw" className="aspect-[4/5] rounded-[2px]" position="50% 30%" overscan parallax={0.06} />
          </div>
          <div className="mt-5 flex items-baseline justify-between gap-6">
            <p className="display text-[28px] leading-none">{a.name}</p>
            <p className="label text-muted">{a.role}</p>
          </div>
          <p className="mt-3 text-[13px] text-muted">{a.photoNote}</p>
        </div>

        <div className="col-span-12 md:col-span-6 md:col-start-7">
          <p className="label text-muted">{a.label}</p>
          <RevealWords text={a.title} italic={[6]} className="display mt-8 max-w-[14ch] text-[clamp(2.4rem,4.4vw,4.6rem)]" />
          <p data-fade className="mt-8 max-w-[44ch] text-[17px] leading-[1.6] text-ink/75">{a.text}</p>

          <form onSubmit={submit} noValidate className="mt-12 space-y-8">
            <div>
              <label htmlFor="c-name" className="label mb-3 block text-muted">{f.name}</label>
              <input
                id="c-name"
                value={name}
                onChange={(e) => { setName(e.target.value); if (error) setError(false); }}
                autoComplete="name"
                aria-invalid={error}
                aria-describedby={error ? "c-name-err" : undefined}
                className={`w-full border-0 border-b bg-transparent py-3 text-[20px] outline-none transition-colors placeholder:text-ink/30 focus:border-ink ${error ? "border-[#B4442E]" : "border-ink/25"}`}
                placeholder="Nombre y apellido"
              />
              {error && <p id="c-name-err" role="alert" className="mt-2 text-[14px] text-[#B4442E]">Escribe tu nombre para que sepamos a quién responder.</p>}
            </div>
            <Choice name="interest" legend={f.interest} options={f.interestOptions} value={interest} onChange={setInterest} />
            <Choice name="operation" legend={f.operation} options={f.operationOptions} value={operation} onChange={setOperation} />
            <div>
              <label htmlFor="c-msg" className="label mb-3 block text-muted">{f.message}</label>
              <textarea id="c-msg" rows={2} value={msg} onChange={(e) => setMsg(e.target.value)} className="w-full resize-none border-0 border-b border-ink/25 bg-transparent py-3 text-[18px] outline-none transition-colors focus:border-ink" />
            </div>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-8">
              <button type="submit" className="label flex h-14 shrink-0 items-center justify-center gap-3 rounded-[2px] bg-sea px-7 text-foam transition-colors duration-500 hover:bg-accent">
                <WaIcon className="h-[18px] w-[18px]" />
                <span className="roll"><span>{f.submit}</span><span aria-hidden>{f.submit}</span></span>
              </button>
              <p className="text-[13px] leading-[1.5] text-muted">
                <span aria-live="polite">{sent ? "Listo. Abrimos WhatsApp en otra pestaña con tu mensaje." : f.note}</span>{" "}
                {/* LFPDPPP: quien deja sus datos ve el enlace al aviso de privacidad (el mismo del pie). */}
                <a href={site.footer.legalHref} className="text-ink underline underline-offset-[3px]">{site.footer.legal}</a>
              </p>
            </div>
          </form>

          <dl className="mt-14 grid grid-cols-2 gap-6 border-t border-line pt-6 text-[15px]">
            <div><dt className="label text-muted">Teléfono</dt><dd className="mt-2">{site.contact.phone}</dd></div>
            <div><dt className="label text-muted">Correo</dt><dd className="mt-2">{site.contact.email}</dd></div>
            <div><dt className="label text-muted">Oficina</dt><dd className="mt-2">{site.contact.address}</dd></div>
            <div><dt className="label text-muted">Horario</dt><dd className="mt-2">{site.contact.hours}</dd></div>
          </dl>
        </div>
      </div>
    </section>
  );
}
