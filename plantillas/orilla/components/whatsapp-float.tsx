"use client";
import { useEffect, useState } from "react";
import site from "@/content/site.config";
import { waLink } from "@/lib/whatsapp";
import WaIcon from "./wa-icon";

/** Botón fijo de WhatsApp. Aparece al salir de la portada y se esconde sobre el pie de página. */
export default function WhatsappFloat() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    let raf = 0;
    const check = () => {
      raf = 0;
      const footer = document.getElementById("pie");
      const nearFooter = footer ? footer.getBoundingClientRect().top < window.innerHeight * 0.6 : false;
      setShow(window.scrollY > window.innerHeight * 1.6 && !nearFooter);
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(check); };
    check();
    window.addEventListener("scroll", on, { passive: true });
    return () => { window.removeEventListener("scroll", on); cancelAnimationFrame(raf); };
  }, []);
  return (
    <a
      href={waLink()}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${site.floatingWhatsapp}: escríbenos`}
      tabIndex={show ? 0 : -1}
      className={`label fixed bottom-4 right-4 z-40 flex h-12 items-center gap-2.5 rounded-[2px] bg-sea px-4 text-foam shadow-[0_10px_30px_-12px_rgba(10,30,32,0.6)] transition-[transform,opacity,background-color] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] hover:bg-accent md:bottom-6 md:right-6 ${show ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-6 opacity-0"}`}
    >
      <WaIcon className="h-[18px] w-[18px]" />
      <span>{site.floatingWhatsapp}</span>
    </a>
  );
}
