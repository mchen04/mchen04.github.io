// The central arch frames a 700 × 420 stage; only the strip inside the piers moves.
export default function market(ctx, night, foot, story) {
  const { sin, cos, PI, floor, max, min, abs } = Math;
  const ink = '#211a32', dark = '#14152b', paper = '#ffedbf', gold = '#ffc46c', red = '#c43f30',
    teal = '#207676', blue = '#364c75', wood = '#844536', copper = '#cd7941', mint = '#83d7c6';
  const cap = x => max(0, min(1, x));
  let time = 0;
  function s(a, b) {
    const p = cap((time - a) / (b - a));
    return p * p * (3 - 2 * p);
  }
  function at(x, y, angle, draw, width = 1, height = width) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(angle); ctx.scale(width, height); draw(); ctx.restore();
  }
  function fade(alpha, draw) {
    if (alpha <= 0) return;
    ctx.save(); ctx.globalAlpha *= cap(alpha); draw(); ctx.restore();
  }
  function paint(shape, fill, stroke, w) {
    if (fill) { ctx.fillStyle = fill; ctx.fill(shape); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = w; ctx.stroke(shape); }
  }
  const path = (d, fill, stroke, w = 2.5) => paint(new Path2D(d), fill, stroke, w);
  const line = (x, y, X, Y, c = ink, w = 3) => {
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(X, Y); ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke();
  };
  function box(x, y, w, h, color, outline, r = 0) {
    if (!r && !outline) { ctx.fillStyle = color; ctx.fillRect(x, y, w, h); return; }
    const p = new Path2D(); p.roundRect(x, y, w, h, r); paint(p, color, outline, 2.5);
  }
  function dot(x, y, r, color, edge, ry = r) {
    const p = new Path2D(); p.ellipse(x, y, r, ry, 0, 0, 2 * PI); paint(p, color, edge, 2.5);
  }
  function grad(top, bottom, ...colors) {
    const g = ctx.createLinearGradient(0, top, 0, bottom);
    colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
    return g;
  }
  function glow(x, y, r, color = '#ffbd51ab') {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color); g.addColorStop(1, '#ffb64300'); dot(x, y, r, g);
  }
  function star(x, y, r = 10, color = paper) {
    at(x, y, 0, () => path('M0 -1Q.13 -.13 .87 0Q.13 .13 0 1Q-.13 .13 -.87 0Q-.13 -.13 0 -1', color), r);
  }
  function glint(x, y, size, phase) {
    if (phase <= 0 || phase >= 1) return;
    const r = size * sin(PI * phase);
    glow(x, y, r * 2); star(x, y, r); star(x + size, y - size, r * .46); star(x - size, y + size * .5, r * .34);
  }
  function panel(x, y, w, h, c = wood) {
    box(x, y, w, h, c, ink, 4); box(x + 3, y + 2, w - 6, 2, gold); box(x + 3, y + h - 5, w - 6, 3, '#21172e66');
  }
  function table(x, w, y = 258) {
    for (const a of [x + 16, x + w - 16]) {
      box(a - 7, y, 14, 337 - y, ink); box(a - 4, y, 4, 332 - y, copper); box(a - 10, 327, 20, 10, ink);
    }
    panel(x + 8, y + 11, w - 16, 21, ink); panel(x, y, w, 15); star(x + w / 2, y + 22, 7, gold);
  }
  function book(x, y, size = 1, open = 1) {
    at(x, y, 0, () => {
      for (const side of [-1, 1]) at(0, 0, -side * (1 - open) * 1.15, () => {
        path('M0 1L45 -11V-34L0 -22Z', red, ink, 4);
        path('M0 -5Q17 -18 41 -17V-38Q18 -38 0 -24Z', paper, wood, 2);
        path('M4 -12Q20 -24 37 -23M4 -18Q20 -30 37 -29', null, copper, 1.5);
      }, side, 1);
      dot(0, -6, 8, ink, gold); star(0, -6, 6);
    }, size);
  }
  function wheel(x, y, r, angle = 0, color = gold) {
    at(x, y, angle, () => {
      dot(0, 0, r, ink, copper); dot(0, 0, r - 4, null, color);
      for (let j = 0; j < 4; j++) at(0, 0, j * PI / 4, () => line(0, 6 - r, 0, r - 6, color, 2));
      dot(0, 0, 6, wood, color);
    });
  }
  // Each planted boot keeps its world x while the other travels two strides.
  // Travel is signed in stage units, independent of frame rate and facing.
  function person(x, id, facing = 1, z = 1, hand, nod = 0, travel = 0, y = 337, coat) {
    const color = coat || [red, teal, blue, '#874165', '#b2602c', '#407164'][id % 6];
    const skin = ['#ffbf85', '#c37750', '#ffce93', '#a55b40', '#eea56f'][id % 5];
    const stride = travel * facing / (z * 30), step = floor(stride), f = stride - step;
    const lift = sin(PI * f), bob = -3 * lift + sin(2.4 * time + id) * 1.2;
    dot(x, y - 1, z * 40, '#25173355', null, 4 * z);
    at(x, y, 0, () => {
      for (const d of [-1, 1]) {
        const swing = (step % 2 ? -1 : 1) === d;
        const X = (swing ? -15 + 60 * f * f * (3 - 2 * f) : 15) - f * 30;
        const Y = swing ? -12 * lift : 0;
        path(`M${8*d} ${bob-54}L${.6*X+5} ${Y*.6-29}L${X} ${Y-9}`, null, ink, 15);
        box(X - 8, Y - 9, 24, 9, dark, null, 2); box(X - 7, Y - 14, 13, 3, copper);
      }
      at(0, bob - 54, nod, () => {
        path('M-16 -47Q0 -63 16 -45L26 8Q-1 18 -28 7Z', color, ink, 4);
        path('M-23 3Q0 11 22 4M10 -43L13 4', null, gold, 2);
        path('M-17 -42L-27 5L-3 10L-5 -36', '#22163345');
        path(`M0 -44Q-26 -47 -45 ${-29+4*sin(time*3)}L-36 -42L-51 -45Q-27 -44 -12 -56Z`, id % 2 ? gold : red, ink, 2);
        dot(-4, -72, 25, dark); dot(3, -70, 20, skin, ink);
        path('M-15 -84Q-1 -71 17 -82L23 -88Q-3 -106 -22 -84L-22 -59L-11 -53Z', dark);
        dot(-12, -67, 6, skin); dot(14, -70, 2.8, ink, null, (time + id * .3) % 3.8 < .12 ? .7 : 3.6);
        path('M13 -61Q16 -58 20 -62', null, ink, 1.7);
        if (id % 3 === 0) {
          path('M-26 -86Q-16 -120 15 -97L24 -86Z', color, ink, 3);
          path('M-32 -85Q-6 -90 33 -86Q15 -76 -31 -81Z', gold, ink, 2); star(-8, -95, 7);
        } else if (id % 3 === 1) {
          dot(-24, -93, 14, dark); path('M-20 -89Q-13 -80 -24 -73', null, gold, 4);
        } else {
          path('M-30 -83Q-16 -109 20 -93L28 -84L-25 -78Z', color, ink, 3);
          line(-23, -81, 28, -86, gold, 3); dot(16, -70, 8, null, ink);
        }
        path('M-17 -53Q4 -46 20 -52L17 -42L-18 -45Z', id % 2 ? gold : red, ink, 2);
        dot(11, -33, 6, ink); star(11, -33, 5, gold);
      });
      const X = hand ? (hand[0] - x) * facing / z : 24, Y = hand ? (hand[1] - y) / z : -60;
      const sleeve = `M${-8+40*sin(nod)} ${bob-91}L${X*.45-4} ${max(-92, (Y-90)/2+15)}L${X} ${Y}`;
      path(sleeve, null, ink, 19); path(sleeve, null, color, 12); dot(X, Y, 8, skin, ink);
    }, facing * z, z);
  }
  const pen = { ctx, night, s, at, fade, path, line, box, dot, grad, glow, star, glint, panel, table, book, wheel, person,
    ink, dark, paper, gold, red, teal, blue, wood, copper, mint, sin, cos, PI, cap };
  const scene = story(pen, foot);
  let seed = scene.place * 9137 + (foot ? 123 : 19);
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const dusk = night ? '#292444' : foot ? '#9e5962' : '#734559';
  function tower(x, y, z, clock) {
    at(x, y, 0, () => {
      box(-42, 0, 84, 310, dusk); box(20, 0, 22, 310, '#26172c55');
      if (clock) path('M-49 0Q-10 -25 0 -117Q12 -24 49 0Z', ink, gold, 1.5);
      else { dot(0, 1, 43, dusk, gold, 48); path('M-20 0Q-19 -35 0 -47Q20 -34 21 0M0 -47V0', null, gold, 1); }
      line(0, clock ? -116 : -48, 0, clock ? -140 : -80, ink, 2);
      box(-48, 0, 96, 7, ink); box(-48, 1, 96, 2, gold);
      for (let k = -3; k <= 3; k++) box(k * 11 - 2, 16, 5, 25, gold);
      for (const h of [48, 126]) { box(-46, h, 92, 8, ink); box(-46, h + 1, 92, 2, gold); }
      if (clock) {
        dot(0, 90, 29, paper, ink); line(0, 90, 15, 83, ink, 3); line(0, 90, -9, 71, ink, 3);
        for (let i = 0; i < 12; i++) at(0, 90, i * PI / 6, () => box(-1, -27, 2, 5, wood));
      }
    }, z);
  }
  function back() {
    const sky = night ? ['#111731', '#354672', '#bc797b'] : foot ? ['#73577c', '#efa371', '#ffda97'] : ['#78acb9', '#ffeab9', '#ffbd77'];
    box(-1800, -130, 3600, 720, grad(-5, 279, ...sky));
    const sun = (foot ? -1 : 1) * (scene.place % 5 - 2) * 83;
    glow(sun, 98, 160); dot(sun, 98, 40, paper); dot(sun, 98, 54, null, '#fff2c748');
    for (let i = 0; i < 125; i++) star(rand()*2000-1000, rand()*260-55, rand()*3, '#fff3caad');
    for (let i = -6; i <= 6; i++) at(i*209, rand()*135 + 28, 0, () => {
      path('M-106 0Q-67 -6 -51 -6Q-33 -24 -18 -18Q5 -57 41 -15Q62 -12 71 -5L99 0Z', night ? '#e8b3a518' : '#fff6d253');
      box(-62, 4, 106, 1, '#fff8de73');
    });
    for (const far of [true, false]) {
      for (let x = -1300; x < 1300;) {
        const w = 23 + rand()*38, y = 185 + rand()*60 + (far ? 0 : 41) + max(0, 46 - abs(x)/5);
        const color = far ? (night ? '#403557' : '#ac706678') : dusk;
        box(x, y, w + 1, 320 - y, color); path(`M${x} ${y}l${w/2} ${-w*.69}L${x+w} ${y}Z`, color);
        if (!far) for (let j = x+6; j < x+w-3; j+=9) for (let k=y+6; k<305; k+=12) if (rand()>.53) box(j,k,3,6,gold);
        x += w;
      }
    }
    for (const side of [-1,1]) {
      tower(side * 410, 135 + 26 * sin(scene.place), .93, side === (foot ? -1 : 1));
      tower(side * 742, 150, 1.2, false); tower(side * 557, 192, .68, true);
    }
    box(-1400, 264, 2800, 63, grad(264, 325, night ? blue : '#d98871', night ? dark : teal));
    for (let i = 0; i<260; i++) box(rand()*2400-1200, 265+rand()*49, rand()*42, 1.6, '#ffe3a76b');
    if (!scene.canal) {
      for (let i=-1300; i<1300; i+=32) { box(i,286,6,28,dusk); dot(i+3,299,6,dusk); }
      box(-1400, 281, 2800, 7, dusk); box(-1400, 281, 2800, 2, gold);
      box(-1400, 312, 2800, 34, grad(312,337, night ? '#63455b' : '#d48d60', night ? '#a06665' : '#f2b776'));
      for (let i=-24;i<=24;i++) line(i*55,312,i*59,337,'#351e3e44',1.3);
    } else box(-1400,316,2800,25,blue);
  }
  function pier(x) {
    at(x, 0, 0, () => {
      box(-23,-120,46,462,ink);
      for (let i=-3; i<=3;i++) box(i*6,-120,2,430, i%2 ? '#633c44' : '#9d6449');
      for (const y of [62,294,312,324]) panel(-32,y,64,14,ink);
      dot(0,94,20,ink,copper); star(0,94,15,gold);
    });
  }
  function front() {
    seed = scene.place + (foot ? 111 : 42);
    box(-1500,337,3000,238,grad(337,463,ink,dark));
    box(-1400,337,2800,2,gold); box(-1400,350,2800,1,copper);
    for (let i=-6;i<=6;i++) at(i*208, 350, 0, () => {
      path('M-104 79C-104 -18 104 -18 104 79V180H-104Z',dark,wood,3);
      path('M-104 68C-104 -14 104 -14 104 68',null,copper,1.4); star(104,17,11,gold);
    });
    for (const side of [-1,1]) at(0,0,0,()=>{
      const cloth=[red,teal,blue,'#93384a'][scene.place%4];
      for(let i=0;i<3;i++) at(i*328,0,0,()=>{
        path('M310 -130H642V150C623 -28 339 -28 310 150Z',ink,gold,2);
        path('M325 141C360 -16 599 -10 628 141',null,copper,2);
        pier(310);
        line(478,0,478,74,ink,3); glow(478,100,76);
        path('M459 83L478 64L497 83Z M464 84L471 116H485L492 84Z',wood,ink,4);
        path('M468 85H488L482 113H474Z',paper); line(478,85,478,116,wood,2); star(478,125,7,gold);
        const arcade = scene.place % 4;
        if (arcade === 1) {
          line(552, 36, 552, 230, ink, 3);
          path('M510 100H594V231L552 268L510 231Z', cloth, ink, 6);
          path('M517 108H587V227L552 258L517 227Z', null, gold, 2);
          dot(552, 173, 27, null, gold); star(552, 173, 23);
          return;
        }
        if (arcade === 2) {
          panel(512, 139, 103, 198, ink);
          for (let row = 0; row < 4; row++) {
            const y = 183 + row * 46;
            for (let j = 0; j < 7; j++) {
              const h = 24 + 14 * rand(), x = 520 + j * 12;
              box(x, y - h, 10, h, [cloth, wood, blue][(j + row) % 3]);
              box(x, y - h + 6, 10, 2, gold);
            }
            box(515, y, 96, 3, copper);
          }
          return;
        }
        if (arcade === 3) {
          path('M573 335Q570 147 375 -10L427 -20Q592 131 609 337Z', ink, wood, 5);
          for (let j=0; j<64; j++) at(380+rand()*240,rand()*90-15,rand()*3,()=>{
            path('M0 0Q3 -22 35 -23Q28 -2 0 0Z', [teal, dusk, ink, wood][j%4]);
            line(1,0,25,-17,copper,1);
          });
          return;
        }
        const roof=185 + 12*cos(scene.place);
        box(523,roof,92,144,ink);box(529,roof+40,80,60,wood);
        for(let k=0;k<7;k++){
          at(526+k*15,roof,0,()=>path('M1 0H14L17 41Q9 54 -2 41Z',k%2?paper:cloth,ink,1.2));
          dot(536+k*11,roof+78,7,k%2?gold:red);
        }
        panel(515,roof+84,112,14,wood);star(570,roof+113,13,gold);
      });
      path('M100 -98Q183 54 320 51',null,ink,2);
      for(let i=0;i<7;i++)at(176+i*19,48-(7-i)**2*.89,-.35+i*.036,()=>path('M-8 0H8L0 21Z',i%2?cloth:gold));
      if(scene.curtain) path('M287 -30Q295 77 254 158L277 337H332V-30Z',cloth,ink,4);
    },side,1);
  }
  return { back, front, still: scene.still, bounds: () => scene.bounds || [-345, 0, 345, 344], draw(t) { time = t; scene.draw(t); } };
}
