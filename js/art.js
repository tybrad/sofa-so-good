// All the drawings: Chester the couch, the pillow players, and stage props. Everything is inline SVG.
export const INK = '#1d1420';
export const COLORS = [
  { id:'tomato', c:'#ff5a45', d:'#d43a2b' }, { id:'sky', c:'#3db4f2', d:'#1f8ac9' },
  { id:'sun', c:'#ffc629', d:'#e09a00' }, { id:'lime', c:'#8fd14f', d:'#5fa324' },
  { id:'grape', c:'#a678f0', d:'#7a49cc' }, { id:'bubble', c:'#ff8ac2', d:'#e0559b' },
  { id:'pumpkin', c:'#ff9440', d:'#d96a14' }, { id:'mint', c:'#5fe0c0', d:'#2bb394' },
  { id:'cocoa', c:'#b97a4a', d:'#8a5228' }, { id:'snow', c:'#fff6e4', d:'#e2cfa8' }, { id:'cloud', c:'#b9cbe8', d:'#8aa3cc' }, { id:'royal', c:'#5470e8', d:'#3650bd' },
  { id:'sea', c:'#22b3c4', d:'#0f8494' }, { id:'olive', c:'#c3c13a', d:'#94921d' }, { id:'ghost', c:'#dcd3ff', d:'#b3a4ee' }, { id:'toast', c:'#f2b872', d:'#c9853a' },
];
const SHAPES = [
  // square with pinched corners, round, heart, star, bolster, triangle, flower, cat
  'M28 34 Q14 14 38 24 Q100 34 162 24 Q186 14 172 34 Q162 100 172 166 Q186 186 162 176 Q100 166 38 176 Q14 186 28 166 Q38 100 28 34Z',
  'M100 16 C152 16 186 52 186 100 C186 150 150 184 100 184 C50 184 14 150 14 100 C14 52 48 16 100 16Z',
  'M100 180 C40 142 10 108 14 66 C18 28 72 14 100 52 C128 14 182 28 186 66 C190 108 160 142 100 180Z',
  'M100 12 Q112 14 120 42 Q126 62 148 62 Q190 62 188 76 Q184 90 160 106 Q144 118 152 140 Q164 176 152 182 Q140 188 116 166 Q100 154 84 166 Q60 188 48 182 Q36 176 48 140 Q56 118 40 106 Q16 90 12 76 Q10 62 52 62 Q74 62 80 42 Q88 14 100 12Z',
  'M34 58 Q18 46 24 40 Q34 32 46 46 Q100 38 154 46 Q166 32 176 40 Q182 46 166 58 Q180 100 166 142 Q182 154 176 160 Q166 168 154 154 Q100 162 46 154 Q34 168 24 160 Q18 154 34 142 Q20 100 34 58Z',
  'M100 14 Q114 12 128 40 L180 144 Q196 176 164 178 Q100 184 36 178 Q4 176 20 144 L72 40 Q86 12 100 14Z',
  'M100 40 C96 6 150 6 148 44 C184 32 200 80 164 94 C200 110 180 158 146 146 C150 186 98 192 100 156 C96 192 46 186 54 146 C18 158 2 110 36 94 C2 80 18 32 54 44 C50 6 104 6 100 40Z',
  'M34 24 Q46 14 72 46 Q100 38 128 46 Q154 14 166 24 Q176 40 172 84 Q188 150 150 172 Q100 188 50 172 Q12 150 28 84 Q24 40 34 24Z',
  // bear, bunny, cloud, diamond, drop, hexagon, ghost, toast
  'M44 62 C14 56 14 14 50 18 C66 18 74 28 78 36 Q100 30 122 36 C126 28 134 18 150 18 C186 14 186 56 156 62 C178 84 184 110 176 134 C166 170 136 184 100 184 C64 184 34 170 24 134 C16 110 22 84 44 62Z',
  'M66 70 C44 40 44 2 64 4 C86 6 90 40 92 60 H108 C110 40 114 6 136 4 C156 2 156 40 134 70 C168 84 180 108 176 134 C170 170 138 186 100 186 C62 186 30 170 24 134 C20 108 32 84 66 70Z',
  'M50 170 C4 172 0 112 34 104 C22 56 76 34 98 58 C120 22 178 44 168 98 C206 106 200 168 152 170 Q100 178 50 170Z',
  'M100 8 Q110 8 120 18 L182 86 Q194 100 182 114 L120 182 Q100 200 80 182 L18 114 Q6 100 18 86 L80 18 Q90 8 100 8Z',
  'M100 8 C108 8 112 20 122 38 C146 72 176 94 176 128 C176 164 142 186 100 186 C58 186 24 164 24 128 C24 94 54 72 78 38 C88 20 92 8 100 8Z',
  'M62 20 H138 Q148 20 154 30 L188 90 Q194 100 188 110 L154 170 Q148 180 138 180 H62 Q52 180 46 170 L12 110 Q6 100 12 90 L46 30 Q52 20 62 20Z',
  'M100 14 C152 14 176 50 176 96 V172 Q176 186 160 178 L146 168 L128 182 Q120 188 112 182 L100 170 L88 182 Q80 188 72 182 L54 168 L40 178 Q24 186 24 172 V96 C24 50 48 14 100 14Z',
  'M42 86 C4 74 12 18 64 20 H136 C188 18 196 74 158 86 V166 Q158 184 140 184 H60 Q42 184 42 166Z',
];
const FACES = [
  `<g class="eyes"><circle cx="74" cy="96" r="9"/><circle cx="126" cy="96" r="9"/></g><path class="mouth" d="M78 120 Q100 142 122 120" fill="none" stroke-width="7"/>`,
  `<g class="eyes"><ellipse cx="76" cy="92" rx="8" ry="13"/><ellipse cx="124" cy="92" rx="8" ry="13"/></g><path class="mouth" d="M80 118 H120 Q118 142 100 142 Q82 142 80 118Z" fill="#7a1730" stroke-width="6"/>`,
  `<g class="eyes"><path d="M62 92 Q74 78 86 92" fill="none" stroke-width="7"/><path d="M114 92 Q126 78 138 92" fill="none" stroke-width="7"/></g><path class="mouth" d="M84 112 Q100 128 116 112" fill="none" stroke-width="7"/>`,
  `<g class="eyes"><circle cx="78" cy="96" r="15" fill="#fff" stroke-width="5"/><circle cx="124" cy="96" r="15" fill="#fff" stroke-width="5"/><circle cx="82" cy="98" r="6"/><circle cx="120" cy="98" r="6"/></g><ellipse class="mouth" cx="101" cy="128" rx="8" ry="9" fill="#7a1730" stroke-width="5"/>`,
  `<g class="eyes"><path d="M60 88 H90" stroke-width="7"/><path d="M110 88 H140" stroke-width="7"/><circle cx="76" cy="95" r="7"/><circle cx="126" cy="95" r="7"/></g><path class="mouth" d="M84 124 H118" fill="none" stroke-width="7"/>`,
  `<g class="eyes"><circle cx="82" cy="106" r="8"/><circle cx="118" cy="106" r="8"/><path d="M68 90 L90 97 M132 90 L110 97" stroke-width="6"/></g><path class="mouth" d="M80 134 Q100 122 120 134" fill="none" stroke-width="7"/>`,
  `<g class="eyes"><circle cx="78" cy="92" r="9"/><path d="M112 94 Q124 82 136 94" fill="none" stroke-width="7"/></g><path class="mouth" d="M78 114 Q102 138 126 112" fill="none" stroke-width="7"/><path d="M100 126 Q104 146 116 140 Q120 132 114 121" fill="#ff6d8d" stroke-width="5"/>`,
  `<g class="eyes"><ellipse cx="74" cy="98" rx="7" ry="11"/><ellipse cx="126" cy="98" rx="7" ry="11"/></g><path class="mouth" d="M84 120 Q92 130 100 120 Q108 130 116 120" fill="none" stroke-width="6"/><path d="M34 112 L54 114 M34 126 L54 122 M166 112 L146 114 M166 126 L146 122" stroke-width="4"/>`,
  `<g class="eyes"><circle cx="72" cy="100" r="8"/><circle cx="128" cy="100" r="8"/></g><ellipse cx="100" cy="116" rx="13" ry="9"/><path class="mouth" d="M100 124 V134 M82 136 Q91 146 100 134 Q109 146 118 136" fill="none" stroke-width="6"/>`,
  `<g class="eyes"><circle cx="72" cy="112" r="8"/><circle cx="128" cy="112" r="8"/></g><path class="mouth" d="M84 130 Q100 142 116 130" fill="none" stroke-width="6"/><path d="M92 137 h16 v16 h-16Z M100 138 v14" fill="#fff" stroke-width="4"/>`,
  `<g class="eyes"><path d="M56 102 Q70 114 84 102 M116 102 Q130 114 144 102" fill="none" stroke-width="7"/></g><ellipse class="mouth" cx="100" cy="132" rx="11" ry="8" fill="#7a1730" stroke-width="5"/>`,
  `<g class="eyes"><path d="M46 84 H154 V94 Q150 116 128 116 Q108 116 104 96 H96 Q92 116 72 116 Q50 116 46 94Z"/><path d="M58 92 L70 92 M116 92 L128 92" stroke="#fff" stroke-width="6"/></g><path class="mouth" d="M84 134 Q104 144 120 130" fill="none" stroke-width="7"/>`,
  `<g class="eyes"><circle cx="76" cy="116" r="9"/><circle cx="124" cy="116" r="9"/><path d="M62 96 L84 102 M138 96 L116 102" stroke-width="6"/></g><path class="mouth" d="M84 146 Q100 134 116 146" fill="none" stroke-width="7"/><path d="M134 126 q10 16 0 20 q-10 -4 0 -20" fill="#fff" stroke-width="4"/>`,
  `<g class="eyes"><circle cx="70" cy="94" r="20" fill="#fff" stroke-width="6"/><circle cx="130" cy="94" r="20" fill="#fff" stroke-width="6"/><path d="M90 94 H110" stroke-width="6"/><circle cx="72" cy="96" r="7"/><circle cx="128" cy="96" r="7"/></g><path class="mouth" d="M80 134 H120" fill="none" stroke-width="7"/>`,
  `<g class="eyes"><ellipse cx="74" cy="84" rx="11" ry="16"/><ellipse cx="126" cy="84" rx="11" ry="16"/></g><ellipse class="mouth" cx="100" cy="128" rx="16" ry="21" fill="#7a1730" stroke-width="6"/>`,
  `<g class="eyes"><circle cx="76" cy="90" r="9"/><circle cx="124" cy="90" r="9"/></g><path class="mouth" d="M68 114 H132 Q130 150 100 150 Q70 150 68 114Z" fill="#fff" stroke-width="6"/><path d="M70 130 H130 M88 115 V146 M112 115 V146" stroke-width="4"/>`,
];
export const LOOKS = 16;
// The audience: crumbs who live between the cushions
const CR = [['#e8b04a', '#b97a1e', 'M40 60 Q36 40 60 42 Q100 34 142 40 Q164 40 160 62 Q168 100 160 140 Q164 162 140 160 Q100 168 60 160 Q36 162 40 140 Q32 100 40 60Z', '<g fill="#8a5a14"><circle cx="66" cy="66" r="6"/><circle cx="134" cy="66" r="6"/><circle cx="66" cy="142" r="6"/><circle cx="134" cy="142" r="6"/></g>'],
  ['#fff3cf', '#e9c869', 'M60 154 C22 160 14 112 44 102 C26 66 66 36 92 58 C106 24 160 38 152 80 C190 88 188 140 150 142 C142 176 80 184 60 154Z', ''],
  ['#8a5aa8', '#5d3878', 'M52 60 Q74 30 112 42 Q160 46 164 92 Q172 144 128 160 Q80 176 50 142 Q26 100 52 60Z', '<path d="M60 74 Q70 62 84 62 M136 140 Q148 128 148 114" stroke="#fff" stroke-width="6" fill="none" opacity=".45" stroke-linecap="round"/>'],
  ['#c98548', '#8f5524', 'M100 28 C146 28 174 60 172 102 C170 148 140 174 98 172 C54 170 26 142 28 98 C30 54 58 28 100 28Z', '<g fill="#4a2814"><ellipse cx="66" cy="62" rx="11" ry="8"/><ellipse cx="136" cy="70" rx="10" ry="8"/><ellipse cx="54" cy="128" rx="9" ry="7"/><ellipse cx="140" cy="142" rx="11" ry="8"/></g>'],
  ['#ff9b6a', '#d9652f', 'M34 146 Q26 128 42 108 L86 46 Q100 28 114 46 L160 110 Q174 130 164 146 Q152 164 100 164 Q46 164 34 146Z', '<path d="M100 60 L86 82 M118 74 L108 90" stroke="#d9652f" stroke-width="7" stroke-linecap="round"/>'],
  ['#9ddb6b', '#64a531', 'M100 32 Q150 32 162 82 Q174 142 126 162 Q74 176 44 138 Q22 92 52 54 Q72 32 100 32Z', '<path d="M100 32 q-4 -22 14 -24" stroke="#4f8a26" stroke-width="9" fill="none" stroke-linecap="round"/>']];
const CF = ['<circle cx="80" cy="96" r="8"/><circle cx="122" cy="96" r="8"/><path d="M84 118 Q101 134 118 118" fill="none" stroke-width="7"/>', '<circle cx="82" cy="94" r="8"/><circle cx="120" cy="94" r="8"/><ellipse cx="101" cy="122" rx="9" ry="11" fill="#7a1730" stroke-width="5"/>', '<path d="M70 96 Q80 84 90 96 M112 96 Q122 84 132 96" fill="none" stroke-width="7"/><path d="M82 114 H120 Q118 134 101 134 Q84 134 82 114Z" fill="#7a1730" stroke-width="5"/>'];
export function crumb(i = 0) { const c = CR[i % 6]; return `<svg class="pillow crumb" viewBox="0 0 200 200" aria-hidden="true"><path d="${c[2]}" fill="${c[0]}" stroke="${INK}" stroke-width="9" stroke-linejoin="round"/><path d="M52 146 Q100 172 150 140" stroke="${c[1]}" stroke-width="12" stroke-linecap="round" fill="none" opacity=".7"/>${c[3]}<g fill="${INK}" stroke="${INK}" stroke-linecap="round" stroke-linejoin="round">${CF[(i / 6 | 0) % 3]}</g></svg>`; }
export function pillow(look, extra = '') {
  const col = COLORS[look % 16];
  return `<svg class="pillow" viewBox="0 0 200 200" aria-hidden="true"><path class="pb" d="${SHAPES[look % 16]}" fill="${col.c}" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/>
  <clipPath id="pc${look}"><path d="${SHAPES[look % 16]}"/></clipPath><g clip-path="url(#pc${look})"><path d="M0 150 Q100 190 200 140 V200 H0Z" fill="${col.d}" opacity=".55"/><path d="M40 44 Q70 30 100 34" stroke="#fff" stroke-width="9" stroke-linecap="round" fill="none" opacity=".55"/></g>
  <g class="face" fill="${INK}" stroke="${INK}" stroke-linecap="round" stroke-linejoin="round">${FACES[look % 16]}</g>${extra}</svg>`;
}

const HATS = {
  none: '',
  dunce: `<g transform="translate(600 22) rotate(5)"><path d="M-62 40 L6 -168 L72 40 Q4 66 -62 40Z" fill="#fff3d8" stroke="${INK}" stroke-width="10" stroke-linejoin="round"/><text x="4" y="22" font-family="Titan One" font-size="78" text-anchor="middle" fill="#e6362a">?</text><circle cx="6" cy="-172" r="18" fill="#ffc629" stroke="${INK}" stroke-width="8"/></g>`,
  safari: `<g transform="translate(600 40)"><path d="M-190 26 Q-150 -14 -104 -10 Q-96 -112 0 -116 Q96 -112 104 -10 Q150 -14 190 26 Q0 62 -190 26Z" fill="#e3c184" stroke="${INK}" stroke-width="10" stroke-linejoin="round"/><path d="M-106 -14 Q0 14 106 -14 L108 -42 Q0 -12 -106 -42Z" fill="#7c4a2a" stroke="${INK}" stroke-width="7"/><circle cx="0" cy="-116" r="10" fill="#7c4a2a" stroke="${INK}" stroke-width="6"/></g>`,
  wig: `<g transform="translate(600 30)" fill="#f7f2e6" stroke="${INK}" stroke-width="9"><path d="M-262 210 Q-330 -100 0 -112 Q330 -100 262 210 L176 210 Q214 34 0 28 Q-214 34 -176 210Z" stroke-linejoin="round"/>${[-1,1].map(s=>[40,96,152,208].map((y,i)=>`<ellipse cx="${s*(222+i*2)}" cy="${y}" rx="54" ry="28"/>`).join('')).join('')}${[[-150,-26],[-92,-58],[-30,-74],[30,-74],[92,-58],[150,-26]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="36" ry="24"/>`).join('')}${[-100,-34,34,100].map(x=>`<ellipse cx="${x}" cy="${-14+Math.abs(x)/9}" rx="33" ry="18"/>`).join('')}</g>`,
  phones: `<g transform="translate(600 60)"><path d="M-300 130 Q-300 -122 0 -126 Q300 -122 300 130" fill="none" stroke="${INK}" stroke-width="50"/><path d="M-300 130 Q-300 -122 0 -126 Q300 -122 300 130" fill="none" stroke="#ff4fa0" stroke-width="28"/><rect x="-354" y="84" width="96" height="164" rx="42" fill="#ffd93b" stroke="${INK}" stroke-width="11"/><rect x="258" y="84" width="96" height="164" rx="42" fill="#ffd93b" stroke="${INK}" stroke-width="11"/></g>`,
};
// Chester. The seat front is his lower jaw: .jaw slides down as he speaks.
export function chester(hat = 'none') {
  const tuft = [[330,150],[870,150],[250,250],[950,250],[470,96],[730,96]].map(([x,y]) => `<g transform="translate(${x} ${y})"><path d="M-34 -22 L0 0 L34 -22 M-34 26 L0 0 L34 26" stroke="#0f6f67" stroke-width="6" fill="none" stroke-linecap="round"/><circle r="9" fill="#0f6f67" stroke="${INK}" stroke-width="4"/></g>`).join('');
  return `<svg class="chester" viewBox="0 -190 1200 900" aria-hidden="true">
  <ellipse class="shadow" cx="600" cy="672" rx="560" ry="30" fill="#000" opacity=".28"/>
  <g class="feet" fill="#8a5228" stroke="${INK}" stroke-width="9"><path d="M140 600 h70 l-14 70 h-40Z"/><path d="M990 600 h70 l-16 70 h-40Z"/></g>
  <g class="body">
    <path d="M150 560 V170 Q150 40 330 34 Q600 14 870 34 Q1050 40 1050 170 V560Z" fill="#1fa79a" stroke="${INK}" stroke-width="13" stroke-linejoin="round"/>
    <path d="M176 200 Q180 74 336 64 Q600 44 864 64 Q1020 74 1024 200" fill="none" stroke="#5cd6c5" stroke-width="12" stroke-linecap="round" opacity=".75"/>
    ${tuft}
    <g class="face">
      <g class="brows" stroke="${INK}" stroke-width="24" stroke-linecap="round" fill="none"><path class="browL" d="M426 142 Q480 118 532 146"/><path class="browR" d="M668 146 Q720 118 774 142"/></g>
      <g class="eyeL"><ellipse cx="482" cy="234" rx="66" ry="72" fill="#fffaf0" stroke="${INK}" stroke-width="10"/><g class="pupil"><circle cx="492" cy="244" r="27" fill="${INK}"/><circle cx="502" cy="233" r="9" fill="#fff"/></g><path class="lid" d="M408 232 Q408 154 482 154 Q556 154 556 232 Q482 200 408 232Z" fill="#178f84" stroke="${INK}" stroke-width="10" stroke-linejoin="round"/></g>
      <g class="eyeR"><ellipse cx="718" cy="234" rx="66" ry="72" fill="#fffaf0" stroke="${INK}" stroke-width="10"/><g class="pupil"><circle cx="708" cy="244" r="27" fill="${INK}"/><circle cx="718" cy="233" r="9" fill="#fff"/></g><path class="lid" d="M644 232 Q644 154 718 154 Q792 154 792 232 Q718 200 644 232Z" fill="#178f84" stroke="${INK}" stroke-width="10" stroke-linejoin="round"/></g>
      <path class="tache" d="M600 326 Q560 296 506 322 Q470 342 440 326 Q456 372 520 370 Q572 366 600 340 Q628 366 680 370 Q744 372 760 326 Q730 342 694 322 Q640 296 600 326Z" fill="#5b3420" stroke="${INK}" stroke-width="9" stroke-linejoin="round"/>
    </g>
  </g>
  <path class="throat" d="M206 392 H994 V560 H206Z" fill="#4a1023" stroke="${INK}" stroke-width="10"/>
  <ellipse class="tongue" cx="600" cy="520" rx="170" ry="62" fill="#ff6d8d" stroke="${INK}" stroke-width="9"/>
  <g class="uppers"><path d="M196 384 Q400 372 598 384 Q606 440 584 446 Q400 456 214 446 Q190 440 196 384Z" fill="#28bcae" stroke="${INK}" stroke-width="11"/><path d="M602 384 Q800 372 1004 384 Q1010 440 986 446 Q800 456 616 446 Q596 440 602 384Z" fill="#28bcae" stroke="${INK}" stroke-width="11"/></g>
  <g class="jaw"><path d="M150 452 Q600 436 1050 452 V590 Q1050 622 1018 624 H182 Q150 622 150 590Z" fill="#1a958a" stroke="${INK}" stroke-width="13" stroke-linejoin="round"/><path d="M190 482 Q600 468 1010 482" stroke="#5cd6c5" stroke-width="10" fill="none" stroke-linecap="round" opacity=".7"/>${Array.from({length:15},(_, i)=>`<path d="M${214+i*55} 604 v18" stroke="#ffc629" stroke-width="12" stroke-linecap="round"/>`).join('')}</g>
  <g class="arms"><path class="armL" d="M24 330 Q24 246 104 246 Q190 246 190 330 V596 Q190 626 160 626 H60 Q30 626 30 596Z" fill="#1fa79a" stroke="${INK}" stroke-width="13" stroke-linejoin="round"/><path class="armR" d="M1010 330 Q1010 246 1096 246 Q1176 246 1176 330 L1170 596 Q1170 626 1140 626 H1040 Q1010 626 1010 596Z" fill="#1fa79a" stroke="${INK}" stroke-width="13" stroke-linejoin="round"/>
    <g fill="none" stroke="#0f6f67" stroke-width="9" stroke-linecap="round"><path d="M107 318 m-34 0 a34 34 0 1 1 34 34 a20 20 0 1 1 -12 -36"/><path d="M1093 318 m-34 0 a34 34 0 1 1 34 34 a20 20 0 1 1 -12 -36"/></g></g>
  <g class="hat">${HATS[hat] || ''}</g></svg>`;
}
export const logo = `<svg class="logo" viewBox="0 0 1000 420" role="img" aria-label="Sofa So Good"><defs><path id="arc1" d="M60 210 Q500 70 940 210"/><path id="arc2" d="M110 372 Q500 262 890 372"/></defs>
<g font-family="Titan One" text-anchor="middle" stroke-linejoin="round"><g font-size="176"><text stroke="${INK}" stroke-width="52" fill="${INK}" transform="translate(0 12)"><textPath href="#arc1" startOffset="50%">SOFA SO</textPath></text><text fill="#fff3d8" stroke="${INK}" stroke-width="4"><textPath href="#arc1" startOffset="50%">SOFA SO</textPath></text></g><g font-size="190"><text stroke="${INK}" stroke-width="52" fill="${INK}" transform="translate(0 12)"><textPath href="#arc2" startOffset="50%">GOOD</textPath></text><text fill="#ffc629" stroke="${INK}" stroke-width="4"><textPath href="#arc2" startOffset="50%">GOOD</textPath></text></g></g></svg>`;
