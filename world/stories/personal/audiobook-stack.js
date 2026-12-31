export default function boot({ person, at, wheel, box, line, panel, path, dot, star, s, sin, glint, ink, wood, teal, paper, red, gold, blue }, foot) {
  return { place: 2, still: foot ? 9.2 : 7.8, draw(t) {
    const slide = foot ? 0 : s(1, 5), press = foot ? 0 : s(5, 7) - .42*s(7, 8) + .42*s(8, 9) - .25*s(9, 10);
    const a = -173 + 133*slide, reel = foot ? s(1, 5) : 0;
    path('M-42 285L-26 231H39L69 168Q121 142 170 173L193 225L231 244V301H-42Z',teal,ink,5);
    path('M54 226L80 177H155L176 226Z',blue,ink,4);line(119,178,119,226,gold,3);
    for (const x of [14,181]) wheel(x,304,32,0,gold);
    at(42,231,foot?0:1.45-.47*press,()=>panel(-93,-9,96,12,teal));
    person(foot?31:-224+133*slide,foot?5:2,1,1.17,foot?[92+44*reel,216+13*reel]:[a+1,233-30*press],.22*press,133*slide);
    if (!foot) {
      panel(-185+67*slide,296,98,10,wood);
      for (const dx of [0,62]) wheel(-167+67*slide+dx,320,16,4*slide);
    }
    at(a,foot?335:296-65*slide-26*sin(3.14*slide),0,()=>{
      panel(-8,-125,92,124,wood);
      for(let j=0;j<3;j++) for(let k=0;k<5;k++) {
        const y=-42*j-38;box(k*15,y,12,34,[teal,red,blue,paper][(k+j)%4]);box(k*15,y+6,12,3,gold);
      }
      star(37,-43,9);
    });
    if(!foot){glint(11,153,22,s(5.9,7.6));return;}
    panel(99,219,99,45,ink);wheel(93,215,25,3*reel+5*s(6,11));
    path(`M93 191Q125 ${157+52*reel} ${111+61*reel} ${182+56*reel}`,null,gold,5);
    for(let j=0;j<7;j++)box(127+j*9,244,4,-5-14*s(5,7)*(1+sin(t*4+j))*.5,paper);
    glint(170,222,21,s(4.4,6.5));
  }};
}
