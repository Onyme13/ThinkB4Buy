// Régénérer les images : npm install --no-save sharp@0.33.5 && node scripts/generate-assets.js assets
// Génère les icônes et images de démarrage de ThinkB4Buy à partir d'un SVG.
// Usage : node generate.js <dossier assets du projet>
const sharp = require('sharp');
const path = require('path');

const out = process.argv[2];
if (!out) throw new Error('Usage: node generate.js <assets dir>');

const GREEN = '#2F7D5B';
const GREEN_DARK_MODE = '#5DB88A';

/**
 * Sac de courses (corps + anse) avec un sablier découpé (transparent).
 * Dessiné dans un carré 1024 ; `scale` réduit autour du centre (zone de sécurité Android).
 */
function bag({ color, scale = 1, background }) {
  return `
<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
  <defs>
    <mask id="cut">
      <rect width="1024" height="1024" fill="white"/>
      <!-- sablier : barres + deux triangles -->
      <rect x="440" y="488" width="144" height="22" rx="11" fill="black"/>
      <rect x="440" y="694" width="144" height="22" rx="11" fill="black"/>
      <path d="M458 518 H566 L524 600 L566 686 H458 L500 600 Z" fill="black"/>
    </mask>
  </defs>
  ${background ? `<rect width="1024" height="1024" fill="${background}"/>` : ''}
  <g transform="translate(512 512) scale(${scale}) translate(-512 -520)">
    <g mask="url(#cut)">
      <!-- anse -->
      <path d="M402 408 V352 a110 110 0 0 1 220 0 V408" fill="none" stroke="${color}" stroke-width="46" stroke-linecap="round"/>
      <!-- corps -->
      <path d="M300 410 Q300 380 330 380 H694 Q724 380 724 410 L700 772 Q698 812 658 812 H366 Q326 812 324 772 Z" fill="${color}"/>
    </g>
  </g>
</svg>`;
}

async function png(svg, file, size) {
  await sharp(Buffer.from(svg)).resize(size, size).png().toFile(path.join(out, file));
  console.log('✔', file, `${size}x${size}`);
}

(async () => {
  // Icône principale (iOS / générique) : carré plein, pas de transparence.
  await png(bag({ color: '#FFFFFF', background: GREEN, scale: 0.92 }), 'icon.png', 1024);
  // Android adaptatif : premier plan transparent, contenu dans la zone de sécurité (~66 %).
  await png(bag({ color: '#FFFFFF', scale: 0.74 }), 'android-icon-foreground.png', 1024);
  await png(
    `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024"><rect width="1024" height="1024" fill="${GREEN}"/></svg>`,
    'android-icon-background.png',
    1024,
  );
  // Icône thématique Android 13+ : seule la transparence compte.
  await png(bag({ color: '#FFFFFF', scale: 0.74 }), 'android-icon-monochrome.png', 1024);
  // Écran de démarrage : image transparente, fond défini dans app.json.
  await png(bag({ color: GREEN, scale: 0.9 }), 'splash-icon.png', 1024);
  await png(bag({ color: GREEN_DARK_MODE, scale: 0.9 }), 'splash-icon-dark.png', 1024);
  // Icône de notification : 96x96, tout blanc sur transparent.
  await png(bag({ color: '#FFFFFF', scale: 1.05 }), 'notification-icon.png', 96);
  // Favicon web.
  await png(bag({ color: '#FFFFFF', background: GREEN, scale: 0.92 }), 'favicon.png', 48);
})();
