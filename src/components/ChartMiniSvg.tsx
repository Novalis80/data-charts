import { useId } from 'react';

interface ChartMiniSvgProps {
  chartId: string;
  className?: string;
}

export function ChartMiniSvg({ chartId, className = '' }: ChartMiniSvgProps) {
  const uid = useId();
  const areaGradId = `area-grad-${uid}`;

  switch (chartId) {
    case 'bar-chart':
      return (
        <svg
          viewBox="0 0 240 110"
          fill="none"
          aria-hidden="true"
          className={`w-full h-full block ${className}`}
        >
          <line
            x1="52"
            y1="12"
            x2="52"
            y2="98"
            stroke="var(--chart-axis)"
            strokeWidth="1"
          />
          <line
            x1="110"
            y1="12"
            x2="110"
            y2="98"
            stroke="var(--chart-grid)"
            strokeDasharray="2 3"
          />
          <line
            x1="168"
            y1="12"
            x2="168"
            y2="98"
            stroke="var(--chart-grid)"
            strokeDasharray="2 3"
          />
          <line
            x1="226"
            y1="12"
            x2="226"
            y2="98"
            stroke="var(--chart-grid)"
            strokeDasharray="2 3"
          />
          <rect x="52" y="16" width="166" height="14" rx="4" fill="var(--c1)" />
          <rect
            x="52"
            y="36"
            width="128"
            height="14"
            rx="4"
            fill="var(--c1)"
            fillOpacity="0.72"
          />
          <rect
            x="52"
            y="56"
            width="96"
            height="14"
            rx="4"
            fill="var(--c1)"
            fillOpacity="0.52"
          />
          <rect
            x="52"
            y="76"
            width="58"
            height="14"
            rx="4"
            fill="var(--c1)"
            fillOpacity="0.34"
          />
          <rect
            x="14"
            y="20"
            width="30"
            height="5"
            rx="2.5"
            fill="var(--text-muted)"
            fillOpacity="0.55"
          />
          <rect
            x="20"
            y="40"
            width="24"
            height="5"
            rx="2.5"
            fill="var(--text-muted)"
            fillOpacity="0.45"
          />
          <rect
            x="10"
            y="60"
            width="34"
            height="5"
            rx="2.5"
            fill="var(--text-muted)"
            fillOpacity="0.45"
          />
          <rect
            x="24"
            y="80"
            width="20"
            height="5"
            rx="2.5"
            fill="var(--text-muted)"
            fillOpacity="0.35"
          />
        </svg>
      );

    case 'line-chart':
      return (
        <svg
          viewBox="0 0 240 110"
          fill="none"
          aria-hidden="true"
          className={`w-full h-full block ${className}`}
        >
          <line x1="18" y1="24" x2="226" y2="24" stroke="var(--chart-grid)" />
          <line x1="18" y1="54" x2="226" y2="54" stroke="var(--chart-grid)" />
          <line x1="18" y1="84" x2="226" y2="84" stroke="var(--chart-axis)" />
          <path
            d="M22 76 L62 62 L102 68 L142 40 L182 46 L222 20"
            stroke="var(--c1)"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M22 80 L62 74 L102 58 L142 62 L182 54 L222 44"
            stroke="var(--c2)"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeOpacity="0.82"
          />
          <circle cx="222" cy="20" r="3.5" fill="var(--c1)" />
          <circle cx="222" cy="44" r="3" fill="var(--c2)" />
        </svg>
      );

    case 'donut-chart':
      return (
        <svg
          viewBox="0 0 240 110"
          fill="none"
          aria-hidden="true"
          className={`w-full h-full block ${className}`}
        >
          <g transform="translate(120,55)">
            <circle
              r="36"
              stroke="var(--c1)"
              strokeWidth="14"
              strokeDasharray="105 226"
              transform="rotate(-90)"
            />
            <circle
              r="36"
              stroke="var(--c2)"
              strokeWidth="14"
              strokeDasharray="62 226"
              strokeDashoffset="-108"
              transform="rotate(-90)"
            />
            <circle
              r="36"
              stroke="var(--c3)"
              strokeWidth="14"
              strokeDasharray="38 226"
              strokeDashoffset="-173"
              transform="rotate(-90)"
            />
            <circle
              r="36"
              stroke="var(--c4)"
              strokeWidth="14"
              strokeDasharray="14 226"
              strokeDashoffset="-214"
              transform="rotate(-90)"
            />
            <text
              x="0"
              y="4"
              textAnchor="middle"
              fill="var(--text-primary)"
              fontSize="13"
              fontWeight="600"
              fontFamily="var(--font-mono)"
            >
              100%
            </text>
          </g>
        </svg>
      );

    case 'area-chart':
      return (
        <svg
          viewBox="0 0 240 110"
          fill="none"
          aria-hidden="true"
          className={`w-full h-full block ${className}`}
        >
          <defs>
            <linearGradient id={areaGradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--c1)" stopOpacity="0.38" />
              <stop offset="100%" stopColor="var(--c1)" stopOpacity="0.02" />
            </linearGradient>
          </defs>
          <line x1="18" y1="88" x2="226" y2="88" stroke="var(--chart-axis)" />
          <path
            d="M22 88 L22 72 L62 56 L102 62 L142 36 L182 42 L222 22 L222 88 Z"
            fill={`url(#${areaGradId})`}
          />
          <path
            d="M22 72 L62 56 L102 62 L142 36 L182 42 L222 22"
            stroke="var(--c1)"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'treemap':
      return (
        <svg
          viewBox="0 0 240 110"
          fill="none"
          aria-hidden="true"
          className={`w-full h-full block ${className}`}
        >
          <rect
            x="18"
            y="12"
            width="104"
            height="54"
            rx="5"
            fill="var(--c1)"
            fillOpacity="0.88"
          />
          <rect
            x="18"
            y="70"
            width="66"
            height="28"
            rx="5"
            fill="var(--c1)"
            fillOpacity="0.48"
          />
          <rect
            x="88"
            y="70"
            width="34"
            height="28"
            rx="5"
            fill="var(--c1)"
            fillOpacity="0.28"
          />
          <rect
            x="126"
            y="12"
            width="56"
            height="48"
            rx="5"
            fill="var(--c2)"
            fillOpacity="0.85"
          />
          <rect
            x="186"
            y="12"
            width="36"
            height="48"
            rx="5"
            fill="var(--c2)"
            fillOpacity="0.48"
          />
          <rect
            x="126"
            y="64"
            width="60"
            height="34"
            rx="5"
            fill="var(--c3)"
            fillOpacity="0.78"
          />
          <rect
            x="190"
            y="64"
            width="32"
            height="16"
            rx="4"
            fill="var(--c4)"
            fillOpacity="0.78"
          />
          <rect
            x="190"
            y="83"
            width="32"
            height="15"
            rx="4"
            fill="var(--c4)"
            fillOpacity="0.42"
          />
        </svg>
      );

    case 'stacked-bar-chart':
      return (
        <svg
          viewBox="0 0 240 110"
          fill="none"
          aria-hidden="true"
          className={`w-full h-full block ${className}`}
        >
          <line x1="28" y1="90" x2="220" y2="90" stroke="var(--chart-axis)" />
          <rect x="40" y="54" width="24" height="36" rx="2" fill="var(--c1)" />
          <rect x="40" y="34" width="24" height="19" rx="2" fill="var(--c2)" />
          <rect x="40" y="20" width="24" height="13" rx="2" fill="var(--c3)" />
          <rect x="82" y="48" width="24" height="42" rx="2" fill="var(--c1)" />
          <rect x="82" y="24" width="24" height="23" rx="2" fill="var(--c2)" />
          <rect x="82" y="14" width="24" height="9" rx="2" fill="var(--c3)" />
          <rect x="124" y="60" width="24" height="30" rx="2" fill="var(--c1)" />
          <rect x="124" y="38" width="24" height="21" rx="2" fill="var(--c2)" />
          <rect x="124" y="26" width="24" height="11" rx="2" fill="var(--c3)" />
          <rect x="166" y="44" width="24" height="46" rx="2" fill="var(--c1)" />
          <rect x="166" y="26" width="24" height="17" rx="2" fill="var(--c2)" />
          <rect x="166" y="16" width="24" height="9" rx="2" fill="var(--c3)" />
        </svg>
      );

    case 'histogram':
      return (
        <svg
          viewBox="0 0 240 110"
          fill="none"
          aria-hidden="true"
          className={`w-full h-full block ${className}`}
        >
          <line x1="20" y1="92" x2="222" y2="92" stroke="var(--chart-axis)" />
          <rect x="28" y="78" width="22" height="14" rx="1.5" fill="var(--c1)" fillOpacity="0.45" />
          <rect x="51" y="60" width="22" height="32" rx="1.5" fill="var(--c1)" fillOpacity="0.65" />
          <rect x="74" y="34" width="22" height="58" rx="1.5" fill="var(--c1)" fillOpacity="0.85" />
          <rect x="97" y="18" width="22" height="74" rx="1.5" fill="var(--c1)" />
          <rect x="120" y="28" width="22" height="64" rx="1.5" fill="var(--c1)" fillOpacity="0.88" />
          <rect x="143" y="52" width="22" height="40" rx="1.5" fill="var(--c1)" fillOpacity="0.68" />
          <rect x="166" y="72" width="22" height="20" rx="1.5" fill="var(--c1)" fillOpacity="0.48" />
          <rect x="189" y="82" width="22" height="10" rx="1.5" fill="var(--c1)" fillOpacity="0.32" />
        </svg>
      );

    case 'box-plot':
      return (
        <svg
          viewBox="0 0 240 110"
          fill="none"
          aria-hidden="true"
          className={`w-full h-full block ${className}`}
        >
          <line x1="20" y1="92" x2="222" y2="92" stroke="var(--chart-axis)" />
          {[
            { x: 56, top: 24, q3: 38, med: 52, q1: 68, bot: 82, out: 14, c: 'var(--c1)' },
            { x: 120, top: 30, q3: 46, med: 58, q1: 74, bot: 86, out: null, c: 'var(--c2)' },
            { x: 184, top: 18, q3: 32, med: 44, q1: 60, bot: 76, out: 88, c: 'var(--c3)' },
          ].map((b) => (
            <g key={b.x}>
              <line x1={b.x} y1={b.top} x2={b.x} y2={b.bot} stroke={b.c} strokeWidth="1.6" />
              <line x1={b.x - 9} y1={b.top} x2={b.x + 9} y2={b.top} stroke={b.c} strokeWidth="1.6" />
              <line x1={b.x - 9} y1={b.bot} x2={b.x + 9} y2={b.bot} stroke={b.c} strokeWidth="1.6" />
              <rect
                x={b.x - 15}
                y={b.q3}
                width="30"
                height={b.q1 - b.q3}
                rx="3"
                fill={b.c}
                fillOpacity="0.24"
                stroke={b.c}
                strokeWidth="1.6"
              />
              <line
                x1={b.x - 15}
                y1={b.med}
                x2={b.x + 15}
                y2={b.med}
                stroke="var(--text-primary)"
                strokeWidth="2"
              />
              {b.out !== null && <circle cx={b.x} cy={b.out} r="3" fill="var(--c4)" />}
            </g>
          ))}
        </svg>
      );

    case 'scatterplot':
      return (
        <svg
          viewBox="0 0 240 110"
          fill="none"
          aria-hidden="true"
          className={`w-full h-full block ${className}`}
        >
          <line x1="24" y1="92" x2="224" y2="92" stroke="var(--chart-axis)" />
          <line x1="24" y1="14" x2="24" y2="92" stroke="var(--chart-axis)" />
          <line
            x1="34"
            y1="82"
            x2="212"
            y2="24"
            stroke="var(--text-muted)"
            strokeDasharray="3 4"
            strokeOpacity="0.5"
          />
          {(
            [
              [42, 80, 'var(--c1)'],
              [56, 74, 'var(--c1)'],
              [64, 68, 'var(--c1)'],
              [78, 72, 'var(--c1)'],
              [92, 62, 'var(--c1)'],
              [108, 54, 'var(--c2)'],
              [118, 58, 'var(--c2)'],
              [132, 48, 'var(--c2)'],
              [148, 44, 'var(--c2)'],
              [160, 36, 'var(--c2)'],
              [178, 34, 'var(--c3)'],
              [192, 26, 'var(--c3)'],
              [206, 22, 'var(--c3)'],
              [142, 76, 'var(--c4)'],
            ] as const
          ).map(([x, y, c]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r="4" fill={c} fillOpacity="0.82" />
          ))}
        </svg>
      );

    case 'heatmap': {
      const heatmapOps = [
        [0.15, 0.35, 0.65, 0.85, 0.45, 0.2],
        [0.25, 0.55, 0.95, 0.78, 0.6, 0.3],
        [0.4, 0.7, 0.5, 0.35, 0.88, 0.72],
        [0.18, 0.28, 0.42, 0.62, 0.92, 0.8],
      ];
      return (
        <svg
          viewBox="0 0 240 110"
          fill="none"
          aria-hidden="true"
          className={`w-full h-full block ${className}`}
        >
          {heatmapOps.map((row, r) =>
            row.map((op, c) => (
              <rect
                key={`${r}-${c}`}
                x={26 + c * 32}
                y={14 + r * 21}
                width="28"
                height="17"
                rx="3.5"
                fill="var(--c1)"
                fillOpacity={op}
              />
            )),
          )}
        </svg>
      );
    }

    case 'column-chart':
      return (
        <svg
          viewBox="0 0 240 110"
          fill="none"
          aria-hidden="true"
          className={`w-full h-full block ${className}`}
        >
          <line x1="24" y1="90" x2="216" y2="90" stroke="var(--chart-axis)" />
          <rect x="38" y="42" width="24" height="48" rx="3" fill="var(--c1)" fillOpacity="0.65" />
          <rect x="78" y="22" width="24" height="68" rx="3" fill="var(--c1)" />
          <rect x="118" y="34" width="24" height="56" rx="3" fill="var(--c1)" fillOpacity="0.8" />
          <rect x="158" y="54" width="24" height="36" rx="3" fill="var(--c1)" fillOpacity="0.5" />
        </svg>
      );

    case 'dot-plot':
    case 'lollipop-chart':
      return (
        <svg
          viewBox="0 0 240 110"
          fill="none"
          aria-hidden="true"
          className={`w-full h-full block ${className}`}
        >
          <line x1="40" y1="16" x2="40" y2="94" stroke="var(--chart-axis)" />
          <line x1="40" y1="26" x2="196" y2="26" stroke="var(--c1)" strokeWidth="2" strokeOpacity="0.65" />
          <circle cx="196" cy="26" r="5" fill="var(--c1)" />
          <line x1="40" y1="48" x2="162" y2="48" stroke="var(--c1)" strokeWidth="2" strokeOpacity="0.65" />
          <circle cx="162" cy="48" r="5" fill="var(--c1)" />
          <line x1="40" y1="70" x2="128" y2="70" stroke="var(--c1)" strokeWidth="2" strokeOpacity="0.65" />
          <circle cx="128" cy="70" r="5" fill="var(--c1)" />
          <line x1="40" y1="90" x2="94" y2="90" stroke="var(--c1)" strokeWidth="2" strokeOpacity="0.65" />
          <circle cx="94" cy="90" r="5" fill="var(--c1)" />
        </svg>
      );

    case 'stacked-area-chart':
      return (
        <svg
          viewBox="0 0 240 110"
          fill="none"
          aria-hidden="true"
          className={`w-full h-full block ${className}`}
        >
          <line x1="18" y1="90" x2="226" y2="90" stroke="var(--chart-axis)" />
          <path
            d="M22 90 L22 52 L62 46 L102 40 L142 30 L182 24 L222 16 L222 90 Z"
            fill="var(--c3)"
            fillOpacity="0.34"
          />
          <path
            d="M22 90 L22 66 L62 62 L102 56 L142 48 L182 42 L222 36 L222 90 Z"
            fill="var(--c2)"
            fillOpacity="0.46"
          />
          <path
            d="M22 90 L22 78 L62 76 L102 72 L142 68 L182 64 L222 60 L222 90 Z"
            fill="var(--c1)"
            fillOpacity="0.65"
          />
          <path
            d="M22 52 L62 46 L102 40 L142 30 L182 24 L222 16"
            stroke="var(--c3)"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M22 66 L62 62 L102 56 L142 48 L182 42 L222 36"
            stroke="var(--c2)"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M22 78 L62 76 L102 72 L142 68 L182 64 L222 60"
            stroke="var(--c1)"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'grouped-bar-chart':
      return (
        <svg
          viewBox="0 0 240 110"
          fill="none"
          aria-hidden="true"
          className={`w-full h-full block ${className}`}
        >
          <line x1="20" y1="90" x2="222" y2="90" stroke="var(--chart-axis)" />
          {/* Group 1 */}
          <rect x="30" y="34" width="12" height="56" rx="2.5" fill="var(--c1)" />
          <rect x="44" y="48" width="12" height="42" rx="2.5" fill="var(--c2)" />
          <rect x="58" y="60" width="12" height="30" rx="2.5" fill="var(--c3)" />
          {/* Group 2 */}
          <rect x="96" y="42" width="12" height="48" rx="2.5" fill="var(--c1)" />
          <rect x="110" y="24" width="12" height="66" rx="2.5" fill="var(--c2)" />
          <rect x="124" y="52" width="12" height="38" rx="2.5" fill="var(--c3)" />
          {/* Group 3 */}
          <rect x="162" y="20" width="12" height="70" rx="2.5" fill="var(--c1)" />
          <rect x="176" y="38" width="12" height="52" rx="2.5" fill="var(--c2)" />
          <rect x="190" y="46" width="12" height="44" rx="2.5" fill="var(--c3)" />
        </svg>
      );

    case 'bullet-chart':
      return (
        <svg
          viewBox="0 0 240 110"
          fill="none"
          aria-hidden="true"
          className={`w-full h-full block ${className}`}
        >
          <line x1="36" y1="14" x2="36" y2="96" stroke="var(--chart-axis)" />
          {[
            { y: 20, actual: 152, target: 138 },
            { y: 47, actual: 118, target: 146 },
            { y: 74, actual: 164, target: 156 },
          ].map((row) => (
            <g key={row.y}>
              <rect
                x="36"
                y={row.y}
                width="184"
                height="18"
                rx="3"
                fill="var(--chart-grid)"
                fillOpacity="0.85"
              />
              <rect
                x="36"
                y={row.y}
                width="128"
                height="18"
                rx="3"
                fill="var(--chart-axis)"
                fillOpacity="0.35"
              />
              <rect
                x="36"
                y={row.y + 4.5}
                width={row.actual}
                height="9"
                rx="2.5"
                fill="var(--c1)"
              />
              <rect
                x={36 + row.target}
                y={row.y - 1}
                width="3"
                height="20"
                rx="1"
                fill="var(--text-primary)"
              />
            </g>
          ))}
        </svg>
      );

    case 'radar-chart':
      return (
        <svg
          viewBox="0 0 240 110"
          fill="none"
          aria-hidden="true"
          className={`w-full h-full block ${className}`}
        >
          <g transform="translate(120,56)">
            <polygon
              points="0,-40 35,-20 35,20 0,40 -35,20 -35,-20"
              stroke="var(--chart-grid)"
              strokeWidth="1"
            />
            <polygon
              points="0,-24 21,-12 21,12 0,24 -21,12 -21,-12"
              stroke="var(--chart-grid)"
              strokeWidth="1"
            />
            <line x1="0" y1="-40" x2="0" y2="40" stroke="var(--chart-grid)" />
            <line x1="-35" y1="-20" x2="35" y2="20" stroke="var(--chart-grid)" />
            <line x1="35" y1="-20" x2="-35" y2="20" stroke="var(--chart-grid)" />
            <polygon
              points="0,-34 30,-16 24,18 0,28 -26,14 -30,-16"
              fill="var(--c1)"
              fillOpacity="0.24"
              stroke="var(--c1)"
              strokeWidth="2"
            />
            <polygon
              points="0,-20 18,-10 30,12 0,34 -18,10 -16,-14"
              fill="var(--c2)"
              fillOpacity="0.18"
              stroke="var(--c2)"
              strokeWidth="1.8"
            />
          </g>
        </svg>
      );

    case 'ordered-bar-chart':
      return (
        <svg
          viewBox="0 0 240 110"
          fill="none"
          aria-hidden="true"
          className={`w-full h-full block ${className}`}
        >
          <line x1="42" y1="12" x2="42" y2="98" stroke="var(--chart-axis)" />
          <text x="24" y="26" fill="var(--text-muted)" fontSize="9.5" fontFamily="var(--font-mono)">1</text>
          <text x="24" y="45" fill="var(--text-muted)" fontSize="9.5" fontFamily="var(--font-mono)">2</text>
          <text x="24" y="64" fill="var(--text-muted)" fontSize="9.5" fontFamily="var(--font-mono)">3</text>
          <text x="24" y="83" fill="var(--text-muted)" fontSize="9.5" fontFamily="var(--font-mono)">4</text>
          <rect x="42" y="16" width="176" height="13" rx="3.5" fill="var(--c1)" />
          <rect x="42" y="35" width="142" height="13" rx="3.5" fill="var(--c1)" fillOpacity="0.8" />
          <rect x="42" y="54" width="106" height="13" rx="3.5" fill="var(--c1)" fillOpacity="0.6" />
          <rect x="42" y="73" width="68" height="13" rx="3.5" fill="var(--c1)" fillOpacity="0.4" />
        </svg>
      );

    case 'pie-chart':
      return (
        <svg
          viewBox="0 0 240 110"
          fill="none"
          aria-hidden="true"
          className={`w-full h-full block ${className}`}
        >
          <g transform="translate(120,55)">
            <path
              d="M0,0 L0,-38 A38,38 0 1,1 -33,19 Z"
              fill="var(--c1)"
              stroke="var(--bg-chart-well)"
              strokeWidth="2"
            />
            <path
              d="M0,0 L-33,19 A38,38 0 0,1 -22,-31 Z"
              fill="var(--c2)"
              stroke="var(--bg-chart-well)"
              strokeWidth="2"
            />
            <path
              d="M0,0 L-22,-31 A38,38 0 0,1 0,-38 Z"
              fill="var(--c3)"
              stroke="var(--bg-chart-well)"
              strokeWidth="2"
            />
          </g>
        </svg>
      );

    case 'bubble-chart':
      return (
        <svg
          viewBox="0 0 240 110"
          fill="none"
          aria-hidden="true"
          className={`w-full h-full block ${className}`}
        >
          <line x1="24" y1="92" x2="224" y2="92" stroke="var(--chart-axis)" />
          <line x1="24" y1="14" x2="24" y2="92" stroke="var(--chart-axis)" />
          <circle cx="62" cy="72" r="13" fill="var(--c1)" fillOpacity="0.68" stroke="var(--c1)" strokeWidth="1.5" />
          <circle cx="98" cy="58" r="9" fill="var(--c1)" fillOpacity="0.62" stroke="var(--c1)" strokeWidth="1.5" />
          <circle cx="132" cy="52" r="16" fill="var(--c2)" fillOpacity="0.64" stroke="var(--c2)" strokeWidth="1.5" />
          <circle cx="164" cy="40" r="11" fill="var(--c2)" fillOpacity="0.6" stroke="var(--c2)" strokeWidth="1.5" />
          <circle cx="194" cy="28" r="8" fill="var(--c3)" fillOpacity="0.72" stroke="var(--c3)" strokeWidth="1.5" />
          <circle cx="152" cy="74" r="6" fill="var(--c4)" fillOpacity="0.72" stroke="var(--c4)" strokeWidth="1.5" />
        </svg>
      );

    case 'diverging-bar-chart':
      return (
        <svg
          viewBox="0 0 240 110"
          fill="none"
          aria-hidden="true"
          className={`w-full h-full block ${className}`}
        >
          <line x1="120" y1="12" x2="120" y2="98" stroke="var(--chart-axis)" strokeWidth="1.4" />
          <rect x="120" y="16" width="84" height="12" rx="3" fill="var(--c2)" />
          <rect x="120" y="34" width="56" height="12" rx="3" fill="var(--c2)" fillOpacity="0.75" />
          <rect x="120" y="52" width="24" height="12" rx="3" fill="var(--c2)" fillOpacity="0.52" />
          <rect x="74" y="70" width="46" height="12" rx="3" fill="var(--c5)" fillOpacity="0.75" />
          <rect x="44" y="88" width="76" height="12" rx="3" fill="var(--c5)" />
        </svg>
      );

    case 'diverging-stacked-bar-chart':
      return (
        <svg
          viewBox="0 0 240 110"
          fill="none"
          aria-hidden="true"
          className={`w-full h-full block ${className}`}
        >
          <line x1="120" y1="12" x2="120" y2="98" stroke="var(--chart-axis)" strokeWidth="1.2" strokeDasharray="2 3" />
          {/* Row 1: mostly positive */}
          <rect x="86" y="18" width="22" height="14" rx="2" fill="var(--c5)" fillOpacity="0.65" />
          <rect x="109" y="18" width="22" height="14" rx="2" fill="var(--text-muted)" fillOpacity="0.6" />
          <rect x="132" y="18" width="44" height="14" rx="2" fill="var(--c2)" fillOpacity="0.72" />
          <rect x="177" y="18" width="34" height="14" rx="2" fill="var(--c2)" />
          {/* Row 2: balanced */}
          <rect x="64" y="40" width="42" height="14" rx="2" fill="var(--c5)" fillOpacity="0.75" />
          <rect x="107" y="40" width="26" height="14" rx="2" fill="var(--text-muted)" fillOpacity="0.6" />
          <rect x="134" y="40" width="38" height="14" rx="2" fill="var(--c2)" fillOpacity="0.72" />
          <rect x="173" y="40" width="20" height="14" rx="2" fill="var(--c2)" />
          {/* Row 3: negative skew */}
          <rect x="34" y="62" width="36" height="14" rx="2" fill="var(--c5)" />
          <rect x="71" y="62" width="36" height="14" rx="2" fill="var(--c5)" fillOpacity="0.65" />
          <rect x="108" y="62" width="24" height="14" rx="2" fill="var(--text-muted)" fillOpacity="0.6" />
          <rect x="133" y="62" width="34" height="14" rx="2" fill="var(--c2)" fillOpacity="0.72" />
          {/* Row 4: positive */}
          <rect x="76" y="84" width="30" height="14" rx="2" fill="var(--c5)" fillOpacity="0.65" />
          <rect x="107" y="84" width="26" height="14" rx="2" fill="var(--text-muted)" fillOpacity="0.6" />
          <rect x="134" y="84" width="42" height="14" rx="2" fill="var(--c2)" fillOpacity="0.72" />
          <rect x="177" y="84" width="26" height="14" rx="2" fill="var(--c2)" />
        </svg>
      );

    case 'waterfall-chart':
      return (
        <svg
          viewBox="0 0 240 110"
          fill="none"
          aria-hidden="true"
          className={`w-full h-full block ${className}`}
        >
          <line x1="20" y1="92" x2="222" y2="92" stroke="var(--chart-axis)" />
          {/* Start anchor */}
          <rect x="28" y="48" width="24" height="44" rx="3" fill="var(--c1)" />
          {/* +Gain 1 */}
          <line x1="52" y1="48" x2="64" y2="48" stroke="var(--chart-grid)" strokeDasharray="2 2" />
          <rect x="64" y="28" width="24" height="20" rx="3" fill="var(--c2)" />
          {/* +Gain 2 */}
          <line x1="88" y1="28" x2="100" y2="28" stroke="var(--chart-grid)" strokeDasharray="2 2" />
          <rect x="100" y="16" width="24" height="12" rx="3" fill="var(--c2)" />
          {/* -Drop 1 */}
          <line x1="124" y1="16" x2="136" y2="16" stroke="var(--chart-grid)" strokeDasharray="2 2" />
          <rect x="136" y="16" width="24" height="18" rx="3" fill="var(--c5)" />
          {/* -Drop 2 */}
          <line x1="160" y1="34" x2="172" y2="34" stroke="var(--chart-grid)" strokeDasharray="2 2" />
          <rect x="172" y="34" width="24" height="14" rx="3" fill="var(--c5)" />
          {/* +End step */}
          <rect x="200" y="38" width="18" height="10" rx="3" fill="var(--c2)" />
        </svg>
      );

    case 'funnel-chart':
      return (
        <svg
          viewBox="0 0 240 110"
          fill="none"
          aria-hidden="true"
          className={`w-full h-full block ${className}`}
        >
          <polygon points="28,14 212,14 196,30 44,30" fill="var(--c1)" />
          <polygon points="46,34 194,34 176,50 64,50" fill="var(--c1)" fillOpacity="0.82" />
          <polygon points="66,54 174,54 158,70 82,70" fill="var(--c1)" fillOpacity="0.64" />
          <polygon points="84,74 156,74 142,90 98,90" fill="var(--c2)" fillOpacity="0.85" />
          <rect x="100" y="94" width="40" height="8" rx="2" fill="var(--c2)" />
        </svg>
      );

    case 'sankey-diagram':
      return (
        <svg
          viewBox="0 0 240 110"
          fill="none"
          aria-hidden="true"
          className={`w-full h-full block ${className}`}
        >
          {/* Flows */}
          <path d="M36 28 C82 28 84 36 116 36" stroke="var(--c1)" strokeWidth="14" strokeOpacity="0.35" />
          <path d="M36 62 C82 62 84 48 116 48" stroke="var(--c2)" strokeWidth="10" strokeOpacity="0.35" />
          <path d="M36 84 C82 84 84 78 116 78" stroke="var(--c3)" strokeWidth="8" strokeOpacity="0.35" />
          <path d="M126 38 C164 38 166 28 204 28" stroke="var(--c1)" strokeWidth="12" strokeOpacity="0.4" />
          <path d="M126 52 C164 52 166 64 204 64" stroke="var(--c2)" strokeWidth="10" strokeOpacity="0.38" />
          <path d="M126 80 C164 80 166 86 204 86" stroke="var(--c5)" strokeWidth="7" strokeOpacity="0.38" />
          {/* Nodes */}
          <rect x="26" y="18" width="10" height="24" rx="2" fill="var(--c1)" />
          <rect x="26" y="52" width="10" height="18" rx="2" fill="var(--c2)" />
          <rect x="26" y="76" width="10" height="16" rx="2" fill="var(--c3)" />
          <rect x="116" y="26" width="10" height="34" rx="2" fill="var(--c1)" />
          <rect x="116" y="68" width="10" height="22" rx="2" fill="var(--c3)" />
          <rect x="204" y="18" width="10" height="22" rx="2" fill="var(--c2)" />
          <rect x="204" y="52" width="10" height="22" rx="2" fill="var(--c1)" />
          <rect x="204" y="80" width="10" height="14" rx="2" fill="var(--c5)" />
        </svg>
      );

    case 'slope-chart':
      return (
        <svg
          viewBox="0 0 240 110"
          fill="none"
          aria-hidden="true"
          className={`w-full h-full block ${className}`}
        >
          <line x1="60" y1="16" x2="60" y2="94" stroke="var(--chart-axis)" />
          <line x1="180" y1="16" x2="180" y2="94" stroke="var(--chart-axis)" />
          <line x1="60" y1="74" x2="180" y2="30" stroke="var(--c2)" strokeWidth="2.6" strokeLinecap="round" />
          <line x1="60" y1="28" x2="180" y2="62" stroke="var(--c5)" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="60" y1="44" x2="180" y2="42" stroke="var(--c1)" strokeWidth="1.8" strokeOpacity="0.6" strokeLinecap="round" />
          <line x1="60" y1="84" x2="180" y2="80" stroke="var(--c3)" strokeWidth="1.6" strokeOpacity="0.5" strokeLinecap="round" />
          <circle cx="60" cy="74" r="4" fill="var(--c2)" />
          <circle cx="180" cy="30" r="4" fill="var(--c2)" />
          <circle cx="60" cy="28" r="4" fill="var(--c5)" />
          <circle cx="180" cy="62" r="4" fill="var(--c5)" />
          <circle cx="60" cy="44" r="3" fill="var(--c1)" />
          <circle cx="180" cy="42" r="3" fill="var(--c1)" />
        </svg>
      );

    case 'bump-chart':
      return (
        <svg
          viewBox="0 0 240 110"
          fill="none"
          aria-hidden="true"
          className={`w-full h-full block ${className}`}
        >
          <path d="M28 82 C68 82 82 56 120 56 C158 56 172 24 212 24" stroke="var(--c2)" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M28 24 C68 24 82 24 120 24 C158 24 172 50 212 50" stroke="var(--c1)" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M28 52 C68 52 82 80 120 80 C158 80 172 80 212 80" stroke="var(--c3)" strokeWidth="2" strokeOpacity="0.7" strokeLinecap="round" />
          {[
            { x: 28, y: 82, c: 'var(--c2)' },
            { x: 120, y: 56, c: 'var(--c2)' },
            { x: 212, y: 24, c: 'var(--c2)' },
            { x: 28, y: 24, c: 'var(--c1)' },
            { x: 120, y: 24, c: 'var(--c1)' },
            { x: 212, y: 50, c: 'var(--c1)' },
            { x: 28, y: 52, c: 'var(--c3)' },
            { x: 120, y: 80, c: 'var(--c3)' },
            { x: 212, y: 80, c: 'var(--c3)' },
          ].map((pt) => (
            <circle key={`${pt.x}-${pt.y}`} cx={pt.x} cy={pt.y} r="4" fill={pt.c} />
          ))}
        </svg>
      );

    case 'sunburst-chart':
      return (
        <svg
          viewBox="0 0 240 110"
          fill="none"
          aria-hidden="true"
          className={`w-full h-full block ${className}`}
        >
          {/* Outer ring */}
          <circle cx="120" cy="55" r="38" stroke="var(--c1)" strokeWidth="11" strokeDasharray="88 152" strokeDashoffset="0" opacity="0.72" />
          <circle cx="120" cy="55" r="38" stroke="var(--c2)" strokeWidth="11" strokeDasharray="68 172" strokeDashoffset="-92" opacity="0.72" />
          <circle cx="120" cy="55" r="38" stroke="var(--c3)" strokeWidth="11" strokeDasharray="72 168" strokeDashoffset="-164" opacity="0.72" />
          {/* Inner ring */}
          <circle cx="120" cy="55" r="23" stroke="var(--c1)" strokeWidth="12" strokeDasharray="56 90" strokeDashoffset="0" />
          <circle cx="120" cy="55" r="23" stroke="var(--c2)" strokeWidth="12" strokeDasharray="42 104" strokeDashoffset="-59" />
          <circle cx="120" cy="55" r="23" stroke="var(--c3)" strokeWidth="12" strokeDasharray="42 104" strokeDashoffset="-104" />
        </svg>
      );

    case 'gauge-chart':
      return (
        <svg
          viewBox="0 0 240 110"
          fill="none"
          aria-hidden="true"
          className={`w-full h-full block ${className}`}
        >
          {/* Track: exact 180deg semicircle centered at (120, 82), r=58 */}
          <path
            d="M 62 82 A 58 58 0 0 1 178 82"
            stroke="var(--chart-grid)"
            strokeWidth="12"
            strokeLinecap="round"
          />
          {/* Active progress (78%) on the exact same circle (120, 82), r=58 */}
          <path
            d="M 62 82 A 58 58 0 0 1 164.4 44.7"
            stroke="var(--c1)"
            strokeWidth="12"
            strokeLinecap="round"
          />
          {/* Target tick (85%) */}
          <line
            x1="163.7"
            y1="59.8"
            x2="179.7"
            y2="51.6"
            stroke="var(--c2)"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          {/* Needle from center (120, 82) pointing to 78% */}
          <line
            x1="120"
            y1="82"
            x2="153.7"
            y2="53.7"
            stroke="var(--text-primary)"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <circle cx="120" cy="82" r="5.5" fill="var(--text-primary)" />
        </svg>
      );

    case 'streamgraph':
      return (
        <svg
          viewBox="0 0 240 110"
          fill="none"
          aria-hidden="true"
          className={`w-full h-full block ${className}`}
        >
          <path d="M22 52 C62 34 102 22 142 30 C182 38 202 24 220 32 L220 56 C198 52 178 60 142 54 C102 48 62 56 22 60 Z" fill="var(--c1)" fillOpacity="0.8" />
          <path d="M22 60 C62 56 102 48 142 54 C178 60 198 52 220 56 L220 74 C196 78 174 70 142 74 C102 78 62 72 22 70 Z" fill="var(--c2)" fillOpacity="0.78" />
          <path d="M22 70 C62 72 102 78 142 74 C174 70 196 78 220 74 L220 88 C194 94 166 86 142 90 C102 96 62 84 22 80 Z" fill="var(--c3)" fillOpacity="0.72" />
        </svg>
      );

    case 'candlestick-chart':
      return (
        <svg
          viewBox="0 0 240 110"
          fill="none"
          aria-hidden="true"
          className={`w-full h-full block ${className}`}
        >
          <line x1="20" y1="92" x2="222" y2="92" stroke="var(--chart-axis)" />
          {[
            { x: 40, top: 44, bot: 72, wTop: 34, wBot: 82, up: true },
            { x: 74, top: 38, bot: 58, wTop: 28, wBot: 68, up: false },
            { x: 108, top: 32, bot: 62, wTop: 22, wBot: 70, up: true },
            { x: 142, top: 40, bot: 66, wTop: 30, wBot: 78, up: false },
            { x: 176, top: 24, bot: 52, wTop: 16, wBot: 60, up: true },
            { x: 206, top: 18, bot: 42, wTop: 12, wBot: 50, up: true },
          ].map((c) => {
            const color = c.up ? 'var(--c2)' : 'var(--c5)';
            return (
              <g key={c.x}>
                <line x1={c.x} y1={c.wTop} x2={c.x} y2={c.wBot} stroke={color} strokeWidth="2" />
                <rect x={c.x - 7} y={c.top} width="14" height={c.bot - c.top} rx="2" fill={color} />
              </g>
            );
          })}
        </svg>
      );

    case 'population-pyramid':
      return (
        <svg
          viewBox="0 0 240 110"
          fill="none"
          aria-hidden="true"
          className={`w-full h-full block ${className}`}
        >
          <line x1="120" y1="14" x2="120" y2="96" stroke="var(--chart-axis)" />
          {[
            { y: 18, l: 24, r: 34 },
            { y: 33, l: 42, r: 58 },
            { y: 48, l: 68, r: 78 },
            { y: 63, l: 84, r: 66 },
            { y: 78, l: 56, r: 38 },
          ].map((row) => (
            <g key={row.y}>
              <rect x={120 - row.l} y={row.y} width={row.l} height="10" rx="2" fill="var(--c1)" />
              <rect x="120" y={row.y} width={row.r} height="10" rx="2" fill="var(--c2)" />
            </g>
          ))}
        </svg>
      );

    default:
      return (
        <svg
          viewBox="0 0 240 110"
          fill="none"
          aria-hidden="true"
          className={`w-full h-full block ${className}`}
        >
          <line x1="28" y1="88" x2="212" y2="88" stroke="var(--chart-axis)" />
          <line x1="28" y1="22" x2="28" y2="88" stroke="var(--chart-axis)" />
          <rect x="46" y="54" width="22" height="34" rx="3" fill="var(--c1)" fillOpacity="0.45" />
          <rect x="82" y="38" width="22" height="50" rx="3" fill="var(--c1)" fillOpacity="0.68" />
          <path
            d="M124 72 L152 46 L180 56 L204 30"
            stroke="var(--c2)"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="204" cy="30" r="4" fill="var(--c2)" />
        </svg>
      );
  }
}
