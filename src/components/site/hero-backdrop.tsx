/**
 * Cena noturna desenhada por código: lua cheia entre nuvens, serras,
 * névoa, um castelo gótico sobre o rochedo e um penhasco em primeiro plano.
 *
 * Aparece no banner enquanto nenhuma imagem foi enviada pelo painel
 * (Configurações > Banner). Com uma imagem enviada, este desenho some.
 *
 * A névoa desliza, o luar pulsa e as estrelas cintilam (veja as classes
 * "cena-" em globals.css).
 */

/** Ameias do muro: o recorte "sobe e desce" repetido nove vezes. */
const BATTLEMENTS = 'h10v-7h10v7'.repeat(9);

const STARS = [
  { cx: 610, cy: 62, r: 1.2, delay: '0s' },
  { cx: 720, cy: 128, r: 1, delay: '1.4s' },
  { cx: 830, cy: 48, r: 1.4, delay: '2.6s' },
  { cx: 905, cy: 150, r: 1, delay: '0.8s' },
  { cx: 1440, cy: 60, r: 1.3, delay: '3.1s' },
  { cx: 1545, cy: 48, r: 1, delay: '1.9s' },
  { cx: 1620, cy: 96, r: 1.2, delay: '0.4s' },
  { cx: 480, cy: 110, r: 1, delay: '2.2s' },
  { cx: 320, cy: 54, r: 1.1, delay: '3.6s' },
  { cx: 140, cy: 140, r: 1, delay: '1.1s' },
];

export function HeroBackdrop() {
  return (
    <svg
      viewBox="0 0 1672 520"
      preserveAspectRatio="xMidYMid slice"
      className="block h-full w-full"
    >
      <defs>
        <radialGradient id="banner-luar" cx="1210" cy="165" r="640" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#9a86c4" stopOpacity="0.8" />
          <stop offset="0.22" stopColor="#6a578f" stopOpacity="0.62" />
          <stop offset="0.55" stopColor="#32264a" stopOpacity="0.5" />
          <stop offset="1" stopColor="#0c0a13" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="banner-lua" cx="0.38" cy="0.36" r="0.75">
          <stop offset="0" stopColor="#f7f2fc" />
          <stop offset="0.6" stopColor="#ddd2ec" />
          <stop offset="1" stopColor="#b5a5d0" />
        </radialGradient>
        <linearGradient id="banner-serra" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3a2e56" />
          <stop offset="1" stopColor="#1a1429" />
        </linearGradient>
        <linearGradient id="banner-rocha" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1d1630" />
          <stop offset="1" stopColor="#0b0a11" />
        </linearGradient>
        <filter id="banner-desfoque" x="-30%" y="-80%" width="160%" height="260%">
          <feGaussianBlur stdDeviation="18" />
        </filter>
        <filter id="banner-desfoque-leve" x="-30%" y="-80%" width="160%" height="260%">
          <feGaussianBlur stdDeviation="9" />
        </filter>
      </defs>

      {/* Céu e luar */}
      <rect width="1672" height="520" fill="#0c0a13" />
      <rect className="cena-halo" width="1672" height="520" fill="url(#banner-luar)" />

      {/* Estrelas */}
      <g fill="#efe8fa">
        {STARS.map((star) => (
          <circle
            key={`${star.cx}-${star.cy}`}
            className="cena-estrela"
            cx={star.cx}
            cy={star.cy}
            r={star.r}
            style={{ animationDelay: star.delay }}
          />
        ))}
      </g>

      {/* Nuvens ao fundo */}
      <g className="cena-nevoa-lenta" filter="url(#banner-desfoque)">
        <ellipse cx="1150" cy="62" rx="250" ry="30" fill="#4b3d66" opacity="0.55" />
        <ellipse cx="1010" cy="128" rx="170" ry="30" fill="#6f5f8f" opacity="0.4" />
        <ellipse cx="1400" cy="92" rx="210" ry="38" fill="#7a6a9c" opacity="0.36" />
        <ellipse cx="1580" cy="160" rx="170" ry="46" fill="#594a78" opacity="0.45" />
        <ellipse cx="880" cy="205" rx="160" ry="24" fill="#51436e" opacity="0.34" />
      </g>

      {/* Lua */}
      <circle cx="1210" cy="165" r="104" fill="url(#banner-lua)" />
      <g fill="#a593c4" opacity="0.38">
        <circle cx="1172" cy="138" r="16" />
        <circle cx="1238" cy="196" r="21" />
        <circle cx="1246" cy="118" r="9" />
        <circle cx="1188" cy="208" r="8" />
        <circle cx="1150" cy="180" r="6" />
      </g>

      {/* Nuvem que cruza a lua */}
      <g className="cena-nevoa" filter="url(#banner-desfoque-leve)">
        <ellipse cx="1262" cy="232" rx="130" ry="16" fill="#5d4d7d" opacity="0.6" />
        <ellipse cx="1118" cy="250" rx="90" ry="12" fill="#6b5a8c" opacity="0.4" />
      </g>

      {/* Serras */}
      <path
        fill="url(#banner-serra)"
        opacity="0.85"
        d="M1330 520 1392 330l48-80 30 20 50-80 50 25 50-65 52 20v350Z"
      />
      <path fill="#241c36" d="M640 520 740 380l60-35 50 17 80-64 60 44 55-17 75 55 80 140Z" />
      <path fill="#1c162d" d="M1450 520l50-140 60-50 40 20 72-60v230Z" />

      {/* Névoa entre as serras */}
      <g filter="url(#banner-desfoque)">
        <ellipse className="cena-nevoa" cx="1090" cy="405" rx="270" ry="30" fill="#a595c9" opacity="0.26" />
        <ellipse className="cena-nevoa-lenta" cx="1500" cy="425" rx="250" ry="36" fill="#b6a8d6" opacity="0.22" />
        <ellipse className="cena-nevoa-lenta" cx="820" cy="435" rx="230" ry="26" fill="#6e5f92" opacity="0.24" />
      </g>

      {/* Rochedo */}
      <path
        fill="url(#banner-rocha)"
        d="M1005 520l40-92 26-30 14-40 36-24 30-16h140l30 18 24 34 28 28 28 52 38 70Z"
      />

      {/* Castelo */}
      <g fill="#0f0b18">
        {/* Muro com ameias */}
        <path d={`M1128 322v-36${BATTLEMENTS}h6v36Z`} />
        {/* Torre central, a mais alta */}
        <rect x="1198" y="205" width="40" height="117" />
        <path d="M1191 207 1218 116l27 91Z" />
        <rect x="1217" y="98" width="2" height="22" />
        {/* Torres altas ao lado */}
        <rect x="1160" y="230" width="26" height="92" />
        <path d="M1154 232l19-74 19 74Z" />
        <rect x="1250" y="222" width="28" height="100" />
        <path d="M1244 224l20-78 20 78Z" />
        {/* Torres baixas nas pontas */}
        <rect x="1128" y="258" width="20" height="64" />
        <path d="M1123 260l15-50 15 50Z" />
        <rect x="1292" y="250" width="22" height="72" />
        <path d="M1287 252l16-54 16 54Z" />
        {/* Torreões finos */}
        <rect x="1188" y="216" width="8" height="40" />
        <path d="M1185 218l7-34 7 34Z" />
        <rect x="1240" y="212" width="8" height="40" />
        <path d="M1237 214l7-34 7 34Z" />
      </g>

      {/* Janelas acesas e portão */}
      <g fill="#f0cf8e">
        <rect x="1215" y="236" width="4" height="8" />
        <rect x="1223" y="262" width="4" height="8" />
        <rect x="1171" y="256" width="3" height="7" />
        <rect x="1262" y="250" width="3" height="7" />
        <rect x="1136" y="282" width="3" height="6" />
        <rect x="1301" y="276" width="3" height="6" />
        <rect x="1206" y="290" width="3" height="7" />
        <path d="M1213 322v-13a5 5 0 0 1 10 0v13Z" opacity="0.85" />
      </g>

      {/* Pinheiros nas encostas */}
      <path
        fill="#09070f"
        d="M1040 472l9-30 9 30ZM1060 452l8-27 8 27ZM1084 436l8-26 8 26ZM1106 470l9-30 9 30ZM1128 498l10-32 10 32ZM1150 478l9-29 9 29ZM1296 482l9-29 9 29ZM1326 442l8-26 8 26ZM1350 462l9-30 9 30ZM1376 484l9-30 9 30ZM1270 502l10-32 10 32ZM1398 506l9-28 9 28Z"
      />

      {/* Penhasco em primeiro plano */}
      <path fill="#07060b" d="M0 520V468h420l140-28 40-40 40-8 60 6 35 32 25 40 40 50Z" />
    </svg>
  );
}
