"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogoutButton } from "@/components/logoutButton";

// Seiten ohne Navigation (Login usw.)
const OHNE_NAVIGATION = ["/login", "/registrieren", "/einrichtung", "/passwort-vergessen", "/passwort-neu"];

const LINKS = [
  { href: "/", text: "Berichte", icon: "M6 4h9l3 3v13H6z M9 10h6 M9 14h6" },
  { href: "/noten", text: "Noten", icon: "M5 19V9 M12 19V5 M19 19v-7" },
  { href: "/profil", text: "Profil", icon: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M4 20c1.5-4 4.5-5.5 8-5.5s6.5 1.5 8 5.5" },
  { href: "/einstellungen", text: "Einstellungen", icon: "M4 7h10 M18 7h2 M4 17h4 M12 17h8 M16 5v4 M10 15v4" },
];

function istAktiv(pfad: string | null, href: string) {
  if (pfad === null) return false;
  if (href === "/") return pfad === "/" || pfad.startsWith("/bericht");
  return pfad.startsWith(href);
}

// Bei dynamischen Seiten (z. B. /bericht/[id]) steht der Pfad erst zur Laufzeit fest,
// bis dahin wird die Navigation ohne markierten Link angezeigt.
export function Navigation() {
  return (
    <Suspense fallback={<Leiste pfad={null} />}>
      <MitPfad />
    </Suspense>
  );
}

function MitPfad() {
  const pfad = usePathname();
  if (OHNE_NAVIGATION.some((seite) => pfad.startsWith(seite))) return null;
  return <Leiste pfad={pfad} />;
}

function Leiste({ pfad }: { pfad: string | null }) {
  return (
    <>
      <header className="sticky top-0 z-20 border-b border-secondary/40 bg-background/90 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-4 py-3">
          <Link href="/" className="font-secondary text-2xl text-primary">
            Heftling
          </Link>

          <nav className="hidden gap-1 md:flex">
            {LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-full px-3 py-1.5 text-sm font-medium transition-colors ${
                  istAktiv(pfad, link.href) ? "bg-primary text-white" : "text-muted hover:bg-secondary/30"
                }`}
              >
                {link.text}
              </Link>
            ))}
          </nav>

          <div className="text-sm text-muted [&>button]:rounded-full [&>button]:px-3 [&>button]:py-1.5 [&>button:hover]:bg-secondary/30">
            <LogoutButton />
          </div>
        </div>
      </header>

      {/* Tab-Leiste unten fürs Handy */}
      <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-secondary/40 bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden">
        <ul className="mx-auto grid max-w-md grid-cols-4">
          {LINKS.map((link) => {
            const aktiv = istAktiv(pfad, link.href);
            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className={`flex flex-col items-center gap-0.5 py-2 text-xs ${aktiv ? "text-primary" : "text-muted"}`}
                >
                  <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={aktiv ? 2.2 : 1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d={link.icon} />
                  </svg>
                  {link.text}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
