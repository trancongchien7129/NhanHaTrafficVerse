import type { CategoryId } from "@/data/nhanha";

const svg = (d: string) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;

export const CATEGORY_SVG: Record<CategoryId | "hazard", string> = {
  school: svg('<path d="M22 10 12 5 2 10l10 5 10-5z"/><path d="M6 12v5c3 2 9 2 12 0v-5"/>'),
  market: svg('<path d="M3 9h18l-2-5H5z"/><path d="M5 9v11h14V9"/><path d="M9 20v-6h6v6"/>'),
  admin: svg('<path d="M3 21h18"/><path d="M5 21V10l7-5 7 5v11"/><path d="M9 21v-6h6v6"/>'),
  road: svg('<path d="M8 3 4 21"/><path d="m16 3 4 18"/><path d="M12 5v2M12 11v2M12 17v2"/>'),
  junction: svg('<path d="M12 2v20M2 12h20"/><circle cx="12" cy="12" r="3"/>'),
  residential: svg('<path d="m3 11 9-7 9 7"/><path d="M5 10v10h14V10"/>'),
  public: svg('<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>'),
  hazard: svg('<path d="M12 3 2 20h20L12 3z"/><path d="M12 10v4M12 17h.01"/>'),
};
