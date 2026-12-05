import site from "@/content/site.config";

/** Enlace de WhatsApp con mensaje prellenado. */
export function waLink(message: string = site.whatsapp.defaultMessage) {
  const n = site.whatsapp.number.replace(/\D/g, "");
  const text = encodeURIComponent(message);
  return n ? `https://wa.me/${n}?text=${text}` : `https://wa.me/?text=${text}`;
}

export const isDato = (v?: string) => !v || v.includes("[DATO]");
