import { useLayoutEffect, useState, useSyncExternalStore } from "react";
import { matchPath, useLocation } from "react-router-dom";
import { currentDay, resolveSeason, settings } from "./config";
import "./season.css";

function sectionFor(path) {
  if (matchPath("/", path)) return "home";
  if (matchPath("/catalogo/:slug", path)) return "catalog";
  if (matchPath("/catalogo/:slug/:productId", path)) return "product";
  if (matchPath("/login", path) || matchPath("/registro", path)) return "auth";
  return null;
}

// Si el navegador bloquea el almacenamiento, conserva la elección en esta pestaña.
const memory = new Map();

function usePreference(key) {
  const [enabled, setEnabled] = useState(() => {
    if (memory.has(key)) return memory.get(key);
    try {
      return localStorage.getItem(key) !== "off";
    } catch {
      return true;
    }
  });

  function change(event) {
    const value = event.target.checked;
    setEnabled(value);
    memory.set(key, value);
    try {
      localStorage.setItem(key, value ? "on" : "off");
    } catch {
      // La preferencia ya está en memoria.
    }
  }

  return [enabled, change];
}

function SeasonBar({ season, section, preferenceKey }) {
  const [enabled, toggleTheme] = usePreference(preferenceKey);
  const [motion, toggleMotion] = usePreference("precioinbox:season:motion");
  const palette = enabled && season.palette ? season.id : null;
  const Icon = enabled && section !== "auth" ? season.decoration : null;
  const animated = Boolean(Icon && season.motion);

  useLayoutEffect(() => {
    const root = document.documentElement;
    const meta = document.querySelector('meta[name="theme-color"]');
    const previous = meta?.content;
    if (palette) root.dataset.season = palette;
    if (meta) meta.content = getComputedStyle(document.body).backgroundColor;
    return () => {
      delete root.dataset.season;
      if (meta) meta.content = previous;
    };
  }, [palette]);

  return (
    <aside
      aria-label="Preferencias de temporada"
      className="relative flex flex-wrap items-center justify-center gap-x-5 border-b border-border-subtle bg-surface px-10 text-sm text-text"
    >
      {Icon && (
        <div
          aria-hidden="true"
          className="season-edges"
          data-motion={animated && motion}
        >
          <Icon size={16} />
          <Icon size={16} />
        </div>
      )}
      <label className="flex min-h-11 cursor-pointer items-center gap-2">
        <input
          type="checkbox"
          className="accent-primary"
          checked={enabled}
          onChange={toggleTheme}
        />
        {season.label}
      </label>
      {animated && (
        <label className="flex min-h-11 cursor-pointer items-center gap-2 motion-reduce:hidden">
          <input
            type="checkbox"
            className="accent-primary"
            checked={motion}
            onChange={toggleMotion}
          />
          Animaciones
        </label>
      )}
    </aside>
  );
}

// Al cambiar el minuto y al volver a la pestaña, React compara la fecha.
function watchDay(refresh) {
  let timer;
  function schedule() {
    timer = window.setTimeout(() => {
      refresh();
      schedule();
    }, 60000 - (Date.now() % 60000));
  }
  schedule();
  document.addEventListener("visibilitychange", refresh);
  window.addEventListener("pageshow", refresh);
  return () => {
    window.clearTimeout(timer);
    document.removeEventListener("visibilitychange", refresh);
    window.removeEventListener("pageshow", refresh);
  };
}

function Calendar() {
  const { pathname } = useLocation();
  const section = sectionFor(pathname);
  const day = useSyncExternalStore(watchDay, currentDay);
  const season = resolveSeason(day, section);
  if (!season) return null;
  const key = `precioinbox:season:${season.id}:${season.start}`;
  return (
    <SeasonBar
      key={key}
      preferenceKey={key}
      season={season}
      section={section}
    />
  );
}

export default function Season() {
  return settings.mode === "default" ? null : <Calendar />;
}
