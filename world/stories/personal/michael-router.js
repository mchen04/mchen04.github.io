export default function switchyard({person, panel, box, line, wheel, star, glint, s, sin, PI, at, ink, gold, teal, red, paper, wood},foot){
  return {place:18,still:foot?10.2:8,draw(t){
    const jam=foot?1:s(4.2,7), turn=foot?s(1,3):0, branch=foot?s(3,6.4):0;
    const ride=foot?1:s(.7,4), rise=foot?s(6.6,10.5):0;
    const x=-127+146*ride+157*branch;
    const y=302-64*jam+3*sin(t*25)*jam*(foot?0:1-s(8,9))+64*branch-185*rise;
    for(const a of [19,176]){
      for (const dx of [-57,54])panel(a+dx,42,9,294,ink);
      panel(a-63,39,132,14,teal);wheel(a,61,18,rise*8-jam*3);
      const floor=a===19?302-64*jam:302-185*rise;
      for(const k of [-1,1])line(a+k*46,floor,a+k*10,62,ink,3);
      panel(a-51,floor,102,14,wood);
    }
    panel(-161,302,181,13,ink);
    if(foot)at(19,238,-.34+.727*turn,()=>panel(0,0,170,10,red));
    const walk=foot?0:108*ride;
    person((foot?-100:-202)+walk,foot?2:4,1,1.2,foot?[-46,235-36*turn]:[-150+146*ride,255-31*jam],.14*jam,walk);
    if(foot){line(-46,280,-46,173,ink,7);wheel(-46,214,26,turn*4);glint(-46,214,19,s(2,4))}
    panel(x-36,y-69,72,56,red);box(x-6,y-67,12,52,gold);box(x-33,y-53,66,6,gold);star(x,y-39,11,ink);
    for(const side of [-1,1])wheel(x+side*23,y-10,10,9*(ride+branch));
    glint(x,y-36,26,foot?s(9,11.6):s(6,8));
  }};
}
