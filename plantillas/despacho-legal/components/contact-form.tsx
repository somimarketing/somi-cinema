"use client";
import { useState } from "react";
import site from "@/content/site.config";
import { ArrowCircle } from "./ui/arrow";

export default function ContactForm() {
  const f = site.contactPage.form;
  const [sent, setSent] = useState(false);
  const action = site.contact.formAction;
  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    // Vista estática (SOMI_VISTA=1): el formulario es de muestra y no envía nada.
    if (process.env.NEXT_PUBLIC_SOMI_VISTA === "1") {
      setSent(true);
      return;
    }
    const data = new FormData(e.currentTarget);
    if (action) {
      await fetch(action, { method: "POST", body: data, headers: { Accept: "application/json" } });
      setSent(true);
      return;
    }
    const body = [...data.entries()].filter(([k]) => k !== "privacidad").map(([k, v]) => `${k}: ${v}`).join("\n");
    window.location.href = `mailto:${site.contact.email}?subject=${encodeURIComponent(f.title)}&body=${encodeURIComponent(body)}`;
  };
  const field = "w-full border-b border-line bg-transparent py-[10px] text-[17px] outline-none transition-colors placeholder:text-muted focus:border-ink";
  if (sent) return <p className="t-h3">{f.sent}</p>;
  return (
    <form onSubmit={onSubmit} className="space-y-[6px]">
      <p className="t-h3 mb-6">{f.title}</p>
      <label className="block"><span className="sr-only">{f.name}</span><input required name="nombre" autoComplete="name" placeholder={f.name} className={field} /></label>
      <label className="block"><span className="sr-only">{f.email}</span><input required type="email" name="correo" autoComplete="email" placeholder={f.email} className={field} /></label>
      <label className="block"><span className="sr-only">{f.phone}</span><input type="tel" name="telefono" autoComplete="tel" placeholder={f.phone} className={field} /></label>
      <label className="block"><span className="sr-only">{f.topic}</span>
        <select name="area" defaultValue="" className={`${field} appearance-none`}>
          <option value="" disabled>{f.topic}</option>
          {site.areas.map((a) => <option key={a.slug} value={a.title}>{a.title}</option>)}
        </select>
      </label>
      <label className="block"><span className="sr-only">{f.message}</span><textarea required name="mensaje" rows={4} placeholder={f.message} className={`${field} resize-none`} /></label>
      <label className="flex items-center gap-3 pt-4 t-small"><input required type="checkbox" name="privacidad" className="size-4 accent-[var(--c-accent)]" /> {f.privacy}</label>
      <button type="submit" className="group mt-6 flex h-[50px] w-full items-end justify-between rounded-[6px] bg-pitch px-[10px] pb-[9px] t-small text-paper transition-colors hover:bg-accent [--arrow-ink:#000] hover:[--arrow-ink:var(--c-accent)]">
        {f.submit}<ArrowCircle className="size-[18px] transition-transform duration-500 group-hover:-rotate-45" />
      </button>
    </form>
  );
}
