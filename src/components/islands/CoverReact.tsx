interface Props {
  seed: string;
  alt?: string;
}

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

export default function Cover({ seed, alt = '' }: Props) {
  const h = hash(seed);
  const palettes: [string, string, string][] = [
    ['#071c39', '#12294a', '#cdbfe3'],
    ['#1f3d2b', '#2f6f4e', '#e8e2d4'],
    ['#3a2a1c', '#8a5a2b', '#f2e7d8'],
    ['#284059', '#4c80a9', '#fdd835'],
  ];
  const [bg, mid, accent] = palettes[h % 4];
  const variant = h % 4;
  const shift = h % 60;

  return (
    <svg
      className="cover-svg"
      viewBox="0 0 600 400"
      role="img"
      aria-label={alt}
      preserveAspectRatio="xMidYMid slice"
    >
      <rect width="600" height="400" fill={bg} />
      {variant === 0 && (
        <g>
          <path d={`M0 ${300 - (shift % 40)} L140 190 L260 268 L400 160 L600 286 L600 400 L0 400 Z`} fill={mid} />
          <circle cx={470} cy={96} r={38} fill={accent} opacity="0.9" />
        </g>
      )}
      {variant === 1 && <ellipse cx="300" cy="214" rx="128" ry="92" fill={accent} opacity="0.92" />}
      {variant === 2 && <rect x="220" y="120" width="160" height="160" rx="18" fill={accent} opacity="0.95" />}
      {variant === 3 && (
        <g stroke={accent} fill="none" strokeWidth="6" opacity="0.9">
          <path d={`M0 ${150 + shift} q75 -40 150 0 t150 0 t150 0 t150 0`} />
          <path d={`M0 ${230 + shift} q75 -40 150 0 t150 0 t150 0 t150 0`} />
        </g>
      )}
      <rect x="0" y="0" width="600" height="400" fill="none" stroke={accent} strokeWidth="2" opacity="0.35" />
    </svg>
  );
}
