// Builds the career world map as static SVG at build time.
import { createRequire } from 'node:module';
import { geoEquirectangular, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';

const require = createRequire(import.meta.url);
const land110 = require('world-atlas/land-110m.json');

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function buildMap({ places, route }) {
  const W = 1000, H = 400;
  // Crop: lon -135..155, lat -12..66
  const proj = geoEquirectangular()
    .center([10, 27])
    .scale(W / ((290 * Math.PI) / 180))
    .translate([W / 2, H / 2]);
  const path = geoPath(proj);
  const land = feature(land110, land110.objects.land);
  const landD = path(land);

  const xy = {};
  for (const [k, p] of Object.entries(places)) xy[k] = proj([p.lon, p.lat]);

  let arcs = '';
  for (let i = 1; i < route.length; i++) {
    const a = xy[route[i - 1]], b = xy[route[i]];
    const dist = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2 - Math.min(90, dist * 0.28);
    arcs += `<path class="map-arc" style="--d:${i}" d="M${a[0].toFixed(1)} ${a[1].toFixed(1)} Q${mx.toFixed(1)} ${my.toFixed(1)} ${b[0].toFixed(1)} ${b[1].toFixed(1)}"/>`;
  }

  const offs = { right: [10, 4, 'start'], left: [-10, 4, 'end'], top: [0, -12, 'middle'], bottom: [0, 20, 'middle'] };
  let dots = '';
  for (const [k, p] of Object.entries(places)) {
    const [x, y] = xy[k];
    const [dx, dy, anchor] = offs[p.label_side || 'right'];
    const tip = `${p.label}: ${p.roles.join('; ')}`;
    dots += `<g class="map-pt${p.now ? ' now' : ''}" tabindex="0" role="img" aria-label="${esc(tip)}" data-tip="${esc(JSON.stringify({ t: p.label, r: p.roles }))}">`
      + `<circle class="map-halo" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="11"/>`
      + `<circle class="map-dot" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5.5"/>`
      + `<text class="map-label" x="${(x + dx).toFixed(1)}" y="${(y + dy).toFixed(1)}" text-anchor="${anchor}">${esc(p.now ? 'Now · ' + p.label : p.label)}</text>`
      + `</g>`;
  }

  return `<svg class="map-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" aria-labelledby="map-title">`
    + `<title id="map-title">Map of places I have studied and worked, connected in time order</title>`
    + `<path class="map-land" d="${landD}"/>${arcs}${dots}</svg>`;
}
