/**
 * 1920년대 흑백 판화 스타일 인라인 SVG 삽화 (12종)
 */
const NoirIllustrations = (() => {
  const defs = `
    <defs>
      <pattern id="hatch" width="6" height="6" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
        <line x1="0" y1="0" x2="0" y2="6" stroke="#1A1917" stroke-width="1" opacity="0.28"/>
      </pattern>
      <pattern id="dots" width="5" height="5" patternUnits="userSpaceOnUse">
        <circle cx="2" cy="2" r="0.9" fill="#1A1917" opacity="0.22"/>
      </pattern>
    </defs>
  `;

  function frame(inner, height = 142) {
    return `<svg viewBox="0 0 320 150" width="100%" height="${height}" xmlns="http://www.w3.org/2000/svg" style="display:block;background:#E5D9BD;">
      ${defs}
      <rect width="320" height="150" fill="url(#dots)"/>
      ${inner}
      <rect x="3" y="3" width="314" height="144" fill="none" stroke="#1A1917" stroke-width="2"/>
    </svg>`;
  }

  const raw = {
    press: `
      <rect x="0" y="108" width="320" height="42" fill="url(#hatch)"/>
      <rect x="65" y="45" width="190" height="75" fill="#F4ECD8" stroke="#1A1917" stroke-width="3"/>
      <circle cx="115" cy="82" r="24" fill="#1A1917"/>
      <circle cx="115" cy="82" r="11" fill="#F4ECD8"/>
      <circle cx="195" cy="82" r="24" fill="#1A1917"/>
      <circle cx="195" cy="82" r="11" fill="#F4ECD8"/>
      <line x1="115" y1="58" x2="195" y2="58" stroke="#1A1917" stroke-width="4"/>
      <path d="M210 60 L275 35 L288 68 L220 88 Z" fill="#F4ECD8" stroke="#1A1917" stroke-width="2"/>
      <line x1="226" y1="62" x2="268" y2="48" stroke="#1A1917" stroke-width="2"/>
      <line x1="230" y1="71" x2="274" y2="56" stroke="#1A1917" stroke-width="1.5"/>
      <text x="160" y="29" text-anchor="middle" font-size="13" font-weight="900" fill="#1A1917" letter-spacing="3">CURSED ROTARY PRESS</text>
    `,
    bank: `
      <rect x="0" y="116" width="320" height="34" fill="#1A1917" opacity="0.16"/>
      <polygon points="45,54 160,16 275,54" fill="#1A1917"/>
      <polygon points="62,50 160,23 258,50" fill="#F4ECD8"/>
      <rect x="55" y="54" width="210" height="8" fill="#1A1917"/>
      <rect x="70" y="62" width="16" height="54" fill="#F4ECD8" stroke="#1A1917" stroke-width="2"/>
      <rect x="112" y="62" width="16" height="54" fill="#F4ECD8" stroke="#1A1917" stroke-width="2"/>
      <rect x="192" y="62" width="16" height="54" fill="#F4ECD8" stroke="#1A1917" stroke-width="2"/>
      <rect x="234" y="62" width="16" height="54" fill="#F4ECD8" stroke="#1A1917" stroke-width="2"/>
      <circle cx="160" cy="88" r="21" fill="#1A1917"/>
      <circle cx="160" cy="88" r="14" fill="none" stroke="#F4ECD8" stroke-width="2" stroke-dasharray="3 2"/>
      <text x="160" y="94" text-anchor="middle" font-size="16" font-weight="900" fill="#F4ECD8">$</text>
      <rect x="40" y="116" width="240" height="9" fill="#1A1917"/>
    `,
    mafia: `
      <rect x="0" y="0" width="320" height="150" fill="url(#hatch)" opacity="0.5"/>
      <circle cx="255" cy="36" r="18" fill="#F4ECD8" stroke="#1A1917" stroke-width="2"/>
      <rect x="20" y="65" width="48" height="85" fill="#1A1917"/>
      <rect x="255" y="75" width="50" height="75" fill="#1A1917"/>
      <ellipse cx="160" cy="60" rx="52" ry="11" fill="#1A1917"/>
      <path d="M126 58 L136 28 L184 28 L194 58 Z" fill="#1A1917"/>
      <rect x="132" y="48" width="56" height="6" fill="#F4ECD8"/>
      <path d="M104 148 Q160 88 216 148 Z" fill="#1A1917"/>
      <polygon points="152,108 168,108 164,142 156,142" fill="#F4ECD8"/>
      <line x1="176" y1="84" x2="212" y2="88" stroke="#1A1917" stroke-width="3"/>
      <path d="M214 82 Q226 68 218 55 Q232 45 224 32" fill="none" stroke="#1A1917" stroke-width="2" stroke-dasharray="3 2"/>
    `,
    mayor: `
      <rect x="0" y="112" width="320" height="38" fill="url(#hatch)"/>
      <rect x="112" y="96" width="96" height="50" fill="#1A1917"/>
      <rect x="122" y="106" width="76" height="30" fill="#F4ECD8"/>
      <text x="160" y="125" text-anchor="middle" font-size="11" font-weight="900" fill="#1A1917">CITY HALL</text>
      <circle cx="160" cy="62" r="19" fill="#F4ECD8" stroke="#1A1917" stroke-width="3"/>
      <rect x="136" y="34" width="48" height="7" fill="#1A1917"/>
      <rect x="144" y="14" width="32" height="22" fill="#1A1917"/>
      <path d="M130 96 Q160 76 190 96 Z" fill="#1A1917"/>
      <circle cx="153" cy="60" r="2.2" fill="#1A1917"/>
      <circle cx="167" cy="60" r="2.2" fill="#1A1917"/>
      <path d="M148 70 Q160 66 172 70" fill="none" stroke="#1A1917" stroke-width="3"/>
      <line x1="88" y1="54" x2="112" y2="70" stroke="#9E2A2B" stroke-width="2"/>
      <line x1="232" y1="54" x2="208" y2="70" stroke="#9E2A2B" stroke-width="2"/>
    `,
    police: `
      <polygon points="160,18 206,38 196,104 160,132 124,104 114,38" fill="#1A1917"/>
      <polygon points="160,26 198,43 189,99 160,122 131,99 122,43" fill="#F4ECD8"/>
      <polygon points="160,42 167,62 188,62 171,74 177,94 160,82 143,94 149,74 132,62 153,62" fill="#1A1917"/>
      <line x1="30" y1="75" x2="98" y2="75" stroke="#1A1917" stroke-width="3"/>
      <line x1="222" y1="75" x2="290" y2="75" stroke="#1A1917" stroke-width="3"/>
      <text x="64" y="65" text-anchor="middle" font-size="10" font-weight="900" fill="#1A1917">POLICE</text>
      <text x="256" y="65" text-anchor="middle" font-size="10" font-weight="900" fill="#1A1917">DEPT.</text>
    `,
    cats: `
      <rect x="0" y="114" width="320" height="36" fill="#1A1917"/>
      <g transform="translate(55,44)">
        <polygon points="10,25 18,5 30,22" fill="#1A1917"/>
        <polygon points="48,25 40,5 28,22" fill="#1A1917"/>
        <circle cx="29" cy="34" r="18" fill="#1A1917"/>
        <ellipse cx="29" cy="64" rx="20" ry="18" fill="#1A1917"/>
        <circle cx="23" cy="32" r="3" fill="#F4ECD8"/>
        <circle cx="35" cy="32" r="3" fill="#F4ECD8"/>
        <path d="M48 64 Q68 50 62 32" fill="none" stroke="#1A1917" stroke-width="5" stroke-linecap="round"/>
      </g>
      <g transform="translate(148,34)">
        <rect x="18" y="-12" width="70" height="28" fill="#F4ECD8" stroke="#1A1917" stroke-width="2"/>
        <text x="53" y="6" text-anchor="middle" font-size="10" font-weight="900" fill="#9E2A2B">STRIKE!</text>
        <line x1="53" y1="16" x2="53" y2="62" stroke="#1A1917" stroke-width="3"/>
        <circle cx="38" cy="52" r="15" fill="#1A1917"/>
        <ellipse cx="38" cy="76" rx="18" ry="14" fill="#1A1917"/>
        <circle cx="33" cy="50" r="2.5" fill="#F4ECD8"/>
        <circle cx="43" cy="50" r="2.5" fill="#F4ECD8"/>
      </g>
    `,
    actress: `
      <path d="M0,0 L70,0 L45,150 L0,150 Z" fill="#1A1917"/>
      <path d="M320,0 L250,0 L275,150 L320,150 Z" fill="#1A1917"/>
      <polygon points="160,12 95,148 225,148" fill="#F4ECD8" opacity="0.65"/>
      <circle cx="160" cy="62" r="22" fill="#1A1917"/>
      <circle cx="160" cy="64" r="15" fill="#F4ECD8"/>
      <path d="M135 58 Q160 36 185 58" fill="#1A1917"/>
      <path d="M126 146 Q160 92 194 146 Z" fill="#1A1917"/>
      <polygon points="108,36 112,46 122,46 114,52 117,62 108,56 99,62 102,52 94,46 104,46" fill="#9E2A2B"/>
      <polygon points="212,30 215,38 223,38 217,43 219,51 212,46 205,51 207,43 201,38 209,38" fill="#1A1917"/>
    `,
    subway: `
      <path d="M40,145 L110,42 L210,42 L280,145 Z" fill="url(#hatch)"/>
      <rect x="92" y="34" width="136" height="84" rx="14" fill="#1A1917"/>
      <rect x="106" y="48" width="46" height="30" fill="#F4ECD8"/>
      <rect x="168" y="48" width="46" height="30" fill="#F4ECD8"/>
      <circle cx="118" cy="98" r="8" fill="#F4ECD8"/>
      <circle cx="202" cy="98" r="8" fill="#F4ECD8"/>
      <line x1="78" y1="145" x2="115" y2="118" stroke="#1A1917" stroke-width="5"/>
      <line x1="242" y1="145" x2="205" y2="118" stroke="#1A1917" stroke-width="5"/>
      <line x1="92" y1="132" x2="228" y2="132" stroke="#1A1917" stroke-width="3"/>
    `,
    diamond: `
      <g stroke="#1A1917" stroke-width="1.5" opacity="0.45">
        <line x1="160" y1="75" x2="160" y2="10"/>
        <line x1="160" y1="75" x2="250" y2="25"/>
        <line x1="160" y1="75" x2="70" y2="25"/>
        <line x1="160" y1="75" x2="275" y2="80"/>
        <line x1="160" y1="75" x2="45" y2="80"/>
      </g>
      <polygon points="116,42 204,42 232,74 160,136 88,74" fill="#F4ECD8" stroke="#1A1917" stroke-width="3.5"/>
      <polyline points="88,74 232,74" fill="none" stroke="#1A1917" stroke-width="2.5"/>
      <polyline points="116,42 135,74 160,136 185,74 204,42" fill="none" stroke="#1A1917" stroke-width="2"/>
      <polygon points="135,74 160,42 185,74" fill="#1A1917" opacity="0.18"/>
    `,
    hospital: `
      <rect x="75" y="28" width="170" height="106" fill="#F4ECD8" stroke="#1A1917" stroke-width="3"/>
      <rect x="148" y="42" width="24" height="58" fill="#9E2A2B"/>
      <rect x="131" y="59" width="58" height="24" fill="#9E2A2B"/>
      <rect x="92" y="50" width="22" height="26" fill="#1A1917"/>
      <rect x="206" y="50" width="22" height="26" fill="#1A1917"/>
      <rect x="92" y="92" width="22" height="26" fill="#1A1917"/>
      <rect x="206" y="92" width="22" height="26" fill="#1A1917"/>
      <line x1="35" y1="134" x2="285" y2="134" stroke="#1A1917" stroke-width="4"/>
    `,
    harbor: `
      <path d="M0,115 Q40,104 80,115 T160,115 T240,115 T320,115 L320,150 L0,150 Z" fill="#1A1917"/>
      <polygon points="55,95 255,95 235,118 75,118" fill="#F4ECD8" stroke="#1A1917" stroke-width="3"/>
      <rect x="95" y="65" width="95" height="30" fill="#1A1917"/>
      <rect x="114" y="38" width="18" height="28" fill="#1A1917"/>
      <rect x="150" y="38" width="18" height="28" fill="#1A1917"/>
      <path d="M123 34 Q142 18 175 24" fill="none" stroke="#1A1917" stroke-width="4" stroke-dasharray="5 3"/>
      <path d="M160 34 Q188 14 226 18" fill="none" stroke="#1A1917" stroke-width="3" stroke-dasharray="4 3"/>
    `,
    ufo: `
      <rect x="0" y="0" width="320" height="150" fill="#1A1917" opacity="0.88"/>
      <polygon points="160,58 92,146 228,146" fill="#F4ECD8" opacity="0.28"/>
      <ellipse cx="160" cy="48" rx="68" ry="15" fill="#F4ECD8" stroke="#1A1917" stroke-width="2"/>
      <path d="M126 44 Q160 12 194 44 Z" fill="#E8DEC5" stroke="#1A1917" stroke-width="2"/>
      <circle cx="122" cy="48" r="4" fill="#9E2A2B"/>
      <circle cx="160" cy="52" r="4" fill="#9E2A2B"/>
      <circle cx="198" cy="48" r="4" fill="#9E2A2B"/>
      <rect x="28" y="102" width="34" height="44" fill="#1A1917" stroke="#F4ECD8" stroke-width="1"/>
      <rect x="255" y="94" width="38" height="52" fill="#1A1917" stroke="#F4ECD8" stroke-width="1"/>
      <circle cx="48" cy="24" r="2" fill="#F4ECD8"/>
      <circle cx="272" cy="28" r="2" fill="#F4ECD8"/>
      <circle cx="240" cy="18" r="1.5" fill="#F4ECD8"/>
    `,
  };

  function render(key, height = 142) {
    return frame(raw[key] || raw.press, height);
  }

  return { render };
})();
