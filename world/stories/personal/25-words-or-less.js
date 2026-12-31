export default function necklace({ person, path, line, dot, table, star, glint, fade, s, sin, PI, ink, gold, teal, red, paper }, foot) {
  return { place: 1, still: foot ? 11.6 : 6.6, draw(t) {
    const lean = foot ? s(3, 6) - s(9, 11) : 0, travel = -150 * lean;
    const guess = foot ? s(1, 4) : 0, drape = foot ? s(4.5, 8) : 0;
    const x = 104 - 150 * s(3, 6) - 66*drape, y = 223 - 75*sin(drape*PI) - 32*guess + 21*drape;
    person(-112, 3, 1, 1.35, [-44, 225 + 20*drape], .14*s(6, 8)-.22*drape);
    person(178+travel, 4, -1, 1, [x+36+65*drape+150*s(9,11), y-10+54*drape], .2*lean, travel);
    table(-47, 158, 278);
    fade(1-drape,()=>path('M-44 225Q8 280 83 226', null, ink, 4));
    for(let j=0;j<6;j++) {
      const spent = foot ? 1 : s(1+j*1.48,2+j*1.48), q=j/5;
      const X=-44+q*127+(18-27*q)*spent, Y=225+100*q*(1-q)+(43-100*q*(1-q))*spent;
      dot(X,Y,9,j%2?red:teal,ink);star(X,Y,5);glint(X,Y,14,s(1.2+j*1.48,2.6+j*1.48)*(foot?0:1));
    }
    if (foot) fade(guess,()=>{
      for(let j=0;j<13;j++) {
        const a=PI*j/12; dot(x+36*sin(a-PI/2),y-11+37*sin(a),7,j%2?gold:teal,ink);
      }
      star(x,y+27,11,paper); glint(x,y+28,26,s(7.4,10));
    });
    else for(let i=0;i<3;i++) fade(1-s(9.5,10.4),()=>line(-68+i*12,148-6*sin(4*t),-38+i*15,137,gold,4));
  }};
}
