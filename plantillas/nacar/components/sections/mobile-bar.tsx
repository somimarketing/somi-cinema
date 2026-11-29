"use client";
import { useEffect, useState } from "react";
import site from "@/content/site.config";
import { waLink } from "@/lib/wa";
import { Arrow, WhatsAppGlyph } from "@/components/ui";

/** Barra fija en móvil para agendar; se esconde arriba del todo y al final. */
export default function MobileBar() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const on = () => {
      const y = window.scrollY;
      const end = document.documentElement.scrollHeight - window.innerHeight * 1.9;
      setShow(y > window.innerHeight * 0.9 && y < end);
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-40 p-3 pb-[max(12px,env(safe-area-inset-bottom))] transition-transform duration-700 ease-[var(--ease-out-expo)] md:hidden ${show ? "translate-y-0" : "translate-y-[120%]"}`}
      aria-hidden={!show}
    >
      <a href={waLink()} target="_blank" rel="noopener" tabIndex={show ? 0 : -1} className="btn btn-ink w-full justify-between shadow-[0_10px_30px_-10px_rgba(28,30,26,0.5)]">
        <span className="flex items-center gap-3"><WhatsAppGlyph />{site.mobileBar.label}</span>
        <Arrow />
      </a>
    </div>
  );
}
