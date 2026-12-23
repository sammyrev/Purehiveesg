"use client";

import "leaflet/dist/leaflet.css";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Circle, LayerGroup, Map as LeafletMap, Marker, TileLayer } from "leaflet";
import styles from "./SiteLocationPicker.module.css";
import { run_in_background } from "@/lib/background";

export type MapView = "standard" | "satellite";
type Props = {
  latitude: number;
  longitude: number;
  /** Bump this number to centre the map on the pin (a picked address or "use my location"). Dragging and clicking never recentre. */
  jump: number;
  zoom: number;
  radius_m: number | null;
  onMove: (latitude: number, longitude: number) => void;
};

const osm_attribution =
  '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors';
const geoapify_attribution = `Powered by <a href="https://www.geoapify.com/" target="_blank" rel="noopener">Geoapify</a> | &copy; <a href="https://openmaptiles.org/" target="_blank" rel="noopener">OpenMapTiles</a> ${osm_attribution}`;
const esri_attribution = "Imagery &copy; Esri, Maxar, Earthstar Geographics, and the GIS User Community";
const esri = "https://server.arcgisonline.com/ArcGIS/rest/services";

/**
 * Labelled street map: Geoapify's OSM Bright through our own tile route (so the key stays on the server), switching to
 * OpenStreetMap's standard tiles if that route is not set up or fails.
 */
const standard_layer = (use_fallback: boolean) =>
  use_fallback
    ? { url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png", attribution: osm_attribution }
    : { url: "/api/map-tiles/{z}/{x}/{y}?r={r}", attribution: geoapify_attribution };

const pin_html = `<svg width="34" height="44" viewBox="0 0 34 44" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M17 43C17 43 31 27.5 31 16.5C31 8.5 24.7 2 17 2C9.3 2 3 8.5 3 16.5C3 27.5 17 43 17 43Z" fill="#407BFF" stroke="#fff" stroke-width="3"/><circle cx="17" cy="16.5" r="5.5" fill="#fff"/></svg>`;

/**
 * The map the admin uses to confirm the exact spot: a labelled street map or satellite view with a draggable pin, the GPS
 * verification radius, fullscreen, and resize handling for drawers and modals. Coordinates come from the user, never from a lookup.
 */
export function LocationMap({ latitude, longitude, jump, zoom, radius_m, onMove }: Props) {
  const frame = useRef<HTMLDivElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const map_ref = useRef<LeafletMap | null>(null);
  const marker_ref = useRef<Marker | null>(null);
  const circle_ref = useRef<Circle | null>(null);
  const layers_ref = useRef<LayerGroup | null>(null);
  const leaflet_ref = useRef<typeof import("leaflet") | null>(null);
  const latest = useRef({ latitude, longitude, zoom, radius_m, onMove });
  const [ready, set_ready] = useState(false);
  const [view, set_view] = useState<MapView>("standard");
  const [tiles, set_tiles] = useState<"loading" | "ready" | "error">("loading");
  const [fallback, set_fallback] = useState(false);
  const [fullscreen, set_fullscreen] = useState(false);

  useEffect(() => {
    latest.current = { latitude, longitude, zoom, radius_m, onMove };
  });

  /** Builds the map once. Leaflet touches `window`, so it is loaded in the browser only. */
  useEffect(() => {
    let cancelled = false;
    let created: LeafletMap | null = null;
    let observer: ResizeObserver | null = null;
    run_in_background(
      import("leaflet").then((L) => {
        if (cancelled || !host.current) return;
        leaflet_ref.current = L;
        const start = latest.current;
        created = L.map(host.current, { zoomControl: true, attributionControl: true }).setView(
          [start.latitude, start.longitude],
          start.zoom,
        );
        const icon = L.divIcon({ className: styles.pinWrap, html: pin_html, iconSize: [34, 44], iconAnchor: [17, 43] });
        const marker = L.marker([start.latitude, start.longitude], {
          draggable: true,
          icon,
          keyboard: true,
          title: "Drag to the exact spot",
          zIndexOffset: 1000,
        }).addTo(created);
        marker.on("dragend", () => {
          const at = marker.getLatLng();
          latest.current.onMove(at.lat, at.lng);
        });
        created.on("click", (event) => {
          marker.setLatLng(event.latlng);
          latest.current.onMove(event.latlng.lat, event.latlng.lng);
        });
        layers_ref.current = L.layerGroup().addTo(created);
        map_ref.current = created;
        marker_ref.current = marker;
        /* A drawer or modal gives the map its size late. Re-measure on every resize, and keep the pin centred until the user pans. */
        let centred = false;
        created.once("dragstart zoomstart", () => {
          centred = true;
        });
        observer = new ResizeObserver(() => {
          if (!created) return;
          created.invalidateSize({ animate: false });
          if (!centred) created.setView(marker.getLatLng(), created.getZoom(), { animate: false });
        });
        observer.observe(host.current);
        set_ready(true);
      }),
    );
    return () => {
      cancelled = true;
      observer?.disconnect();
      created?.remove();
      map_ref.current = null;
      marker_ref.current = null;
      circle_ref.current = null;
      layers_ref.current = null;
    };
  }, []);

  /** Swaps the base layer: labelled streets, or satellite imagery with a places-and-boundaries label overlay. */
  useEffect(() => {
    const L = leaflet_ref.current;
    const group = layers_ref.current;
    if (!ready || !L || !group) return;
    group.clearLayers();
    let loaded = 0;
    let failed = 0;
    set_tiles("loading");
    const watch = (layer: TileLayer) => {
      layer.on("tileload", () => {
        loaded += 1;
        set_tiles("ready");
      });
      layer.on("tileerror", () => {
        failed += 1;
        if (loaded > 0 || failed < 3) return;
        if (view === "standard" && !fallback) set_fallback(true);
        else set_tiles("error");
      });
      return layer;
    };
    if (view === "satellite") {
      watch(L.tileLayer(`${esri}/World_Imagery/MapServer/tile/{z}/{y}/{x}`, { maxZoom: 19, attribution: esri_attribution })).addTo(group);
      L.tileLayer(`${esri}/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}`, { maxZoom: 19 }).addTo(group);
      L.tileLayer(`${esri}/Reference/World_Transportation/MapServer/tile/{z}/{y}/{x}`, { maxZoom: 19 }).addTo(group);
    } else {
      const base = standard_layer(fallback);
      watch(L.tileLayer(base.url, { maxZoom: 19, attribution: base.attribution })).addTo(group);
    }
  }, [ready, view, fallback]);

  /** Centres on the pin when asked (a picked address or device location), then re-measures so it is fully visible. */
  useEffect(() => {
    const map = map_ref.current;
    if (!ready || !map) return;
    map.invalidateSize({ animate: false });
    map.setView([latest.current.latitude, latest.current.longitude], latest.current.zoom, { animate: false });
  }, [jump, ready]);

  /** Keeps the pin and radius circle on the chosen coordinates without moving the camera. */
  useEffect(() => {
    const L = leaflet_ref.current;
    const map = map_ref.current;
    const marker = marker_ref.current;
    if (!ready || !L || !map || !marker) return;
    const at = marker.getLatLng();
    if (Math.abs(at.lat - latitude) > 1e-9 || Math.abs(at.lng - longitude) > 1e-9) marker.setLatLng([latitude, longitude]);
    if (radius_m === null) {
      circle_ref.current?.remove();
      circle_ref.current = null;
      return;
    }
    if (!circle_ref.current) {
      circle_ref.current = L.circle([latitude, longitude], {
        radius: radius_m,
        color: "#407bff",
        weight: 2,
        fillColor: "#407bff",
        fillOpacity: 0.16,
        interactive: false,
      }).addTo(map);
    } else {
      circle_ref.current.setLatLng([latitude, longitude]).setRadius(radius_m);
    }
  }, [ready, latitude, longitude, radius_m]);

  /** Fullscreen uses the browser API on the map frame (it works inside a transformed drawer); Escape leaves it. */
  const toggle_fullscreen = useCallback(() => {
    const element = frame.current;
    if (!element) return;
    if (document.fullscreenElement) run_in_background(document.exitFullscreen());
    else if (element.requestFullscreen) run_in_background(element.requestFullscreen());
    else set_fullscreen((current) => !current);
  }, []);
  useEffect(() => {
    const on_change = () => {
      set_fullscreen(document.fullscreenElement === frame.current);
      setTimeout(() => map_ref.current?.invalidateSize({ animate: false }), 60);
    };
    document.addEventListener("fullscreenchange", on_change);
    return () => document.removeEventListener("fullscreenchange", on_change);
  }, []);
  useEffect(() => {
    if (!fullscreen) return;
    const on_key = (event: KeyboardEvent) => event.key === "Escape" && !document.fullscreenElement && set_fullscreen(false);
    document.addEventListener("keydown", on_key);
    return () => document.removeEventListener("keydown", on_key);
  }, [fullscreen]);

  return (
    <div className={`${styles.mapFrame} ${fullscreen ? styles.mapFrameFull : ""}`} ref={frame}>
      <div className={styles.map} ref={host} role="application" aria-label="Map: drag the pin or click to choose the exact site location" />
      <div className={styles.viewSwitch} role="group" aria-label="Map type">
        <button type="button" aria-pressed={view === "standard"} onClick={() => set_view("standard")}>
          Map
        </button>
        <button type="button" aria-pressed={view === "satellite"} onClick={() => set_view("satellite")}>
          Satellite
        </button>
      </div>
      <button
        className={styles.fullscreenButton}
        type="button"
        onClick={toggle_fullscreen}
        aria-label={fullscreen ? "Exit fullscreen map" : "Fullscreen map"}
        title={fullscreen ? "Exit fullscreen" : "Fullscreen"}
      >
        {fullscreen ? "Exit" : "⤢"}
      </button>
      {tiles === "loading" ? (
        <p className={styles.mapNotice} role="status">
          Loading map…
        </p>
      ) : null}
      {tiles === "error" ? (
        <p className={styles.mapNotice} role="alert">
          The map couldn&apos;t load. You can still search for the address and confirm the location.
        </p>
      ) : null}
    </div>
  );
}
