/* eslint-disable @next/next/no-img-element */
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { ApiError, api_request } from "@/lib/api";
import { useAppSelector } from "@/store/hooks";
import { query_string, useResource } from "@/store/useResource";
import styles from "./SiteLocationPicker.module.css";

const LocationMap = dynamic(() => import("./LocationMap").then((module) => module.LocationMap), {
  ssr: false,
  loading: () => <div className={styles.mapFrame}><div className={styles.map} aria-busy="true" /></div>,
});

export type Place = {
  id: string; label: string; address_line1: string | null; address_line2: string | null; street: string | null; house_number: string | null;
  neighbourhood: string | null; city: string | null; postcode: string | null; country: string | null;
  latitude: number; longitude: number; quality: "exact" | "approximate"; distance_m: number | null;
};
export type PickedLocation = { address: string; latitude: number | null; longitude: number | null; confirmed: boolean };
export const empty_location: PickedLocation = { address: "", latitude: null, longitude: null, confirmed: false };

type Check = { state: "idle" | "checking" | "valid" | "invalid" | "unavailable"; message: string | null; radius_m: number | null };
type Props = { value: PickedLocation; onChange: (next: PickedLocation) => void; onError: (message: string | null) => void };

const idle_check: Check = { state: "idle", message: null, radius_m: null };
const coordinate = (value: number | null): string => (value === null ? "" : value.toFixed(6));

/**
 * Add-site location: autocomplete an address, centre the map on it, fine-tune the pin by dragging or clicking, see what is at the pin
 * (reverse geocoding), and confirm only once the server has validated the coordinates. Coordinates always come from the user's
 * pin or a picked address; a reverse lookup only describes the pin and never moves it.
 */
export function SiteLocationPicker({ value, onChange, onError }: Props) {
  const token = useAppSelector((state) => state.auth.token);
  const [term, setTerm] = useState("");
  const [open, setOpen] = useState(false);
  const [place, setPlace] = useState<Place | null>(null);
  const [lookup, setLookup] = useState<"idle" | "loading" | "error">("idle");
  const [check, setCheck] = useState<Check>(idle_check);
  const [jump, setJump] = useState(0);
  const [zoom, setZoom] = useState(16);
  const [retry, setRetry] = useState(0);
  const reverse_id = useRef(0);
  const check_id = useRef(0);
  const reverse_timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const has_pin = value.latitude !== null && value.longitude !== null;

  useEffect(() => {
    const timer = setTimeout(() => setTerm(value.address.trim()), 350);
    return () => clearTimeout(timer);
  }, [value.address]);

  const searching = open && term.length >= 3;
  const results = useResource<{ suggestions: Place[]; ambiguous: boolean }>(`geocode:${term}`, searching ? `/api/sites/geocode${query_string({ q: term })}` : null);
  const suggestions = results.data?.suggestions ?? [];

  /** Describes the pin. The address text follows the pin, but the coordinates are never replaced by the lookup. */
  const describe_pin = useCallback((latitude: number, longitude: number, current: PickedLocation) => {
    const id = ++reverse_id.current;
    setLookup("loading"); setPlace(null);
    api_request<{ place: Place | null }>(`/api/sites/reverse-geocode${query_string({ lat: latitude, lon: longitude })}`, { token })
      .then((data) => {
        if (id !== reverse_id.current) return;
        setPlace(data.place); setLookup("idle");
        if (data.place) onChange({ ...current, address: data.place.label, latitude, longitude, confirmed: false });
      })
      .catch(() => { if (id === reverse_id.current) setLookup("error"); });
  }, [onChange, token]);

  /** The user placed the pin (drag, click or device location): keep their exact point, then look up what is there. */
  const place_pin = useCallback((latitude: number, longitude: number) => {
    const next = { ...value, latitude, longitude, confirmed: false };
    onChange(next);
    setOpen(false); setCheck(idle_check);
    if (reverse_timer.current) clearTimeout(reverse_timer.current);
    reverse_timer.current = setTimeout(() => describe_pin(latitude, longitude, next), 250);
  }, [describe_pin, onChange, value]);

  const pick = (item: Place) => {
    reverse_id.current += 1;
    setOpen(false); setLookup("idle"); onError(null);
    setPlace(item); setZoom(item.quality === "exact" ? 16 : 15); setJump((current) => current + 1);
    onChange({ address: item.label, latitude: item.latitude, longitude: item.longitude, confirmed: false });
  };

  const use_my_location = () => {
    if (!navigator.geolocation) return onError("This browser can't share its location. Search for the address instead.");
    navigator.geolocation.getCurrentPosition(
      (position) => { onError(null); setZoom(16); setJump((current) => current + 1); place_pin(position.coords.latitude, position.coords.longitude); },
      () => onError("We couldn't read your location. Check the browser's location permission, or search for the address instead."),
      { enableHighAccuracy: true, timeout: 10000 },
    );
  };

  /** Server-side validation (the same check Save runs). Confirm stays disabled until this says the location is acceptable. */
  useEffect(() => {
    if (value.latitude === null || value.longitude === null || value.address.trim().length < 5 || lookup === "loading") return;
    const { latitude, longitude, address } = value;
    const id = ++check_id.current;
    const timer = setTimeout(() => {
      setCheck({ state: "checking", message: null, radius_m: null });
      api_request<{ location: { radius_m: number } }>("/api/sites/validate-location", { method: "POST", token, body: { address, latitude, longitude } })
        .then((data) => { if (id === check_id.current) setCheck({ state: "valid", message: null, radius_m: data.location.radius_m }); })
        .catch((error: unknown) => {
          if (id !== check_id.current) return;
          const unavailable = error instanceof ApiError && (error.status === 503 || error.status === 0);
          const message = error instanceof ApiError ? (error.field_errors[0]?.message ?? error.message) : "We couldn't check this location.";
          setCheck({ state: unavailable ? "unavailable" : "invalid", message, radius_m: null });
        });
    }, 600);
    return () => { clearTimeout(timer); };
  }, [value, lookup, token, retry]);

  const approximate = has_pin && lookup !== "loading" && (place === null || place.quality === "approximate");
  const confirm_ready = check.state === "valid" && !value.confirmed;
  const shown_radius = check.radius_m;

  return <div className={styles.picker}>
    <div className={styles.formGroup}>
      <label className={styles.label} htmlFor="site-address">Address</label>
      <div className={styles.searchWrap}>
        <input
          id="site-address" className={styles.field} value={value.address} autoComplete="off" placeholder="Start typing the site address"
          role="combobox" aria-expanded={searching} aria-controls="site-address-results" aria-autocomplete="list"
          onChange={(event) => { setOpen(true); onChange({ ...value, address: event.target.value, confirmed: false }); }}
          onFocus={() => value.address.length >= 3 && !has_pin && setOpen(true)} onKeyDown={(event) => event.key === "Escape" && setOpen(false)}
        />
        {searching ? <div className={styles.results} id="site-address-results" role="listbox">
          {results.loading ? <p className={styles.note}>Searching addresses…</p> : null}
          {results.error ? <p className={styles.note} role="alert">{results.error}</p> : null}
          {!results.loading && !results.error && suggestions.length === 0 ? <p className={styles.note}>No matching address. Check the spelling, or add the town or postcode.</p> : null}
          {!results.loading && results.data?.ambiguous ? <p className={styles.ambiguous} role="status">Several places match. Pick the right town or postcode.</p> : null}
          {suggestions.map((item) => <button className={styles.result} key={item.id} type="button" role="option" aria-selected={false} onClick={() => pick(item)}>
            <img src="/assets/site-detail/pin.svg" alt="" width={16} height={16} />
            <span><strong>{item.address_line1 ?? item.label}</strong><small>{item.address_line2 ?? ""}</small></span>
            {item.quality === "approximate" ? <em>Approximate</em> : null}
          </button>)}
          <p className={styles.attribution}>Address search by <a href="https://www.geoapify.com/" target="_blank" rel="noopener noreferrer">Geoapify</a></p>
        </div> : null}
      </div>
    </div>

    {has_pin ? <div className={styles.confirm}>
      <LocationMap latitude={value.latitude as number} longitude={value.longitude as number} jump={jump} zoom={zoom} radius_m={shown_radius} onMove={place_pin} />
      <p className={styles.hint}>Drag the pin, or click the map, to the exact spot (for example the main entrance).{shown_radius ? ` The shaded circle is the ${shown_radius} m GPS check area.` : ""}</p>

      <dl className={styles.details} aria-busy={lookup === "loading"}>
        <div className={styles.wide}><dt>Address</dt><dd>{lookup === "loading" ? "Looking up this spot…" : place?.label ?? value.address}</dd></div>
        <div><dt>Neighbourhood</dt><dd>{place?.neighbourhood ?? "—"}</dd></div>
        <div><dt>City</dt><dd>{place?.city ?? "—"}</dd></div>
        <div><dt>Postcode</dt><dd>{place?.postcode ?? "—"}</dd></div>
        <div><dt>Country</dt><dd>{place?.country ?? "—"}</dd></div>
        <div><dt>Latitude</dt><dd>{coordinate(value.latitude)}</dd></div>
        <div><dt>Longitude</dt><dd>{coordinate(value.longitude)}</dd></div>
      </dl>
      {lookup === "error" ? <p className={styles.warning} role="alert">We couldn&apos;t look up the address at this spot. Your pin is kept exactly where you put it.</p> : null}
      {approximate ? <p className={styles.warning} role="status"><strong>Approximate address.</strong> We couldn&apos;t match an exact building here. Drag the pin closer to the building to refine it, or edit the address above.</p> : null}

      {check.state === "checking" ? <p className={styles.checking} role="status">Checking this location…</p> : null}
      {check.state === "invalid" ? <p className={styles.problem} role="alert">{check.message}</p> : null}
      {check.state === "unavailable" ? <p className={styles.problem} role="alert">{check.message} <button type="button" className={styles.retry} onClick={() => setRetry((current) => current + 1)}>Try again</button></p> : null}
      {value.confirmed
        ? <div className={styles.confirmed} role="status"><strong>Location confirmed</strong><button type="button" onClick={() => onChange({ ...value, confirmed: false })}>Change</button></div>
        : <button className={styles.confirmButton} type="button" disabled={!confirm_ready} onClick={() => onChange({ ...value, confirmed: true })}>{check.state === "valid" ? "Confirm this location" : "Confirm this location (checking first)"}</button>}
    </div> : null}

    <button className={styles.locationButton} type="button" onClick={use_my_location}>
      <span className={styles.locationIcon}><img src="/assets/site-detail/pin.svg" alt="" width={18} height={18} /></span>
      <span className={styles.locationCopy}><strong>Use my current location</strong><small>Starts the map pin where this device is</small></span>
    </button>
  </div>;
}
