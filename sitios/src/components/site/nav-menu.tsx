"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

type Link = { texto: string; destino: string };

/**
 * Phone menu for Navegación: a hamburger that opens a side sheet with the
 * same links and the main button. Shown below the md breakpoint only.
 *
 * The sheet portals into the template's themed root (.xl-site), not
 * document.body, so it keeps the palette, fonts and radius, and so it stays
 * inside Puck's preview iframe (Puck renders the page into the iframe through
 * a React portal, so document.body would be the editor's own page).
 */
export function NavMenu({ marca, enlaces, boton }: { marca: string; enlaces: Link[]; boton: Link }) {
  const [open, setOpen] = useState(false);
  const [container, setContainer] = useState<HTMLElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const pendingHash = useRef<string | null>(null);

  useEffect(() => {
    const node = triggerRef.current;
    if (!node) return;
    setContainer(node.closest<HTMLElement>(".xl-site") ?? node.ownerDocument.body);
  }, []);

  // In-page links (#menu): close first, then scroll once the sheet and its
  // scroll lock are gone. Other links navigate normally.
  const onLinkClick = (event: MouseEvent<HTMLAnchorElement>, destino: string) => {
    if (destino.startsWith("#") && destino.length > 1) {
      event.preventDefault();
      pendingHash.current = destino;
    }
    setOpen(false);
  };

  const onCloseAutoFocus = (event: Event) => {
    const hash = pendingHash.current;
    pendingHash.current = null;
    if (!hash) return; // Escape, close button, overlay: Radix returns focus to the trigger
    event.preventDefault();
    const doc = triggerRef.current?.ownerDocument ?? document;
    const win = doc.defaultView ?? window;
    win.requestAnimationFrame(() => {
      const target = doc.getElementById(decodeURIComponent(hash.slice(1)));
      if (!target) return;
      const smooth = !win.matchMedia("(prefers-reduced-motion: reduce)").matches;
      target.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "start" });
      if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
      target.focus({ preventScroll: true });
      if (win.location.hash !== hash) win.history.pushState(null, "", hash);
    });
  };

  const links = enlaces?.filter((link) => link.texto) ?? [];

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <button
          ref={triggerRef}
          type="button"
          aria-label="Abrir menú"
          className="-mr-2 inline-flex size-10 shrink-0 items-center justify-center rounded-md text-foreground transition-colors hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none md:hidden"
        >
          <Menu className="size-5" aria-hidden="true" />
        </button>
      </SheetTrigger>
      <SheetContent
        side="right"
        container={container}
        closeLabel="Cerrar menú"
        onCloseAutoFocus={onCloseAutoFocus}
        aria-describedby={undefined}
        className="gap-0 font-body"
      >
        <SheetHeader className="h-16 justify-center border-b border-border/70 px-5 py-0 pr-16">
          <SheetTitle className="sr-only">Menú</SheetTitle>
          {marca && (
            <p className="truncate font-display text-xl tracking-tight">
              {marca}
            </p>
          )}
        </SheetHeader>
        <nav className="flex-1 overflow-y-auto px-3 py-4">
          <ul className="flex flex-col">
            {links.map((link, i) => (
              <li key={i}>
                <a
                  href={link.destino || "#"}
                  onClick={(event) => onLinkClick(event, link.destino || "#")}
                  className="flex min-h-12 items-center rounded-md px-2 font-display text-2xl tracking-tight text-foreground transition-colors hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
                >
                  {link.texto}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        {boton?.texto && (
          <SheetFooter className="border-t border-border/70 px-5 pt-4 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
            <Button asChild size="lg" className="h-12 w-full text-base">
              <a href={boton.destino || "#"} onClick={(event) => onLinkClick(event, boton.destino || "#")}>
                {boton.texto}
              </a>
            </Button>
          </SheetFooter>
        )}
      </SheetContent>
    </Sheet>
  );
}
