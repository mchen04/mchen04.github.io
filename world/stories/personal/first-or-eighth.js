export default function doorways({person, s, panel, dot, box, star, glint, fade, at, path, line, sin, PI, ink, teal, paper, gold, red, blue},foot){
  return {place:14,still:foot?10.6:6.7,draw(){
    const roll=foot?1-s(.3,4.4):s(.7,7), x=-128+300*roll;
    const y=316-26*roll, open=foot?1-s(2,4):s(4,6)-s(8,10);
    for(const [i,c] of [red,teal,blue].entries()){
      const d=-72+i*122;
      panel(d-54,103,108,201,ink);dot(d,110,53,ink,gold);dot(d,110,43,c);
      box(d-46,115,92,184,ink);
      panel(d-43,116,86-(i===2?79*open:0),180,c);dot(d+26-(i===2?79*open:0),213,6,gold,ink);
    }
    at(x,y,roll*15,()=>{dot(0,0,18,red,ink);star(0,0,16)},foot?1:1-s(6.4,7.4));
    const walk=foot?-198*s(1,5):99*s(1,6);
    person((foot?87:-220)+walk,foot?3:2,1,1.1,foot?[145+walk,228-37*s(3,5)+45*s(6,10)]:undefined,.16*roll,walk);
    if(foot)fade(s(4,6),()=>{
      panel(-60,148,184,107,paper);
      for(let j=0;j<3;j++){
        const q=s(5.1+j*1.65,6.6+j*1.65);
        dot(-38,171+30*j,10,[red,teal,blue][j]);star(-38,171+30*j,8);
        at(-15,173+30*j,0,()=>path('M0 0Q19 -24 15 -6T42 -9Q47 3 58 -3L88 -7',null,ink,4),q,1);
      }
      glint(74,220,17,s(9.6,11.5));
    });
  }};
}
