export default function listener({ s, at, path, glow, dot, star, glint, fade, book, person, sin, cos, ink, gold, paper, teal }, foot) {
  return { bounds: foot ? [-235, 20, 300, 344] : [-235, 15, 145, 344], place: 20, still: foot ? 8.8 : 5.1, draw(t) {
    const shut = foot ? 1 : s(5, 6.5), pocket = foot ? s(4.6, 6.5) : 0;
    const walk = foot ? 216 * s(6.6, 11.8) : 0;
    const x = -112 + walk, bx = x + 74 - pocket * 49, by = 225 + pocket * 52;
    person(x, 0, 1, 1.44, [bx, by], .1 * shut - .18 * s(7, 9), walk);
    fade(1 - pocket, () => {
      glow(bx, by - 23, 100 - 68 * shut);
      book(bx, by, 1.2 - .55*pocket, 1 - shut);
    });
    const fly = foot ? s(1.4, 10) : 0, X = -38 + 254 * fly, Y = 216 - 100 * s(1, 4) + 23 * sin(fly * 10);
    if (foot) fade(s(.8, 2), () => at(X, Y, -.16, () => {
      glow(0, 0, 75); dot(0, 0, 5, ink, gold, 17);
      for (const side of [-1, 1]) at(0, 0, 0, () => {
        path('M2 -4Q19 -43 50 -34Q45 -4 21 -2Q36 22 6 26Z', teal, ink, 3);
        path('M5 -6L44 -31M8 1L15 22', null, gold); star(26, -14, 8);
      }, side * (.7 + .29 * cos(t * 12)), 1);
    }));
    fade(foot ? s(2.4, 3.6) : 1 - s(6, 6.4), () => {
      for (let j=0;j<3;j++) {
        const q=(t*.28+j/3)%1, x=foot?X-145*q:bx+136*q, y=foot?Y-45*q:by-55-105*q;
        fade(sin(q*3.14),()=>at(x,y,.09,()=>{
          glow(0,0,32); path('M0 0V-26Q17 -21 12 -10L3 -19V0Z',gold,ink,2); dot(-6,0,9,paper,ink,7);
        }));
      }
    });
    glint(bx, by - 9, 23, foot ? s(3, 4.6) : s(5.8, 7.4));
  }};
}
