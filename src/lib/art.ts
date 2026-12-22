import type { Title } from "@/data/catalog";

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function wrap(title: string): string[] {
  const words = title.split(/\s+/);
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    if ((cur + " " + w).trim().length > 16 && cur) {
      lines.push(cur.trim());
      cur = w;
    } else cur += " " + w;
  }
  if (cur.trim()) lines.push(cur.trim());
  return lines.slice(0, 3);
}

function palette(seed: string): [number, number] {
  const h = hash(seed);
  const h1 = 235 + (h % 80);
  return [h1, (h1 + 35) % 360];
}

export function coverSvg(t: Title): string {
  const [h1, h2] = palette(t.slug);
  const titleSvg = wrap(t.title)
    .map((l, i) => `<text x="28" y="${470 + i * 34}" font-family="system-ui, sans-serif" font-size="28" font-weight="800" fill="#fff">${esc(l)}</text>`)
    .join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="600" viewBox="0 0 400 600">
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(${h1} 70% 24%)"/><stop offset="1" stop-color="hsl(${h2} 65% 10%)"/></linearGradient></defs>
<rect width="400" height="600" fill="url(#g)"/>
<circle cx="285" cy="150" r="95" fill="hsl(${h2} 85% 72%)" opacity="0.28"/>
<path d="M110 205c20-12 160-12 180 0l-7 20H117l-7-20Z" fill="#0d0b12"/>
<rect x="128" y="232" width="144" height="12" fill="#0d0b12"/>
<rect x="136" y="244" width="20" height="120" fill="#0d0b12"/>
<rect x="244" y="244" width="20" height="120" fill="#0d0b12"/>
<path d="M186 268v56l44-28-44-28Z" fill="hsl(${h2} 85% 72%)"/>
<path d="M110 372c40-16 80-16 100 0 20-16 60-16 100 0v22c-40-16-80-16-100 0-20-16-60-16-100 0v-22Z" fill="#f9a8d4" opacity="0.9"/>
<ellipse cx="52" cy="120" rx="11" ry="7" fill="#f9a8d4" transform="rotate(-30 52 120)"/>
<ellipse cx="350" cy="360" rx="11" ry="7" fill="#f9a8d4" transform="rotate(25 350 360)"/>
${titleSvg}
<text x="28" y="580" font-family="system-ui, sans-serif" font-size="13" font-weight="600" fill="#e9e4f5" opacity="0.85">${esc(t.type.toUpperCase())} · ${t.year}</text>
</svg>`;
}

export function backdropSvg(t: Title): string {
  const [h1, h2] = palette(`${t.slug}:bd`);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="700" viewBox="0 0 1600 700">
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(${h1} 65% 20%)"/><stop offset="1" stop-color="hsl(${h2} 70% 8%)"/></linearGradient></defs>
<rect width="1600" height="700" fill="url(#g)"/>
<circle cx="1180" cy="240" r="190" fill="hsl(${h2} 85% 75%)" opacity="0.22"/>
<path d="M840 320c60-36 460-36 520 0l-20 56H860l-20-56Z" fill="#0d0b12" opacity="0.85"/>
<rect x="900" y="396" width="380" height="34" fill="#0d0b12" opacity="0.85"/>
<rect x="924" y="430" width="56" height="270" fill="#0d0b12" opacity="0.85"/>
<rect x="1200" y="430" width="56" height="270" fill="#0d0b12" opacity="0.85"/>
<path d="M1050 470v150l120-75-120-75Z" fill="hsl(${h2} 85% 72%)" opacity="0.8"/>
<ellipse cx="240" cy="140" rx="22" ry="14" fill="#f9a8d4" opacity="0.55" transform="rotate(-30 240 140)"/>
<ellipse cx="420" cy="520" rx="18" ry="12" fill="#f9a8d4" opacity="0.55" transform="rotate(20 420 520)"/>
<ellipse cx="1480" cy="420" rx="20" ry="13" fill="#f9a8d4" opacity="0.55" transform="rotate(-15 1480 420)"/>
<rect y="600" width="1600" height="100" fill="#0b0a10" opacity="0.55"/>
</svg>`;
}

export function pageSvg(slug: string, ch: number, page: number): string {
  const h = hash(`${slug}:${ch}:${page}`);
  const panels = [0, 1, 2, 3]
    .map((i) => {
      const y = 60 + i * 280;
      const x = 50 + ((h >> (i * 3)) % 40);
      const w = 700 - ((h >> (i * 2)) % 120);
      const hh = i === 3 ? 200 : 240;
      return `<rect x="${x}" y="${y}" width="${w}" height="${hh}" fill="#fff" stroke="#111" stroke-width="4"/>
<path d="M${x + 20} ${y + hh - 40} q ${w / 4} -60 ${w / 2} 0 t ${w / 2 - 40} 0" fill="none" stroke="#111" stroke-width="3" opacity="0.5"/>
<circle cx="${x + w - 90}" cy="${y + 60}" r="34" fill="none" stroke="#111" stroke-width="3" opacity="0.5"/>`;
    })
    .join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1200" viewBox="0 0 800 1200">
<rect width="800" height="1200" fill="#f4f1ea"/>
${panels}
<text x="400" y="1170" text-anchor="middle" font-family="system-ui, sans-serif" font-size="18" fill="#555">Chapter ${ch} · Hal. ${page}</text>
</svg>`;
}
