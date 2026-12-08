/* ==========================================================================
   Manager Soccer Cards — Retro Sticker Portraits & Fictional Club Crests
   ========================================================================== */

(function (global) {
  'use strict';

  let uidCounter = 1;

  function nextUid(prefix) {
    uidCounter += 1;
    return `${prefix}-${uidCounter}`;
  }

  function renderCrestSVG(club) {
    const c1 = club.primary || '#1b5e38';
    const c2 = club.secondary || '#f2ca63';
    const c3 = club.accent || '#ffffff';
    const abbr = club.abbr || 'MSC';
    const pattern = club.pattern || 'stripes';
    const shape = club.shape || 'shield';
    const clipId = nextUid('crest-clip');

    let shapePath = 'M50 6 L88 18 V50 C88 73 70 88 50 95 C30 88 12 73 12 50 V18 Z';
    if (shape === 'classic') {
      shapePath = 'M16 12 H84 V52 C84 74 68 89 50 95 C32 89 16 74 16 52 Z';
    } else if (shape === 'round') {
      shapePath = 'M50 7 A43 43 0 1 1 49.9 7 Z';
    } else if (shape === 'diamond') {
      shapePath = 'M50 6 L90 50 L50 94 L10 50 Z';
    }

    let patternMarkup = '';
    if (pattern === 'stripes') {
      patternMarkup = `
        <rect x="0" y="0" width="100" height="100" fill="${c1}" />
        <rect x="20" y="0" width="15" height="100" fill="${c2}" />
        <rect x="50" y="0" width="15" height="100" fill="${c2}" />
        <rect x="80" y="0" width="15" height="100" fill="${c2}" />
      `;
    } else if (pattern === 'hoops') {
      patternMarkup = `
        <rect x="0" y="0" width="100" height="100" fill="${c1}" />
        <rect x="0" y="22" width="100" height="14" fill="${c2}" />
        <rect x="0" y="50" width="100" height="14" fill="${c2}" />
        <rect x="0" y="76" width="100" height="14" fill="${c2}" />
      `;
    } else if (pattern === 'sash') {
      patternMarkup = `
        <rect x="0" y="0" width="100" height="100" fill="${c1}" />
        <polygon points="0,78 78,0 100,0 100,22 22,100 0,100" fill="${c2}" />
      `;
    } else if (pattern === 'halved') {
      patternMarkup = `
        <rect x="0" y="0" width="50" height="100" fill="${c1}" />
        <rect x="50" y="0" width="50" height="100" fill="${c2}" />
      `;
    } else if (pattern === 'chevron') {
      patternMarkup = `
        <rect x="0" y="0" width="100" height="100" fill="${c1}" />
        <polygon points="0,28 50,58 100,28 100,48 50,78 0,48" fill="${c2}" />
      `;
    } else {
      patternMarkup = `
        <rect x="0" y="0" width="100" height="100" fill="${c1}" />
        <rect x="41" y="0" width="18" height="100" fill="${c2}" />
        <rect x="0" y="38" width="100" height="18" fill="${c2}" />
      `;
    }

    const starsCount = club.stars || 1;
    let starsMarkup = '';
    for (let i = 0; i < starsCount; i++) {
      const cx = 50 + (i - (starsCount - 1) / 2) * 14;
      starsMarkup += `<polygon points="${cx},15 ${cx + 2.3},20 ${cx + 7.5},20.5 ${cx + 3.6},24 ${cx + 4.7},29 ${cx},26.3 ${cx - 4.7},29 ${cx - 3.6},24 ${cx - 7.5},20.5 ${cx - 2.3},20" fill="#f5cf5b" stroke="#221c16" stroke-width="1"/>`;
    }

    return `
      <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Escudo ${club.name}">
        <defs>
          <clipPath id="${clipId}">
            <path d="${shapePath}" />
          </clipPath>
        </defs>
        <g clip-path="url(#${clipId})">
          ${patternMarkup}
          <rect x="14" y="42" width="72" height="22" rx="4" fill="#181512" fill-opacity="0.86" stroke="${c3}" stroke-width="1.5" />
        </g>
        <path d="${shapePath}" fill="none" stroke="#1e1812" stroke-width="4.5" />
        <path d="${shapePath}" fill="none" stroke="${c3}" stroke-width="1.6" />
        ${starsMarkup}
        <text x="50" y="58" text-anchor="middle" font-family="Impact, Arial Narrow, sans-serif" font-size="16" letter-spacing="1.2" fill="#fffdf6">${abbr}</text>
      </svg>
    `;
  }

  const PORTRAIT_PRESETS = {
    youth_striker: {
      skin: '#c98a5b', hair: '#1d1815', hairStyle: 'curly', mood: 'grin', facial: 'none', role: 'player', num: '19'
    },
    veteran_striker: {
      skin: '#dca97e', hair: '#5b5550', hairStyle: 'parted', mood: 'stern', facial: 'mustache', role: 'player', num: '9'
    },
    director: {
      skin: '#e5b994', hair: '#8d8882', hairStyle: 'bald_sides', mood: 'stern', facial: 'glasses', role: 'suit', num: ''
    },
    captain: {
      skin: '#8a5536', hair: '#171412', hairStyle: 'buzz', mood: 'fierce', facial: 'goatee', role: 'player', num: '4'
    },
    goalkeeper: {
      skin: '#d39a6d', hair: '#3b2618', hairStyle: 'headband', mood: 'focused', facial: 'stubble', role: 'gk', num: '1'
    },
    supporter: {
      skin: '#b8764b', hair: '#211915', hairStyle: 'mullet', mood: 'shout', facial: 'mustache', role: 'fan', num: ''
    },
    treasurer: {
      skin: '#e2b793', hair: '#2d2520', hairStyle: 'parted', mood: 'worried', facial: 'glasses', role: 'suit', num: ''
    },
    doctor: {
      skin: '#9d6442', hair: '#221c18', hairStyle: 'buzz', mood: 'focused', facial: 'none', role: 'medic', num: ''
    },
    midfielder: {
      skin: '#dfaf85', hair: '#4d311d', hairStyle: 'spiky', mood: 'focused', facial: 'none', role: 'player', num: '10'
    },
    coach_assistant: {
      skin: '#c4895d', hair: '#3c342e', hairStyle: 'parted', mood: 'focused', facial: 'mustache', role: 'tracksuit', num: ''
    }
  };

  function renderPortraitSVG(presetKey, club) {
    const p = PORTRAIT_PRESETS[presetKey] || PORTRAIT_PRESETS.captain;
    const c1 = (club && club.primary) || '#1b5e38';
    const c2 = (club && club.secondary) || '#f2ca63';
    const patId = nextUid('halftone');

    let outfitMarkup = '';
    if (p.role === 'suit') {
      outfitMarkup = `
        <path d="M18 140 L26 98 Q60 88 94 98 L102 140 Z" fill="#2c333b" stroke="#1d1814" stroke-width="2.5"/>
        <polygon points="48,96 60,126 72,96" fill="#fcf8ee" stroke="#1d1814" stroke-width="1.5"/>
        <polygon points="56,100 64,100 62,130 58,130" fill="${c1}" />
      `;
    } else if (p.role === 'medic') {
      outfitMarkup = `
        <path d="M18 140 L26 98 Q60 88 94 98 L102 140 Z" fill="#faf7ef" stroke="#1d1814" stroke-width="2.5"/>
        <rect x="74" y="109" width="12" height="4" fill="#b82925"/>
        <rect x="78" y="105" width="4" height="12" fill="#b82925"/>
      `;
    } else if (p.role === 'fan') {
      outfitMarkup = `
        <path d="M16 140 L25 98 Q60 90 95 98 L104 140 Z" fill="${c1}" stroke="#1d1814" stroke-width="2.5"/>
        <path d="M32 95 Q60 112 88 95 L84 114 Q60 124 36 114 Z" fill="${c2}" stroke="#1d1814" stroke-width="2"/>
      `;
    } else if (p.role === 'tracksuit') {
      outfitMarkup = `
        <path d="M16 140 L25 97 Q60 88 95 97 L104 140 Z" fill="#224531" stroke="#1d1814" stroke-width="2.5"/>
        <line x1="60" y1="94" x2="60" y2="140" stroke="#f2ca63" stroke-width="2.5"/>
      `;
    } else {
      const shirtColor = p.role === 'gk' ? '#d9822b' : c1;
      const trimColor = p.role === 'gk' ? '#1e1812' : c2;
      outfitMarkup = `
        <path d="M16 140 L25 97 Q60 88 95 97 L104 140 Z" fill="${shirtColor}" stroke="#1d1814" stroke-width="2.5"/>
        <rect x="44" y="93" width="32" height="47" fill="${trimColor}" fill-opacity="0.28" />
        <path d="M44 95 Q60 107 76 95" fill="none" stroke="${trimColor}" stroke-width="4" />
        ${p.num ? `<text x="86" y="128" font-family="Impact, sans-serif" font-size="16" fill="#fffdf6" stroke="#1d1814" stroke-width="0.8">${p.num}</text>` : ''}
      `;
    }

    let hairBack = '';
    let hairFront = '';
    if (p.hairStyle === 'curly') {
      hairBack = `<circle cx="36" cy="48" r="14" fill="${p.hair}"/><circle cx="84" cy="48" r="14" fill="${p.hair}"/><circle cx="60" cy="30" r="20" fill="${p.hair}"/>`;
      hairFront = `<path d="M35 46 Q46 31 60 35 Q74 31 85 46 Q74 39 60 41 Q46 39 35 46 Z" fill="${p.hair}"/>`;
    } else if (p.hairStyle === 'mullet') {
      hairBack = `<path d="M32 54 L26 92 L42 92 L40 60 Z M88 54 L94 92 L78 92 L80 60 Z" fill="${p.hair}" stroke="#1d1814" stroke-width="1.5"/>`;
      hairFront = `<path d="M34 50 Q38 25 62 26 Q84 26 86 50 Q73 39 60 40 Q46 39 34 50 Z" fill="${p.hair}"/>`;
    } else if (p.hairStyle === 'parted') {
      hairFront = `<path d="M35 50 Q37 25 62 26 Q86 27 85 50 Q70 36 52 38 Q42 40 35 50 Z" fill="${p.hair}" stroke="#1d1814" stroke-width="1.5"/>`;
    } else if (p.hairStyle === 'bald_sides') {
      hairFront = `<path d="M33 50 Q36 42 40 46 L40 60 L34 60 Z M87 50 Q84 42 80 46 L80 60 L86 60 Z" fill="${p.hair}"/>`;
    } else if (p.hairStyle === 'headband') {
      hairFront = `
        <path d="M35 48 Q40 25 60 25 Q80 25 85 48 Z" fill="${p.hair}"/>
        <rect x="35" y="42" width="50" height="7" rx="2" fill="${c2}" stroke="#1d1814" stroke-width="1.5"/>
      `;
    } else if (p.hairStyle === 'spiky') {
      hairFront = `<polygon points="35,48 40,26 50,35 60,21 70,35 80,26 85,48 72,40 60,42 48,40" fill="${p.hair}" stroke="#1d1814" stroke-width="1.5"/>`;
    } else {
      hairFront = `<path d="M37 46 Q42 29 60 29 Q78 29 83 46 Q72 38 60 38 Q48 38 37 46 Z" fill="${p.hair}"/>`;
    }

    let browMarkup = `<path d="M44 55 Q50 53 55 55 M65 55 Q70 53 76 55" fill="none" stroke="#1d1814" stroke-width="2.2" stroke-linecap="round"/>`;
    if (p.mood === 'stern' || p.mood === 'fierce') {
      browMarkup = `<path d="M43 53 L55 57 M77 53 L65 57" fill="none" stroke="#1d1814" stroke-width="2.5" stroke-linecap="round"/>`;
    } else if (p.mood === 'worried') {
      browMarkup = `<path d="M43 57 L55 53 M77 57 L65 53" fill="none" stroke="#1d1814" stroke-width="2.2" stroke-linecap="round"/>`;
    }

    let mouthMarkup = `<path d="M52 77 Q60 80 68 77" fill="none" stroke="#1d1814" stroke-width="2.2" stroke-linecap="round"/>`;
    if (p.mood === 'grin') {
      mouthMarkup = `<path d="M49 75 Q60 85 71 75 Z" fill="#fffdf6" stroke="#1d1814" stroke-width="1.8"/>`;
    } else if (p.mood === 'shout') {
      mouthMarkup = `<ellipse cx="60" cy="78" rx="7" ry="5" fill="#4b1a18" stroke="#1d1814" stroke-width="1.8"/>`;
    } else if (p.mood === 'stern') {
      mouthMarkup = `<line x1="52" y1="78" x2="68" y2="78" stroke="#1d1814" stroke-width="2.3" stroke-linecap="round"/>`;
    }

    let facialMarkup = '';
    if (p.facial === 'mustache') {
      facialMarkup = `<path d="M48 73 Q54 69 60 72 Q66 69 72 73 Q65 76 60 74 Q55 76 48 73 Z" fill="${p.hair}"/>`;
    } else if (p.facial === 'goatee') {
      facialMarkup = `<path d="M51 74 Q60 70 69 74 L65 88 Q60 91 55 88 Z" fill="${p.hair}" fill-opacity="0.88"/>`;
    } else if (p.facial === 'glasses') {
      facialMarkup = `
        <rect x="41" y="57" width="16" height="11" rx="2.5" fill="none" stroke="#1d1814" stroke-width="2"/>
        <rect x="63" y="57" width="16" height="11" rx="2.5" fill="none" stroke="#1d1814" stroke-width="2"/>
        <line x1="57" y1="62" x2="63" y2="62" stroke="#1d1814" stroke-width="2"/>
      `;
    } else if (p.facial === 'stubble') {
      facialMarkup = `<path d="M42 71 Q44 88 60 90 Q76 88 78 71" fill="none" stroke="#1d1814" stroke-opacity="0.22" stroke-width="4" stroke-dasharray="1 3"/>`;
    }

    return `
      <svg viewBox="0 0 120 140" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="${patId}" width="8" height="8" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1.1" fill="${c1}" fill-opacity="0.16" />
          </pattern>
        </defs>
        <rect width="120" height="140" fill="#efe2c2" />
        <rect width="120" height="140" fill="url(#${patId})" />
        <circle cx="60" cy="64" r="46" fill="#fff8e3" fill-opacity="0.72" stroke="${c2}" stroke-width="2.5" />
        ${hairBack}
        ${outfitMarkup}
        <!-- Neck & Head -->
        <rect x="52" y="80" width="16" height="18" rx="4" fill="${p.skin}" stroke="#1d1814" stroke-width="2"/>
        <circle cx="37" cy="64" r="5.5" fill="${p.skin}" stroke="#1d1814" stroke-width="2"/>
        <circle cx="83" cy="64" r="5.5" fill="${p.skin}" stroke="#1d1814" stroke-width="2"/>
        <path d="M38 48 C38 30 82 30 82 48 L81 69 C81 82 71 89 60 89 C49 89 39 82 39 69 Z" fill="${p.skin}" stroke="#1d1814" stroke-width="2.2"/>
        ${hairFront}
        ${browMarkup}
        <circle cx="49" cy="62" r="2.3" fill="#1d1814"/>
        <circle cx="71" cy="62" r="2.3" fill="#1d1814"/>
        <path d="M60 60 L58 70 L62 71" fill="none" stroke="#1d1814" stroke-width="1.8" stroke-linecap="round"/>
        ${mouthMarkup}
        ${facialMarkup}
      </svg>
    `;
  }

  global.MSC_Art = {
    renderCrestSVG,
    renderPortraitSVG
  };
})(window);

