import { Heart, Star } from "lucide-react";

// "default" desactiva todo. "manual" también exige fechas válidas.
export const settings = {
  mode: "manual",
  selected: "ano-nuevo",
};

// En modo automático gana la primera edición vigente para la sección.
const editions = [
  {
    id: "ano-nuevo",
    label: "Año Nuevo",
    start: "2026-12-31",
    end: "2027-01-02",
    enabled: true,
    sections: ["home", "catalog", "product"],
    palette: false,
    decoration: Star,
    motion: true,
  },
  {
    id: "san-valentin",
    label: "San Valentín",
    start: "2027-02-01",
    end: "2027-02-14",
    enabled: true,
    sections: ["home", "catalog", "product", "auth"],
    palette: true,
    decoration: Heart,
    motion: true,
  },
];

const mexico = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/Mexico_City",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export function currentDay() {
  if (import.meta.env.DEV && import.meta.env.VITE_SEASON_DATE) {
    return import.meta.env.VITE_SEASON_DATE;
  }
  const parts = mexico.formatToParts(new Date());
  const get = (type) => parts.find((part) => part.type === type).value;
  return `${get("year")}-${get("month")}-${get("day")}`;
}

function validDay(day) {
  if (typeof day !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(day)) return false;
  const date = new Date(day);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(day);
}

export function resolveSeason(day, section) {
  const { mode, selected } = settings;
  if (!section || !validDay(day) || !["manual", "auto"].includes(mode)) {
    return null;
  }

  return editions.find(
    (item) =>
      item?.enabled === true &&
      item.id &&
      item.label &&
      (mode === "auto" || item.id === selected) &&
      Array.isArray(item.sections) &&
      item.sections.includes(section) &&
      (item.palette || (section !== "auth" && item.decoration)) &&
      validDay(item.start) &&
      validDay(item.end) &&
      item.start <= day &&
      day <= item.end,
  );
}
