export default function inlet({person, s, dot, box, panel, path, line, star, glint, fade, teal, ink, gold, blue, mint, paper},foot) {
  return {place:7,still:foot?9:7,draw(){
    const visit=foot?s(2,6):s(.7,5.7)-.46*s(7,10), color=foot?s(6,8):0;
    const x=-74+150*visit, y=165+55*visit;
    for(const k of [-86,85]) panel(k,137,17,199,ink);
    panel(-130,83,270,191);panel(-119,93,248,170,teal);
    path('M-115 98H12L-13 149L48 164L33 196L-31 208L-51 256H-115Z',paper);
    for(let j=-3;j<4;j++)line(16+30*j,96,16+30*j,260,'#ffffff5a',1);
    for(let j=0;j<5;j++)line(-116,115+30*j,126,115+30*j,'#ffffff5a',1);
    box(62,205,29,29,blue);fade(color,()=>{box(62,205,29,29,mint);star(76,220,11,ink)});
    const walk=foot?-36*s(4,7):0;
    person(foot?212+walk:-197,foot?4:2,foot?-1:1,1.2,foot?[131+walk,257]:[-125,229],.19*visit,walk);
    if(foot)line(131+walk,256,x+28,y+24,ink,8);else line(-124,230,x-30,y+15,ink,8);
    dot(x,y,39,'#d4f6ff30',ink);dot(x,y,34,null,gold);path(`M${x-26} ${y}q1 -16 15 -22`,null,paper,4);
    glint(77,217,31,foot?s(7.8,10.7):s(5.4,7));
  }};
}
