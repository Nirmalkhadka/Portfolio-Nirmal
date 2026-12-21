"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";

type MenuLink = { href: string; label: string };

/**
 * Section menu for small screens (hidden from md up, where the links sit in
 * the header). Disclosure pattern: the button toggles a sheet that drops from
 * the sticky header, so opening it never shifts the page.
 */
export function MobileMenu({ links, email }: { links: MenuLink[]; email: string }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const button = useRef<HTMLButtonElement>(null);
  const sheet = useRef<HTMLDivElement>(null);

  const close = useCallback((returnFocus: boolean) => {
    setOpen(false);
    if (returnFocus) button.current?.focus();
  }, []);

  useEffect(() => {
    if (!open) return;
    sheet.current?.querySelector<HTMLElement>("a")?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close(true);
    };
    const onPointer = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!sheet.current?.contains(t) && !button.current?.contains(t)) close(false);
    };
    const wide = matchMedia("(min-width: 768px)");
    const onWide = () => wide.matches && close(false);

    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    wide.addEventListener("change", onWide);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
      wide.removeEventListener("change", onWide);
    };
  }, [open, close]);

  return (
    <>
      <button
        ref={button}
        type="button"
        className="btn !min-h-10 !gap-2.5 !px-3 text-sm transition-colors hover:text-gham md:hidden"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
      >
        <span className="relative block h-2.5 w-4" aria-hidden>
          <span
            className={`absolute left-0 h-px w-full bg-current transition-transform duration-200 motion-reduce:transition-none ${
              open ? "top-1/2 rotate-45" : "top-0"
            }`}
          />
          <span
            className={`absolute left-0 h-px w-full bg-current transition-transform duration-200 motion-reduce:transition-none ${
              open ? "top-1/2 -rotate-45" : "bottom-0"
            }`}
          />
        </span>
        {open ? "Close" : "Menu"}
      </button>

      <div
        ref={sheet}
        id={id}
        className="menu-sheet md:hidden"
        hidden={!open}
        onBlur={(e) => {
          // Tabbing out past the last link closes the sheet.
          const next = e.relatedTarget as Node | null;
          if (next && !sheet.current?.contains(next) && !button.current?.contains(next)) close(false);
        }}
      >
        <div className="shell pb-8 pt-4">
          <ul>
            {links.map((l) => (
              <li key={l.href} className="border-b border-line/70">
                <a
                  href={l.href}
                  onClick={() => close(false)}
                  className="block py-3 text-[2rem] font-bold leading-tight tracking-[-0.01em] [font-variation-settings:'wdth'_82,'opsz'_96] transition-colors hover:text-gham"
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-silt">
            Or email{" "}
            <a href={`mailto:${email}`} onClick={() => close(false)} className="link break-words text-gham">
              {email}
            </a>
          </p>
        </div>
      </div>
    </>
  );
}
