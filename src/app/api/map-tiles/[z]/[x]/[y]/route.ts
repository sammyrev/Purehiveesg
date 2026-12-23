/**
 * WHAT: serves Geoapify map tiles to the location picker. The browser asks this route, and this server adds the key.
 * WHY: GEOAPIFY_API_KEY then never reaches the browser, so it cannot be copied from the page. Only whole-number tile
 * coordinates inside the valid range are forwarded, so the route cannot be used to call other Geoapify endpoints.
 */
const tile_base = "https://maps.geoapify.com/v1/tile/osm-bright";
const max_zoom = 19;

const as_tile_number = (value: string, limit: number): number | null => {
  if (!/^\d{1,7}$/.test(value)) return null;
  const number = Number(value);
  return number >= 0 && number < limit ? number : null;
};

export async function GET(request: Request, ctx: { params: Promise<{ z: string; x: string; y: string }> }): Promise<Response> {
  const key = process.env.GEOAPIFY_API_KEY;
  if (!key) return new Response("Map tiles are not set up.", { status: 503 });
  const params = await ctx.params;
  const z = as_tile_number(params.z, max_zoom + 1);
  if (z === null) return new Response("Bad tile.", { status: 400 });
  const x = as_tile_number(params.x, 2 ** z);
  const y = as_tile_number(params.y, 2 ** z);
  if (x === null || y === null) return new Response("Bad tile.", { status: 400 });
  const retina = new URL(request.url).searchParams.get("r") === "@2x" ? "@2x" : "";

  try {
    const upstream = await fetch(`${tile_base}/${z}/${x}/${y}${retina}.png?apiKey=${encodeURIComponent(key)}`, { signal: AbortSignal.timeout(8000) });
    if (!upstream.ok) return new Response("Map tiles are unavailable.", { status: upstream.status === 404 ? 404 : 502 });
    return new Response(upstream.body, {
      status: 200,
      headers: { "Content-Type": upstream.headers.get("content-type") ?? "image/png", "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800" },
    });
  } catch {
    return new Response("Map tiles are unavailable.", { status: 502 });
  }
}
