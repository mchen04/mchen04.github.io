export default function moonBooth({person, s, at, path, line, panel, box, dot, table, star, glint, glow, fade, sin, PI, ink, gold, paper, teal, red, blue},foot){
  const moon=(x,y,r)=>at(x,y,0,()=>{
    dot(0,0,20,blue,ink);path('M6 -16A16 16 0 1 0 16 6Q-7 8 6 -16',gold);star(9,-5,6);
  },r);
  return {place:21,curtain:true,still:foot?10.6:5.7,draw(t){
    const rise=foot?s(1,5):0, press=foot?s(5,6.2)-s(6.2,7.3)+s(8,9)-s(9,10.5):0;
    panel(-124,56,14,278,ink);panel(110,56,14,278,ink);
    for(let j=0;j<8;j++)panel(-133+33*j,53,34,34,j%2?red:paper);
    if(foot){
      dot(15,205,56,blue,gold);moon(15,190-67*rise,1.75);glow(15,123,63*rise+1);
      fade(rise,()=>moon(15,226,1.03));
    }
    person(-172,3,1,1.3,[-94,214+32*press],.14*press);
    person(190,0,-1,.89,[142,259-30*s(3,6)],.24*s(7,10));
    table(-154,320,274);
    for(let j=0;j<4;j++){
      const pass=s(.5+j*.9,2.8+j*.9), lose=s(6+j*.94,7.2+j*.94);
      const x=foot?-87+54*j*s(5.7+j*.9,6.8+j*.9):-100+pass*(110+j*38)-lose*(110+j*38);
      fade(foot?s(5.7+j*.9,6.8+j*.9):1-lose,()=>moon(x,255-(foot?0:52*sin(PI*pass)),.87));
    }
    if(foot){panel(-114,181+36*press,39,35,red);line(-95,181+36*press,-95,156+36*press,ink,10)}
    glint(foot?-82:106,229,21,foot?s(6,8):s(4,6));
  }};
}
