import { mkRng } from './prng.js';

export const SITES = [
  {
    id: 'kepler',
    name: "Kepler's Rest",
    type: 'ringed',
    color: '#c4823a',
    radius: 48,
    finding: 'Ancient transmission source locked — bearing confirmed.',
  },
  {
    id: 'ironfall',
    name: 'Ironfall',
    type: 'cratered',
    color: '#8b6355',
    radius: 38,
    moon: true,
    finding: 'Seismic readings anomalous. Subsurface cavern network detected.',
  },
  {
    id: 'echo',
    name: 'Waypoint Echo',
    type: 'station',
    color: '#7ab3c9',
    radius: 22,
    finding: 'Life support: offline. Cargo bay: sealed. Signal repeating.',
  },
  {
    id: 'vespera',
    name: 'Vespera',
    type: 'volcanic',
    color: '#c95c2f',
    radius: 32,
    finding: 'Surface temp 847 °C. Sulphur venting from three fissures.',
  },
  {
    id: 'quiet',
    name: 'The Quiet',
    type: 'ice',
    color: '#aed6f1',
    radius: 20,
    finding: 'Water-ice confirmed. Faint biosignature trace — inconclusive.',
  },
  {
    id: 'nexus',
    name: 'Nexus Prime',
    type: 'relic',
    color: '#9b7fd4',
    radius: 42,
    finding: '⬡ ANCIENT RELIC RECOVERED — Mission complete.',
  },
];

export function placeSites(seed) {
  const rng = mkRng(seed + 1);
  const W = 3200, H = 3200, cx = W / 2, cy = H / 2;
  const angles = SITES.map((_, i) => (i / SITES.length) * Math.PI * 2 + rng() * 0.8);
  const radii  = SITES.map(() => 600 + rng() * 900);
  return SITES.map((s, i) => ({
    ...s,
    x: cx + Math.cos(angles[i]) * radii[i],
    y: cy + Math.sin(angles[i]) * radii[i],
    scanned: false,
    scanProgress: 0,
  }));
}
