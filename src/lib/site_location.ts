import { ApiError, new_idempotency_key } from "@/lib/api";
import type { useAction } from "@/store/useResource";

/** Where a "am I at this site?" check has got to. */
export type LocationState =
  | { status: "idle" }
  | { status: "checking" }
  | { status: "verified"; distance_m: number | null }
  | { status: "unverified"; message: string };

const geo_reason = (error: GeolocationPositionError): "permission_denied" | "unavailable" | "timeout" =>
  error.code === error.PERMISSION_DENIED ? "permission_denied" : error.code === error.TIMEOUT ? "timeout" : "unavailable";

export const unverified_message = (reason: string | null): string => {
  if (reason === "permission_denied")
    return "Location is switched off for this site. You can still submit; your supervisor will see it was not confirmed.";
  if (reason === "outside_radius")
    return "You look to be away from the site. You can still submit; your supervisor will see it was not confirmed.";
  return "We couldn't confirm your location. You can still submit; your supervisor will see it was not confirmed.";
};

/**
 * Reads the phone's position and asks the server whether it is at the site. The server works out the distance and the result;
 * the device only reports where it is. A refusal or weak signal is recorded too, and comes back as "unverified".
 */
export const check_site_location = async (act: ReturnType<typeof useAction>, site_id: string): Promise<LocationState> => {
  const request_id = new_idempotency_key();
  const send = async (body: Record<string, unknown>) =>
    act<{ attempt: { gps_status: string; reason: string | null; distance_m: number | null } }>({
      method: "POST",
      path: `/api/sites/${site_id}/gps-checks`,
      body: { request_id, ...body },
    });
  try {
    const position = await new Promise<GeolocationPosition>((resolve, reject) => {
      if (!navigator.geolocation)
        reject(Object.assign(new Error("This device cannot share its location."), { code: 2, PERMISSION_DENIED: 1, TIMEOUT: 3 }));
      else navigator.geolocation.getCurrentPosition(resolve, reject, { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 });
    });
    const { attempt } = await send({
      latitude: position.coords.latitude,
      longitude: position.coords.longitude,
      accuracy_m: position.coords.accuracy,
      observed_at: new Date(position.timestamp).toISOString(),
    });
    return attempt.gps_status === "verified"
      ? { status: "verified", distance_m: attempt.distance_m }
      : { status: "unverified", message: unverified_message(attempt.reason) };
  } catch (error) {
    if (error instanceof ApiError) return { status: "unverified", message: error.message };
    const reason = geo_reason(error as GeolocationPositionError);
    await send({ failure_reason: reason }).catch(() => undefined);
    return { status: "unverified", message: unverified_message(reason) };
  }
};
