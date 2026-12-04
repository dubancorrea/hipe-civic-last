"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { Menu, Volume2, X } from "lucide-react";

const NAV = [
  { href: "/volunteer", label: "VOLUNTEERISM" },
  { href: "/volunteer-opportunities", label: "OPPORTUNITIES" },
  { href: "/civic-engagement", label: "CIVIC ENGAGEMENT" },
  { href: "/campus-advocacy", label: "ADVOCACY" },
];

export default function Navbar() {
  const { status } = useSession();
  const loggedIn = status === "authenticated";
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  // Close the menu after any navigation (including the back button)
  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  // Close the menu with Escape
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  const menuLinks = [
    { href: "/", label: "HOME" },
    ...NAV,
    ...(loggedIn ? [{ href: "/dashboard", label: "DASHBOARD" }] : []),
  ];

  return (
    <header className="sticky top-0 z-50 w-full bg-white/70 backdrop-blur-md border-b-4 border-black">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-4 flex items-center gap-8">
        <Link href="/" className="shrink-0">
          <div className="text-[#0055FF] font-black italic leading-none text-2xl tracking-tight">
            HIPE<br />CIVIC
          </div>
        </Link>

        {/* Full nav only where it fits on one line; smaller screens use the menu button */}
        <nav className="hidden lg:flex items-center gap-8 text-sm font-bold tracking-wider text-neutral-500">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="whitespace-nowrap hover:text-[#0055FF] transition-colors">
              {n.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-3">
          {loggedIn ? (
            <>
              <Link
                href="/dashboard"
                className="hidden sm:inline-flex items-center gap-2 rounded-full bg-black text-white px-5 py-3 font-extrabold text-sm border-4 border-black hover:bg-[#0055FF] transition-colors"
              >
                DASHBOARD
              </Link>
              <button
                onClick={() => signOut({ callbackUrl: "/" })}
                className="whitespace-nowrap rounded-full bg-white text-black px-5 py-3 font-extrabold text-sm border-4 border-black hover:bg-black hover:text-white transition-colors"
              >
                LOG OUT
              </button>
            </>
          ) : (
            <Link
              href="/login-registration"
              className="whitespace-nowrap inline-flex items-center gap-2 rounded-full bg-[#0055FF] text-white px-4 sm:px-5 py-3 font-extrabold text-sm border-4 border-black shadow-[4px_4px_0px_0px_#000] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all"
            >
              <Volume2 className="h-4 w-4 max-[374px]:hidden" />
              GET INVOLVED
            </Link>
          )}

          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            className="lg:hidden inline-flex items-center justify-center h-12 w-12 shrink-0 rounded-full bg-white text-black border-4 border-black hover:bg-black hover:text-white transition-colors"
          >
            {menuOpen ? <X className="h-5 w-5" strokeWidth={3} /> : <Menu className="h-5 w-5" strokeWidth={3} />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav id="mobile-menu" aria-label="Main menu" className="lg:hidden border-t-4 border-black bg-white">
          <ul className="mx-auto max-w-7xl px-4 sm:px-6 py-2">
            {menuLinks.map((n) => {
              const active = pathname === n.href;
              return (
                <li key={n.href} className="border-b-2 border-black/10 last:border-b-0">
                  <Link
                    href={n.href}
                    onClick={() => setMenuOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className={`block py-3 font-black italic text-2xl tracking-tight transition-colors ${
                      active ? "text-[#0055FF]" : "text-black hover:text-[#0055FF]"
                    }`}
                  >
                    {n.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </header>
  );
}
