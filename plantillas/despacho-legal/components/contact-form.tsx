"use client";
import { useState } from "react";
import Link from "next/link";
import site from "@/content/site.config";
import { ArrowCircle } from "./ui/arrow";

// the email draft names each field in words, not by its input name
const CAMPOS: Record<string, string> = { nombre: "Nombre", correo: "Correo", telefono: "Teléfono", area: "Área", mensaje: "Mensaje" };

export default function ContactForm() {
  const f = site.contactPage.form;
  const [sent, setSent] = useState(false);
  const [failed, setFailed] = useState(false);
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
      // only say it arrived when it did; otherwise point to the email
      const res = await fetch(action, { method: "POST", body: data, headers: { Accept: "application/json" } }).catch(() => null);
      if (res?.ok) setSent(true);
      else setFailed(true);
      return;
    }
    const body = [...data.entries()].filter(([k]) => k !== "privacidad").map(([k, v]) => `${CAMPOS[k] ?? k}: ${v}`).join("\n");
    window.location.href = `mailto:${site.contact.email}?subject=${encodeURIComponent("Consulta desde el sitio web")}&body=${encodeURIComponent(body)}`;
  };
  // the words "aviso de privacidad" open the notice the visitor is accepting
  const [antes, despues] = f.privacy.split("aviso de privacidad");
  const privacidad = despues === undefined ? f.privacy
    : <>{antes}<Link href="/aviso-de-privacidad" className="u-link" target="_blank">aviso de privacidad</Link>{despues}</>;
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
      <label className="flex items-center gap-3 pt-4 t-small"><input required type="checkbox" name="privacidad" className="size-4 accent-[var(--c-accent)]" /> <span>{privacidad}</span></label>
      {failed && <p role="alert" className="pt-4 t-small">No pudimos enviar tu mensaje. Escríbenos a <a href={`mailto:${site.contact.email}`} className="u-link">{site.contact.email}</a>.</p>}
      <button type="submit" className="group mt-6 flex h-[50px] w-full items-end justify-between rounded-[6px] bg-pitch px-[10px] pb-[9px] t-small text-paper transition-colors hover:bg-accent [--arrow-ink:#000] hover:[--arrow-ink:var(--c-accent)]">
        {f.submit}<ArrowCircle className="size-[18px] transition-transform duration-500 group-hover:-rotate-45" />
      </button>
    </form>
  );
}
