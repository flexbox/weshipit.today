// Shared pieces of the server-rendered share images (next/og, Satori).

export const OG_PAGE = '#09090b';
export const OG_TILE = '#121215';
export const OG_ACCENT = '#bef264';

function loadFont(file: string) {
  return fetch(`https://cdn.jsdelivr.net/npm/@fontsource/${file}.woff`).then(
    (res) => res.arrayBuffer(),
  );
}

// Module-level promise: fonts are fetched once per server instance.
const fontData = Promise.all([
  loadFont('inter/files/inter-latin-500-normal'),
  loadFont('inter/files/inter-latin-800-normal'),
  loadFont('jetbrains-mono/files/jetbrains-mono-latin-400-normal'),
  loadFont('jetbrains-mono/files/jetbrains-mono-latin-700-normal'),
]);

export async function ogFonts() {
  const [interMedium, interExtraBold, monoRegular, monoBold] = await fontData;
  return [
    { data: interMedium, name: 'Inter', style: 'normal', weight: 500 },
    { data: interExtraBold, name: 'Inter', style: 'normal', weight: 800 },
    { data: monoRegular, name: 'Mono', style: 'normal', weight: 400 },
    { data: monoBold, name: 'Mono', style: 'normal', weight: 700 },
  ] as const;
}

export const OG_CACHE_HEADERS = {
  'Cache-Control': 'public, max-age=31536000, immutable',
};

export function Brand() {
  return (
    <div
      style={{
        alignItems: 'center',
        color: '#e4e4e7',
        display: 'flex',
        fontFamily: 'Mono',
        fontSize: 24,
        fontWeight: 700,
      }}
    >
      <svg
        height="28"
        style={{ marginRight: 12 }}
        viewBox="0 0 20 20"
        width="28"
      >
        {Array.from({ length: 9 }, (_, i) => (
          <rect
            fill={i === 4 ? OG_ACCENT : '#e4e4e7'}
            height="5"
            key={i}
            opacity={i === 4 ? 1 : 0.35}
            rx="1.2"
            width="5"
            x={(i % 3) * 7 + 0.5}
            y={Math.floor(i / 3) * 7 + 0.5}
          />
        ))}
      </svg>
      9frameworks
    </div>
  );
}
