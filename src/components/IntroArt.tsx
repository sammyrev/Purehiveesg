import type { ReactNode } from "react";
import type { IntroArt } from "@/lib/intro_content";
import styles from "./IntroArt.module.css";

/** Small flat illustrations for the walkthrough. Drawn here so they are crisp at any size and need no image files. */
const ink = "#120048";
const blue = "#407bff";
const pale = "#eff4ff";
const peach = "#fde9d3";
const green = "#0f9d73";
const mint = "#e1f6ee";
const line = "#cfd8ee";

const card = (x: number, y: number, w: number, h: number, fill = "#fff") => (
  <rect x={x} y={y} width={w} height={h} rx={12} fill={fill} stroke={ink} strokeWidth={2} />
);
const bar = (x: number, y: number, w: number, fill = line) => <rect x={x} y={y} width={w} height={7} rx={3.5} fill={fill} />;
const tick = (cx: number, cy: number, r = 11, fill = green) => (
  <g>
    <circle cx={cx} cy={cy} r={r} fill={fill} />
    <path
      d={`M${cx - r * 0.45} ${cy} l${r * 0.33} ${r * 0.38} l${r * 0.62} ${-r * 0.7}`}
      fill="none"
      stroke="#fff"
      strokeWidth={2.4}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </g>
);
const person = (cx: number, cy: number, fill: string) => (
  <g>
    <circle cx={cx} cy={cy - 12} r={11} fill={fill} stroke={ink} strokeWidth={2} />
    <path d={`M${cx - 20} ${cy + 26} a20 18 0 0 1 40 0 Z`} fill={fill} stroke={ink} strokeWidth={2} strokeLinejoin="round" />
  </g>
);
const photo = (x: number, y: number, w: number, h: number) => (
  <g>
    {card(x, y, w, h)}
    <circle cx={x + w * 0.28} cy={y + h * 0.32} r={h * 0.1} fill={peach} stroke={ink} strokeWidth={1.6} />
    <path
      d={`M${x + 6} ${y + h - 8} l${w * 0.28} ${-h * 0.34} l${w * 0.2} ${h * 0.2} l${w * 0.14} ${-h * 0.12} l${w * 0.3} ${h * 0.26} Z`}
      fill={mint}
      stroke={ink}
      strokeWidth={1.6}
      strokeLinejoin="round"
    />
  </g>
);

/** Wraps part of a picture in a looping motion. `delay` staggers pieces so they do not all move together. */
const move = (kind: keyof typeof styles, children: ReactNode, delay = 0, key?: string | number) => (
  <g key={key} className={`${styles.s} ${styles[kind]}`} style={{ animationDelay: `${delay}s` }}>
    {children}
  </g>
);

const art: Record<IntroArt, ReactNode> = {
  sites: (
    <>
      {move(
        "rise",
        <g>
          {card(46, 62, 70, 86, pale)}
          {[0, 1, 2].map((row) => (
            <rect key={row} x={60} y={78 + row * 22} width={14} height={12} rx={3} fill="#fff" stroke={ink} strokeWidth={1.6} />
          ))}
        </g>,
        0,
      )}
      {move(
        "rise",
        <g>
          {card(104, 38, 74, 110, "#fff")}
          {[0, 1, 2].map((row) =>
            [0, 1].map((col) => (
              <rect
                key={`${row}${col}`}
                x={118 + col * 28}
                y={54 + row * 26}
                width={16}
                height={14}
                rx={3}
                fill={pale}
                stroke={ink}
                strokeWidth={1.6}
              />
            )),
          )}
        </g>,
        0.25,
      )}
      {move("blink", <rect x={118} y={54} width={16} height={14} rx={3} fill={peach} />, 1.1)}
      {move("blink", <rect x={146} y={106} width={16} height={14} rx={3} fill={peach} />, 1.9)}
      {move(
        "drop",
        <g>
          <path
            d="M196 118c0-19 28-19 28 0 0 14-14 28-14 28s-14-14-14-28Z"
            fill={blue}
            stroke={ink}
            strokeWidth={2}
            strokeLinejoin="round"
          />
          <circle cx={210} cy={116} r={5} fill="#fff" />
        </g>,
        0.6,
      )}
    </>
  ),
  contracts: (
    <>
      {move(
        "floatSoft",
        <g>
          {card(70, 26, 100, 124)}
          {bar(86, 46, 50, ink)}
          {[0, 1, 2].map((row) => (
            <g key={row}>
              <rect x={86} y={68 + row * 26} width={14} height={14} rx={3} fill="#fff" stroke={ink} strokeWidth={1.8} />
              {bar(108, 71 + row * 26, row === 1 ? 46 : 36)}
            </g>
          ))}
          {[0, 1].map((row) => (
            <path
              key={row}
              className={styles.check}
              style={{ animationDelay: `${row * 0.5}s` }}
              d={`M89 ${75 + row * 26} l3 3 l6 -7`}
              fill="none"
              stroke={green}
              strokeWidth={2.4}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ))}
        </g>,
      )}
      {move(
        "sway",
        <g transform="rotate(-18 190 120)">
          <rect x={176} y={92} width={14} height={58} rx={3} fill={peach} stroke={ink} strokeWidth={2} />
          <path d="M176 150 l7 14 l7 -14 Z" fill={ink} />
        </g>,
      )}
    </>
  ),
  team: (
    <>
      {move("bob", person(70, 90, pale), 0)}
      {move("bob", person(120, 80, peach), 0.4)}
      {move("bob", person(170, 90, mint), 0.8)}
      {move(
        "pulse",
        <g>
          <circle cx={205} cy={46} r={15} fill={blue} stroke={ink} strokeWidth={2} />
          <path d="M205 39v14M198 46h14" stroke="#fff" strokeWidth={2.6} strokeLinecap="round" />
        </g>,
      )}
    </>
  ),
  evidence: (
    <>
      {move("float", photo(54, 46, 82, 70), 0)}
      {move("float", photo(104, 70, 88, 74), 0.9)}
      {move("pop", tick(196, 62, 16), 0.3)}
    </>
  ),
  issues: (
    <>
      {move(
        "wobble",
        <g>
          <path d="M120 34 L184 140 H56 Z" fill={peach} stroke={ink} strokeWidth={2.4} strokeLinejoin="round" />
          <path d="M120 70v36" stroke={ink} strokeWidth={5} strokeLinecap="round" />
          <circle cx={120} cy={124} r={4.5} fill={ink} />
        </g>,
      )}
      {move(
        "pop",
        <g>
          <circle cx={196} cy={50} r={15} fill={mint} stroke={ink} strokeWidth={2} />
          <path d="M190 50l4 4l8 -9" fill="none" stroke={green} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
        </g>,
        0.8,
      )}
    </>
  ),
  reports: (
    <>
      {card(64, 24, 92, 124)}
      {bar(78, 42, 44, ink)}
      {move("grow", <rect x={80} y={100} width={14} height={32} rx={3} fill={blue} />, 0)}
      {move("grow", <rect x={102} y={84} width={14} height={48} rx={3} fill={green} />, 0.2)}
      {move("grow", <rect x={124} y={68} width={14} height={64} rx={3} fill={blue} />, 0.4)}
      {move(
        "float",
        <g>
          <rect x={150} y={104} width={56} height={44} rx={10} fill={ink} />
          <text x={178} y={132} textAnchor="middle" fontSize={16} fontWeight={700} fill="#fff" fontFamily="Helvetica, Arial, sans-serif">
            PDF
          </text>
        </g>,
        0.5,
      )}
    </>
  ),
  audit: (
    <>
      {move(
        "pulse",
        <path
          d="M120 24 L176 46 V86 C176 116 152 136 120 148 C88 136 64 116 64 86 V46 Z"
          fill={pale}
          stroke={ink}
          strokeWidth={2.4}
          strokeLinejoin="round"
        />,
      )}
      <circle cx={120} cy={84} r={24} fill="#fff" stroke={ink} strokeWidth={2} />
      {move(
        "spin",
        <g>
          <circle cx={120} cy={84} r={14} fill="none" />
          <path d="M120 84V70" fill="none" stroke={blue} strokeWidth={3} strokeLinecap="round" />
        </g>,
      )}
      <circle cx={120} cy={84} r={3} fill={ink} />
    </>
  ),
  dashboard: (
    <>
      {card(48, 32, 144, 112)}
      <circle cx={92} cy={82} r={26} fill="none" stroke={line} strokeWidth={10} />
      <path
        className={styles.donut}
        pathLength={100}
        d="M92 56 a26 26 0 1 1 -24.7 18"
        fill="none"
        stroke={blue}
        strokeWidth={10}
        strokeLinecap="round"
      />
      {move("slide", bar(132, 62, 44, ink), 0)}
      {move("slide", bar(132, 80, 36), 0.15)}
      {move("slide", bar(132, 98, 40), 0.3)}
      {move("pop", tick(176, 124, 11), 0.5)}
      {bar(62, 122, 70)}
    </>
  ),
  pin: (
    <>
      {card(46, 40, 148, 104, pale)}
      <path
        className={styles.dash}
        d="M70 120 C96 70 120 130 150 80 S186 100 186 100"
        fill="none"
        stroke="#b9c9f2"
        strokeWidth={5}
        strokeLinecap="round"
      />
      {move(
        "drop",
        <g transform="translate(0 -6)">
          <path
            d="M120 40c-22 0-38 16-38 36 0 26 38 60 38 60s38-34 38-60c0-20-16-36-38-36Z"
            fill={blue}
            stroke={ink}
            strokeWidth={2.4}
            strokeLinejoin="round"
          />
          <circle cx={120} cy={66} r={12} fill="#fff" />
        </g>,
      )}
      {move("pop", tick(180, 126, 13), 0.7)}
    </>
  ),
  camera: (
    <>
      {move(
        "floatSoft",
        <g>
          <path
            d="M58 62h26l10-16h52l10 16h26a8 8 0 0 1 8 8v66a8 8 0 0 1-8 8H58a8 8 0 0 1-8-8V70a8 8 0 0 1 8-8Z"
            fill="#fff"
            stroke={ink}
            strokeWidth={2.4}
            strokeLinejoin="round"
          />
          <circle cx={120} cy={102} r={28} fill={pale} stroke={ink} strokeWidth={2.4} />
          {move("pulse", <circle cx={120} cy={102} r={14} fill={blue} stroke={ink} strokeWidth={2} />)}
          <circle cx={168} cy={76} r={4.5} fill={peach} stroke={ink} strokeWidth={1.6} />
          {move("flash", <circle cx={120} cy={102} r={40} fill="#fff" />)}
        </g>,
      )}
    </>
  ),
  records: (
    <>
      {[0, 1, 2].map((row) =>
        move(
          "slide",
          <g>
            {card(54, 36 + row * 38, 132, 32)}
            <rect x={64} y={44 + row * 38} width={22} height={16} rx={4} fill={mint} stroke={ink} strokeWidth={1.6} />
            {bar(94, 42 + row * 38, 48, ink)}
            {bar(94, 54 + row * 38, 34)}
            <rect x={150} y={44 + row * 38} width={26} height={16} rx={8} fill={row === 0 ? green : row === 1 ? peach : "#fde4df"} />
          </g>,
          row * 0.25,
          row,
        ),
      )}
    </>
  ),
  report: (
    <>
      {move(
        "floatSoft",
        <g>
          {card(60, 30, 100, 120)}
          <circle cx={110} cy={74} r={22} fill={mint} stroke={ink} strokeWidth={2} />
          <text x={110} y={80} textAnchor="middle" fontSize={17} fontWeight={700} fill={ink} fontFamily="Helvetica, Arial, sans-serif">
            95%
          </text>
          {bar(76, 108, 68)}
          {bar(76, 124, 48)}
        </g>,
      )}
      <rect x={150} y={108} width={54} height={40} rx={10} fill={blue} stroke={ink} strokeWidth={2} />
      {move(
        "arrow",
        <path d="M177 118v14m0 0l-7-7m7 7l7-7" fill="none" stroke="#fff" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />,
      )}
    </>
  ),
};

export function IntroArtwork({ name }: { name: IntroArt }) {
  return (
    <svg viewBox="0 0 240 170" width="100%" height="100%" role="img" aria-hidden="true">
      {move("floatSoft", <circle cx={30} cy={34} r={14} fill={peach} />, 0)}
      {move("floatSoft", <circle cx={214} cy={140} r={20} fill={pale} />, 1.2)}
      {move("bob", <circle cx={222} cy={30} r={6} fill={blue} opacity={0.35} />, 0.6)}
      {art[name]}
    </svg>
  );
}
