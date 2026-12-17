// Icons, character sprites and the board are all local vector artwork.
const paths = {
  sound: 'M3 9h4l5-5v16l-5-5H3z M16 8q4 4 0 8 M19 5q7 7 0 14',
  muted: 'M3 9h4l5-5v16l-5-5H3z M16 9l6 6 M22 9l-6 6',
  world: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M2 12h20 M12 2q-9 10 0 20 9-10 0-20z',
  book: 'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14',
  down: 'M6 9l6 6 6-6',
  gear: 'M10 2h4l.8 3 2 .9 2.7-1.1 2 3.5-2.2 2v3.4l2.2 2-2 3.5-2.7-1.1-2 .9-.8 3h-4l-.8-3-2-.9-2.7 1.1-2-3.5 2.2-2v-3.4l-2.2-2 2-3.5 2.7 1.1 2-.9z M15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0',
  users: 'M12 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M1 20v-1a6 5 0 0 1 6-5h2a6 5 0 0 1 6 5v1 M16 5a3.5 3.5 0 0 1 0 7 M18 15q4 1 4 5',
  bot: 'M6 7h12q3 0 3 3v7q0 3-3 3H6q-3 0-3-3v-7q0-3 3-3z M12 7V3h-1 M8 12v3m8-3v3 M1 12v3m22-3v3',
  info: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M12 11v5M12 7v.4',
  eye: 'M1 12Q12-5 23 12 12 29 1 12z M15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0',
  skip: 'M3 5l8 7-8 7zM12 5l8 7-8 7z M22 5v14',
  undo: 'M9 4L3 10l6 6 M4 10h10q7 0 7 6v3',
  replay: 'M3 11a9.2 9.2 0 1 1 2 7 M3 5v6h6 M11 8v5l4 2',
  chart: 'M4 20V10h3v10zM11 20V4h3v16zM18 20v-7h3v7z',
  restart: 'M5 7a9 9 0 1 1-1.4 8 M5 2v6h6',
  check: 'M4 12l5 5L20 6', close: 'M5 5l14 14M19 5L5 19',
  external: 'M6 18L18 6M6 6h12v12',
  left:'M15 5l-7 7 7 7', right:'M9 5l7 7-7 7',
  lock: 'M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4',
  hand: 'M8 13V4a2 2 0 0 1 4 0v6-1a2 2 0 0 1 4 0v2a2 2 0 0 1 4 0v5l-3 6h-7l-7-8q-1-3 2-3z'
};
export function icon(id) {
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[id]+'"/></svg>';
}

const kitten = [
  '     xxx           xxx     ',
  '    xhhmx         xmhhx    ',
  '    xhmhmx       xmhmmx    ',
  '    xhpphmxxxxxxxmhppmx    ',
  '   xhmpppmhhhhhhhmmpppmx   ',
  '   xhmpphmhmhmhmhmhhppmx   ',
  '   xhmhhmmmsmmmsmmmmhhmx   ',
  '   xhhmmmmmmmmmmmmmmmmmx   ',
  '  xhhmmmmmmmmmmmmmmmmmmmx  ',
  '  xhmmmmmmeemmmmmeemmmmmx  ',
  '  xhmmmmmmeemmmmmeemmmmmx  ',
  ' xxmmmmmmmeemmmmmeemmmmmxx ',
  '  xmmmbbbmmmmmpmmmmmbbbmx  ',
  '  xsmmmmmmmwmmwmmwmmmmmsx  ',
  '   xsmmmmmmmwwmwwmmmmmsx   ',
  '    xssmmmmmmmmmmmmmssx    ',
  '     xxsssssssssssssx      ',
  '      xcrrrrgggrrrrcx      ',
  '     xhmssmxgygxmmmsmx     ',
  '    xhmmmmmmxxxmmmmmmmx    ',
  '    xhmmhmmsmmmsmmhmmsx    ',
  '    xsmsmmmsmmmsmmmsmsx    ',
  '     xxxxxxxxxxxxxxxxx     ',
];
export function cat(white) {
  const colors = {
    x:'#151230', h:white?'#fffdf2':'#7474a4', m:white?'#fff1d9':'#363556',
    s:white?'#d7b7bf':'#262443', p:'#fd97a5', r:white?'#608fea':'#f15d72',
    c:white?'#3554b5':'#b83854', b:white?'#ffafb0':'#e3879f',
    e:white?'#322642':'#ffe48b', w:white?'#6c424b':'#fff1cc', g:'#e29644', y:'#fff8a6'
  };
  let base = '', eyes = '';
  kitten.forEach((row,y) => [...row].forEach((v,x) => {
    if (!colors[v]) return;
    const pixel = '<rect x="'+x+'" y="'+y+'" width="1" height="1" fill="'+colors[v]+'"/>';
    if(v==='e') eyes += pixel;
    else base += pixel;
  }));
  return '<svg viewBox="0 0 27 23" shape-rendering="crispEdges" aria-hidden="true">'+base+
    '<g class="eyes">'+eyes+'</g></svg>';
}

export function gridArt(n) {
  const step = 1000/(n-1), gap = 3;
  const center = (n-1)/2;
  const stars = [gap,center,n-1-gap];
  let svg = '<svg viewBox="0 0 1000 1000" aria-hidden="true">';
  for(let i=0;i<n;i++) {
    const d = i*step;
    svg += '<path stroke="#6c391e" stroke-opacity=".82" stroke-width="2" d="M0 '+d+'h1000 M'+d+' 0v1000"/>';
    svg += '<text x="'+d+'" y="-37">'+String.fromCharCode(65+i)+'</text><text x="-41" y="'+d+'">'+(i+1)+'</text>';
  }
  for (const x of stars) for (const y of stars) {
    if (n<19 && (x===center)!==(y===center)) continue;
    svg += '<circle cx="'+(x*step)+'" cy="'+(y*step)+'" r="'+(n===19?6.5:8)+'" fill="#61331f"/>';
  }
  return svg+'</svg>';
}
