/**
 * Map provider abstraction. Pages talk to this interface; Leaflet + OpenStreetMap is the
 * current implementation (leaflet-provider.ts). A Google Maps implementation can be added
 * later behind the same interface without touching the map page.
 */
import type { LatLng } from "@/data/nhanha";

export type MarkerSpec = {
  id: string;
  position: LatLng;
  color: string;
  iconSvg: string;
  title: string;
  active?: boolean;
  /** Name shown permanently next to the marker. */
  label?: string;
};

export type PolylineSpec = { id: string; path: LatLng[]; color: string; weight: number; opacity?: number; dash?: string };
export type PolygonSpec = { id: string; path: LatLng[]; color: string; fillOpacity: number };

export type LayerSpec = {
  markers?: MarkerSpec[];
  polylines?: PolylineSpec[];
  polygons?: PolygonSpec[];
};

export interface MapController {
  setLayer(name: string, spec: LayerSpec, handlers?: { onClick?: (id: string) => void }): void;
  clearLayer(name: string): void;
  flyTo(pos: LatLng, zoom?: number): void;
  fitBounds(path: LatLng[]): void;
  setBaseStyle(style: "dark" | "light" | "satellite"): void;
  onMapClick(handler: ((pos: LatLng) => void) | null): void;
  showUserLocation(pos: LatLng, accuracyM: number): void;
  invalidateSize(): void;
  destroy(): void;
}

export type CreateMapOptions = { center: LatLng; zoom: number };
export type CreateMap = (el: HTMLElement, opts: CreateMapOptions) => Promise<MapController>;
