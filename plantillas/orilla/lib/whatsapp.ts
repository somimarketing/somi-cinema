import site from "@/content/site.config";

/** Enlace de WhatsApp con mensaje listo. Si el número aún es [DATO], abre WhatsApp para elegir contacto. */
export function waLink(message: string = site.contact.whatsappGreeting) {
  const digits = site.contact.whatsapp.replace(/\D/g, "");
  const text = encodeURIComponent(message);
  return digits.length >= 10 ? `https://wa.me/${digits}?text=${text}` : `https://wa.me/?text=${text}`;
}
