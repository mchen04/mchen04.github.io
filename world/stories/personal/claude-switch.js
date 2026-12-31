export default function costume({person, panel, line, at, path, star, dot, s, sin, cos, PI, glint, teal, red, gold, ink},foot) {
  return {place:5, curtain:true,still:foot?11.3:8.3,draw(t){
    const angle=foot?PI*s(2,6):0, cross=foot?0:s(2,6), step=foot?147.6*s(6,10):0;
    const x=foot?12+step:0;
    panel(-12,102,24,234,ink);panel(-66,320,132,15,ink);
    line(-133*cos(angle),110,133*cos(angle),110,gold,8);dot(0,110,12,ink,gold);
    function coat(side){
      const front=side*sin(angle), w=1+front*.22;
      at(side*118*cos(angle),176+front*20,side*.09*sin(4*t)*(1-s(6,10)),()=>{
        line(0,-67,0,-31,ink);path('M-24 -31L0 -44L24 -31',null,gold,5);
        const c=side===1?red:teal;
        path('M-22 -30H22L38 74H-38Z',c,ink,4);line(0,-23,0,66,gold,3);star(8,-14,10);
        const h=42+side*34*cross;
        path(`M${-side*20} -18Q${-side*53} 6 ${-side*(51+88*cross)} ${h}`,null,ink,28);
        path(`M${-side*20} -18Q${-side*53} 6 ${-side*(51+88*cross)} ${h}`,null,c,20);
      },w);
    }
    if(foot)person(-197,1,1,1.34,[-133,175+42*sin(angle)],.2*sin(angle));
    if(!foot || t<4.28) coat(-1);
    person(x,6,1,1.23,undefined,-.16*cross,step,337,foot&&t>4.28?teal:gold);
    coat(1);
    glint(foot?142:0,201,22,foot?s(9,11):s(5.3,7.5));
  }};
}
