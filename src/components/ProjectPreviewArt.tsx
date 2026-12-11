import { ProjectAccent, ProjectItem } from '../types';

const ACCENT_STROKE: Record<ProjectAccent, string> = {
  cyan: '#22d3ee',
  violet: '#c084fc',
  lime: '#a3e635',
  amber: '#fbbf24',
  rose: '#fb7185',
};

interface Props {
  motif: ProjectItem['visualMotif'];
  accent: ProjectAccent;
  compact?: boolean;
}

export function ProjectPreviewArt({ motif, accent, compact = false }: Props) {
  const stroke = ACCENT_STROKE[accent];
  const heightCls = compact ? 'h-24' : 'h-32';

  return (
    <div
      className={`relative ${heightCls} w-full overflow-hidden rounded-xl border border-white/10 bg-[#050914] p-3`}
      aria-hidden="true"
    >
      <div className="cyber-grid-mask absolute inset-0 opacity-60" />

      {motif === 'windmill' && (
        <svg viewBox="0 0 240 100" className="relative z-10 h-full w-full">
          <ellipse cx="120" cy="54" rx="74" ry="26" fill="none" stroke={stroke} strokeOpacity="0.3" strokeDasharray="4 4" />
          <circle cx="120" cy="54" r="24" fill="none" stroke="#c084fc" strokeOpacity="0.45" strokeWidth="1" />
          {/* Stylized inverted windmill stickman kinematics */}
          <circle cx="120" cy="36" r="6" fill="none" stroke={stroke} strokeWidth="2" />
          <line x1="120" y1="42" x2="112" y2="62" stroke="#f8fafc" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="112" y1="62" x2="72" y2="34" stroke={stroke} strokeWidth="2.4" strokeLinecap="round" />
          <line x1="112" y1="62" x2="164" y2="36" stroke="#a3e635" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="118" y1="46" x2="94" y2="74" stroke="#f8fafc" strokeWidth="2" strokeLinecap="round" />
          <line x1="118" y1="46" x2="146" y2="70" stroke="#f8fafc" strokeWidth="2" strokeLinecap="round" />
          <text x="14" y="20" fill={stroke} fontSize="8" fontFamily="monospace">TORQUE 142°</text>
          <text x="176" y="88" fill="#a3e635" fontSize="8" fontFamily="monospace">SAFE GATE</text>
        </svg>
      )}

      {(motif === 'music' || motif === 'album') && (
        <svg viewBox="0 0 240 100" className="relative z-10 h-full w-full">
          <circle cx="62" cy="50" r="30" fill="#090f20" stroke={stroke} strokeWidth="1.6" />
          <circle cx="62" cy="50" r="19" fill="none" stroke="#ffffff" strokeOpacity="0.2" strokeWidth="1" />
          <circle cx="62" cy="50" r="6" fill={stroke} />
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
            const h = [22, 38, 16, 44, 28, 36, 20, 30][i];
            return (
              <rect
                key={i}
                x={112 + i * 14}
                y={64 - h}
                width="6"
                height={h}
                rx="3"
                fill={i % 2 === 0 ? stroke : '#c084fc'}
                fillOpacity="0.85"
              />
            );
          })}
          <rect x="112" y="74" width="108" height="4" rx="2" fill="#1e293b" />
          <rect x="112" y="74" width="68" height="4" rx="2" fill={stroke} />
        </svg>
      )}

      {motif === 'shortcut' && (
        <svg viewBox="0 0 240 100" className="relative z-10 h-full w-full">
          <rect x="24" y="18" width="192" height="64" rx="10" fill="#0a1022" stroke={stroke} strokeOpacity="0.55" />
          <rect x="36" y="30" width="44" height="18" rx="4" fill="#1e293b" stroke={stroke} strokeWidth="1" />
          <text x="45" y="42" fill="#f8fafc" fontSize="8" fontFamily="monospace">ALT+Q</text>
          <path d="M92 39 L196 39" stroke={stroke} strokeWidth="2" strokeLinecap="round" />
          <path d="M92 53 L172 53" stroke="#94a3b8" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M36 66 L142 66" stroke="#a3e635" strokeOpacity="0.7" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      )}

      {motif === 'llop' && (
        <svg viewBox="0 0 240 100" className="relative z-10 h-full w-full">
          {[
            { label: 'MATH', val: 78, y: 20, col: stroke },
            { label: 'PHYS', val: 84, y: 42, col: '#c084fc' },
            { label: 'KOR', val: 66, y: 64, col: '#fbbf24' },
          ].map((row) => (
            <g key={row.label}>
              <text x="18" y={row.y + 9} fill="#cbd5e1" fontSize="8" fontFamily="monospace">
                {row.label}
              </text>
              <rect x="58" y={row.y} width="144" height="10" rx="5" fill="#11192e" />
              <rect x="58" y={row.y} width={(row.val / 100) * 144} height="10" rx="5" fill={row.col} />
            </g>
          ))}
          <text x="150" y="90" fill={stroke} fontSize="8" fontFamily="monospace">SEOUL // 2027</text>
        </svg>
      )}

      {motif === 'biology' && (
        <svg viewBox="0 0 240 100" className="relative z-10 h-full w-full">
          <path
            d="M30 28 Q 75 78 120 28 T 210 28"
            fill="none"
            stroke={stroke}
            strokeWidth="2.4"
          />
          <path
            d="M30 72 Q 75 22 120 72 T 210 72"
            fill="none"
            stroke="#22d3ee"
            strokeWidth="2.4"
          />
          {[55, 85, 115, 145, 175].map((x) => (
            <line key={x} x1={x} y1="34" x2={x} y2="66" stroke="#ffffff" strokeOpacity="0.28" strokeWidth="1.4" />
          ))}
        </svg>
      )}

      {(motif === 'lv' || motif === 'portal' || motif === 'docs' || motif === 'bigthree' || motif === 'unfiltered') && (
        <svg viewBox="0 0 240 100" className="relative z-10 h-full w-full">
          <polygon
            points="120,12 162,36 162,68 120,90 78,68 78,36"
            fill="none"
            stroke={stroke}
            strokeWidth="1.8"
          />
          <polygon
            points="120,24 148,40 148,62 120,78 92,62 92,40"
            fill="none"
            stroke="#c084fc"
            strokeOpacity="0.7"
            strokeWidth="1.2"
          />
          <circle cx="120" cy="51" r="6" fill={stroke} />
          <line x1="28" y1="51" x2="72" y2="51" stroke={stroke} strokeOpacity="0.4" strokeDasharray="3 3" />
          <line x1="168" y1="51" x2="212" y2="51" stroke={stroke} strokeOpacity="0.4" strokeDasharray="3 3" />
        </svg>
      )}
    </div>
  );
}
