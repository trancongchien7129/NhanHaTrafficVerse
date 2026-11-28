/** Leaflet + OpenStreetMap implementation of MapController. Import only in the browser. */
import L from "leaflet";

import { resolveColor } from "@/lib/css-var";
import type { CreateMap, LayerSpec, MapController } from "./provider";

export const createLeafletMap: CreateMap = async (el, opts) => {
  const map = L.map(el, { center: opts.center, zoom: opts.zoom, zoomControl: false, preferCanvas: true });
  L.control.zoom({ position: "bottomright" }).addTo(map);
  const street = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
  }).addTo(map);
  const satellite = L.layerGroup([
    L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", {
      maxZoom: 19,
      attribution: "Ảnh vệ tinh &copy; Esri, Maxar, Earthstar Geographics",
    }),
    L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}", { maxZoom: 19 }),
  ]);

  const layers = new Map<string, L.LayerGroup>();
  let clickHandler: ((pos: [number, number]) => void) | null = null;
  let userLayer: L.LayerGroup | null = null;
  map.on("click", (e) => clickHandler?.([e.latlng.lat, e.latlng.lng]));

  const controller: MapController = {
    setLayer(name, spec: LayerSpec, handlers) {
      layers.get(name)?.remove();
      const group = L.layerGroup();
      for (const p of spec.polygons ?? []) {
        L.polygon(p.path, { color: p.color, weight: 2, fillColor: p.color, fillOpacity: p.fillOpacity, interactive: false }).addTo(group);
      }
      for (const l of spec.polylines ?? []) {
        const line = L.polyline(l.path, { color: l.color, weight: l.weight, opacity: l.opacity ?? 1, dashArray: l.dash });
        if (handlers?.onClick) line.on("click", (e) => { L.DomEvent.stop(e); handlers.onClick?.(l.id); });
        line.addTo(group);
      }
      for (const m of spec.markers ?? []) {
        const icon = L.divIcon({
          className: "",
          html: `<div class="th-marker${m.active ? " is-active" : ""}" style="--marker-color:${m.color}" title="${m.title.replace(/"/g, "&quot;")}">${m.iconSvg}</div>`,
          iconSize: [28, 28],
          iconAnchor: [14, 14],
        });
        const marker = L.marker(m.position, { icon, title: m.title, keyboard: true, zIndexOffset: m.active ? 1000 : 0 });
        if (handlers?.onClick) marker.on("click", (e) => { L.DomEvent.stop(e); handlers.onClick?.(m.id); });
        if (m.label) marker.bindTooltip(m.label, { permanent: true, direction: "right", offset: [14, 0], className: "th-label" });
        marker.addTo(group);
      }
      group.addTo(map);
      layers.set(name, group);
    },
    clearLayer(name) {
      layers.get(name)?.remove();
      layers.delete(name);
    },
    flyTo(pos, zoom) {
      map.flyTo(pos, zoom ?? Math.max(map.getZoom(), 16), { duration: 0.8 });
    },
    fitBounds(path) {
      map.fitBounds(L.latLngBounds(path), { padding: [30, 30] });
    },
    setBaseStyle(style) {
      el.classList.toggle("map-light", style === "light");
      el.classList.toggle("map-satellite", style === "satellite");
      if (style === "satellite") {
        street.remove();
        satellite.addTo(map);
      } else {
        satellite.remove();
        street.addTo(map);
      }
    },
    onMapClick(handler) {
      clickHandler = handler;
      el.style.cursor = handler ? "crosshair" : "";
    },
    showUserLocation(pos, accuracy) {
      userLayer?.remove();
      userLayer = L.layerGroup([
        L.circle(pos, { radius: accuracy, color: resolveColor("--secondary"), weight: 1, fillOpacity: 0.12 }),
        L.circleMarker(pos, { radius: 7, color: resolveColor("--foreground"), weight: 2, fillColor: resolveColor("--secondary"), fillOpacity: 1 }),
      ]).addTo(map);
      map.flyTo(pos, 16);
    },
    invalidateSize() {
      map.invalidateSize();
    },
    destroy() {
      map.remove();
    },
  };
  return controller;
};
