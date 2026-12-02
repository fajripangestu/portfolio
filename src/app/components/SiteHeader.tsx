"use client";

import { useState, useSyncExternalStore } from "react";

type Theme = "light" | "dark";

const themeChangeEvent = "portfolio-theme-change";

function getThemeSnapshot(): Theme {
  return window.localStorage.getItem("portfolio-theme") === "dark" ? "dark" : "light";
}

function getServerThemeSnapshot(): Theme {
  return "light";
}

function subscribeToTheme(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(themeChangeEvent, callback);

  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(themeChangeEvent, callback);
  };
}

export function usePortfolioTheme(): Theme {
  return useSyncExternalStore(subscribeToTheme, getThemeSnapshot, getServerThemeSnapshot);
}

const navigation = [
  { label: "Home", href: "#home" },
  { label: "About", href: "#about" },
  { label: "Education", href: "#education" },
  { label: "Experience", href: "#experience" },
  { label: "Skill", href: "#skill" },
  { label: "Projects", href: "#projects" },
  { label: "Certificate", href: "#certificate" },
  { label: "Contact", href: "#contact" },
];

function HeaderArrowIcon() {
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" className="arrow-diagonal">
      <path d="M5 12h14m-6-6 6 6-6 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function SiteHeader({ homePage = false }: { homePage?: boolean }) {
  const theme = usePortfolioTheme();
  const [menuOpen, setMenuOpen] = useState(false);

  function toggleTheme() {
    const nextTheme = theme === "light" ? "dark" : "light";
    window.localStorage.setItem("portfolio-theme", nextTheme);
    window.dispatchEvent(new Event(themeChangeEvent));
  }

  const getNavigationHref = (href: string) => homePage ? href : `/${href}`;

  return (
    <header className="site-header">
      <a
        className="brand"
        href={getNavigationHref("#home")}
        aria-label="Fajri Pangestu, kembali ke beranda"
        onClick={() => setMenuOpen(false)}
      >
        <span className="brand-mark">f</span>
        <span className="brand-name">fajri<span>p.</span></span>
      </a>

      <nav className={`main-nav${menuOpen ? " is-open" : ""}`} aria-label="Navigasi utama">
        {navigation.map((item) => (
          <a key={item.href} href={getNavigationHref(item.href)} onClick={() => setMenuOpen(false)}>
            {item.label}
          </a>
        ))}
      </nav>

      <div className="header-actions">
        <button
          className="theme-toggle"
          type="button"
          onClick={toggleTheme}
          aria-label={`Aktifkan mode ${theme === "light" ? "gelap" : "terang"}`}
          title={`Mode ${theme === "light" ? "gelap" : "terang"}`}
        >
          {theme === "light" ? (
            <svg aria-hidden="true" viewBox="0 0 24 24">
              <path d="M20.2 15.4A8.5 8.5 0 0 1 8.6 3.8 8.5 8.5 0 1 0 20.2 15.4Z" />
            </svg>
          ) : (
            <svg aria-hidden="true" viewBox="0 0 24 24">
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" />
            </svg>
          )}
        </button>
        <a className="header-cta" href={getNavigationHref("#contact")}>
          Let&apos;s talk <HeaderArrowIcon />
        </a>
        <button
          className="menu-toggle"
          type="button"
          aria-label={menuOpen ? "Tutup navigasi" : "Buka navigasi"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <span />
          <span />
        </button>
      </div>
    </header>
  );
}