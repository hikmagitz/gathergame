// Every drawing is a constant SVG string on a 120 x 120 grid, keyed by role letter
// (plus "m" for the mix and "q" for the word game).
const eyes = (y = 62, c = '#2b0716')=>`<circle cx="48" cy="${y}" r="4" fill="${c}"/><circle cx="72" cy="${y}" r="4" fill="${c}"/>`;
const bust = (coat: string, skin: string)=>`<path d="M12 120c2-24 20-32 48-32s46 8 48 32z" fill="${coat}"/><path d="M60 88c28 0 46 8 48 32H78z" fill="#0002"/><path d="M50 78h20v14c-4 6-16 6-20 0z" fill="${skin}"/><path d="M36 52c0-20 10-28 24-28s24 8 24 28-10 34-24 34-24-14-24-34z" fill="${skin}"/><path d="M70 26c10 4 14 13 14 26 0 20-10 34-24 34 10-8 16-30 10-60z" fill="#2b071622"/>`;
const smile='<path d="M52 74q8 6 16 0" fill="none" stroke="#2b0716" stroke-width="3" stroke-linecap="round"/>';
const ART: Record<string, string> = {
v:bust('#c8455a','#f0b08c')+eyes()+smile+'<path d="M32 46c0-22 12-32 28-32s28 10 28 32c-16-8-40-8-56 0z" fill="#7d1636"/><path d="M26 48c16-12 52-12 68 0-18-4-50-4-68 0z" fill="#4e0c22"/>',
c:bust('#ffb59f','#d98f6c')+eyes()+smile+'<path d="M34 50c-2-24 12-34 26-34s30 8 26 34c-6-14-14-18-26-18s-22 6-26 18z" fill="#4e0c22"/>',
u:bust('#4e0c22','#f0b08c')+'<path d="M22 44h76c4 0 4 8 0 8H22c-4 0-4-8 0-8z" fill="#2b0716"/><path d="M34 44l5-26c10 6 32 6 42 0l5 26z" fill="#4e0c22"/><path d="M35 38h50l1 7H34z" fill="#ff5238"/><rect x="38" y="56" width="19" height="13" rx="5" fill="#2b0716"/><rect x="63" y="56" width="19" height="13" rx="5" fill="#2b0716"/><path d="M57 60h6M42 60l5 0M67 60h5" stroke="#ffe6d2" stroke-width="2"/><path d="M52 77h16" stroke="#2b0716" stroke-width="3" stroke-linecap="round"/><path d="M34 120l10-32 16 18 16-18 10 32z" fill="#2b0716"/>',
w:bust('#fff','#fff')+'<path d="M24 38h72c4 0 4 8 0 8H24c-4 0-4-8 0-8z" fill="#ffe6d2" stroke="#2b0716" stroke-width="2"/><rect x="38" y="4" width="44" height="34" rx="3" fill="#fff" stroke="#2b0716" stroke-width="2"/><rect x="39" y="28" width="42" height="9" fill="#2b0716"/><path d="M52 58q8-8 10 0t-4 12" fill="none" stroke="#2b0716" stroke-width="4" stroke-linecap="round"/><circle cx="58" cy="78" r="3" fill="#2b0716"/><path d="M46 96l14 7 14-7v16l-14-7-14 7z" fill="#ff5238"/>',
g:'<path d="M10 120c2-26 20-36 50-36s48 10 50 36z" fill="#4e0c22"/><path d="M26 6l26 24-22 24zM94 6L68 30l22 24z" fill="#6b4a52"/><path d="M32 17l13 13-11 12zM88 17L75 30l11 12z" fill="#ff8f7a"/><path d="M24 54c4-22 18-30 36-30s32 8 36 30l10 10-14 2 4 12-14-2c-6 14-12 22-22 22s-16-8-22-22l-14 2 4-12-14-2z" fill="#8a656c"/><path d="M60 24c18 0 32 8 36 30l10 10-14 2 4 12-14-2c-6 14-12 22-22 22 10-16 12-44 0-74z" fill="#6b4a52"/><path d="M44 66c4-6 28-6 32 0 0 16-6 27-16 27s-16-11-16-27z" fill="#ffe6d2"/><path d="M52 65h16l-8 10z" fill="#2b0716"/><path d="M60 75v5M50 82q10 8 20 0" stroke="#2b0716" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M53 84l3 7 3-5zM67 84l-3 7-3-5z" fill="#fff"/><path d="M38 50l14 6-10 5zM82 50l-14 6 10 5z" fill="#ff5238"/>',
s:bust('#a92a4c','#d98f6c')+eyes(64)+smile+'<path d="M28 62c-4-34 14-48 32-48s36 14 32 48c-8-16-16-22-32-22S36 46 28 62z" fill="#ff5238"/><path d="M46 28q14-12 28 0-14 12-28 0z" fill="#ffe6d2"/><circle cx="60" cy="28" r="5" fill="#2b0716"/><circle cx="60" cy="108" r="13" fill="#ffd0c0"/><circle cx="56" cy="104" r="4" fill="#fff"/>',
x:bust('#2b0716','#f0b08c')+'<path d="M34 50c-8 20-8 34-12 44h16c4-14 2-28 2-44zM86 50c8 20 8 34 12 44H82c-4-14-2-28-2-44z" fill="#ff5238"/>'+eyes()+smile+'<path d="M16 48c20-10 68-10 88 0-24 6-64 6-88 0z" fill="#2b0716"/><path d="M34 44C40 28 50 10 78 2c-8 10-4 18 8 42-16-4-36-4-52 0z" fill="#4e0c22"/><path d="M36 38c16-4 32-4 47 0l3 6c-16-4-36-4-52 0z" fill="#ff8f7a"/>',
h:bust('#8b3a2a','#f0b08c')+eyes()+'<path d="M44 72c8-6 24-6 32 0-2 10-8 14-16 14s-14-4-16-14z" fill="#8b3a2a"/><path d="M20 46c10-6 70-8 82-2-12 8-68 10-82 2z" fill="#4e0c22"/><path d="M34 43c2-18 10-26 22-22 8-6 26 0 30 21-16-3-38-3-52 1z" fill="#7d1636"/><path d="M80 34c0-16 8-26 20-30 0 16-6 26-16 34z" fill="#ff5238"/>',
p:bust('#b98b79','#f0b08c')+eyes()+smile+'<path d="M30 60c-2-32 12-46 30-46s32 14 30 46l-8 4V48H64v18h-8V48H38v16z" fill="#ffd0c0" stroke="#2b0716" stroke-width="2"/><path d="M60 14c2-10 14-12 22-8-6 2-10 6-10 12z" fill="#ff5238"/><path d="M40 92h40v10c0 10-10 16-20 18-10-2-20-8-20-18z" fill="#ff5238" stroke="#ffe6d2" stroke-width="3"/>',
q:'<path d="M14 40C14 18 34 8 62 8s46 12 46 34-18 34-44 34c-4 0-9 0-13-1L30 92l4-22C21 64 14 54 14 40z" fill="#ffe6d2"/><path d="M62 8c28 0 46 12 46 34S90 76 64 76c20-14 24-46-2-68z" fill="#2b071618"/><circle cx="46" cy="38" r="5" fill="#2b0716"/><circle cx="76" cy="38" r="5" fill="#2b0716"/><path d="M46 50q15 18 30 0z" fill="#ff5238"/><path d="M78 88h26M82 114h18M80 88c0 14 18 12 18 26M102 88c0 14-18 12-18 26" stroke="#2b0716" stroke-width="4" fill="none" stroke-linecap="round"/>',
};
ART.m=ART.g+'<path d="M20 34h80c5 0 5 8 0 8H20c-5 0-5-8 0-8z" fill="#2b0716"/><path d="M36 35l5-24c10 5 28 5 38 0l5 24z" fill="#4e0c22"/><path d="M37 28h46l1 7H36z" fill="#ff5238"/>';
const house = (x: number, y: number, s: number, c: string, r: string)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0h70v90H0z" fill="${c}"/><path d="M46 0h24v90H46z" fill="#0003"/><path d="M-8 4L35-44 78 4z" fill="${r}"/><path d="M52-46h10v26l-10-10z" fill="${r}"/><path d="M14 18h16v20H14z" fill="#ffd0a8"/><path d="M22 18v20M14 28h16" stroke="${c}" stroke-width="3"/></g>`;
const POSTER = `<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a0d29"/><stop offset="1" stop-color="#e0492f"/></linearGradient></defs>
<path d="M0 0h800v460H0z" fill="url(#sky)"/><circle cx="600" cy="185" r="160" fill="#ffe6d2"/><circle cx="545" cy="130" r="22" fill="#f7cdb6"/><circle cx="670" cy="105" r="14" fill="#f7cdb6"/><circle cx="700" cy="200" r="26" fill="#f7cdb6"/>
<path d="M0 330C140 270 280 300 420 310s260-50 380-10v160H0z" fill="#a4243c"/>
${house(40,300,.8,'#7d1636','#5a0d29')}${house(120,285,1,'#8c1c3c','#4e0c22')}${house(330,300,.9,'#7d1636','#5a0d29')}${house(720,290,1,'#8c1c3c','#4e0c22')}
<path d="M236 372V268l28-70 28 70v104z" fill="#6a1230"/><path d="M264 198l28 70v104h-28z" fill="#4e0c22"/><circle cx="264" cy="282" r="11" fill="#ffd0a8"/>
<path d="M0 385c180-40 420-20 800 0v75H0z" fill="#4e0c22"/>
<g transform="translate(455 150) scale(2.62)">${ART.m}<g transform="rotate(-14 24 104)"><rect x="8" y="84" width="24" height="34" rx="3" fill="#ffe6d2"/><path d="M15 97q5-7 9-1t-3 9" fill="none" stroke="#ff5238" stroke-width="3" stroke-linecap="round"/><circle cx="21" cy="111" r="2" fill="#ff5238"/></g></g>
<g fill="#2b0716"><circle cx="60" cy="410" r="30"/><path d="M8 470c4-34 100-34 104 0z"/><circle cx="185" cy="418" r="28"/><path d="M136 474c4-34 94-34 98 0z"/><circle cx="305" cy="412" r="30"/><path d="M160 412c0-40 50-40 50-4zM252 470c4-34 102-34 106 0z"/><circle cx="410" cy="422" r="27"/><path d="M362 476c4-34 92-34 96 0z"/></g>`;

export function Art({ of }: { of: string }) {
  return <svg className="art" viewBox="0 0 120 120" aria-hidden="true" dangerouslySetInnerHTML={{ __html: ART[of] }} />;
}

export function Poster() {
  return (
    <svg viewBox="0 0 800 460" preserveAspectRatio="xMaxYMax slice" aria-hidden="true" dangerouslySetInnerHTML={{ __html: POSTER }} />
  );
}
