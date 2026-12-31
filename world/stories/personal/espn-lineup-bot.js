export default function reserve({person, at, path, line, dot, panel, star, s, sin, PI, teal, ink, gold, paper, red, glint},foot) {
  return {place:11,still:foot?8:6,draw(t){
    const wake=foot?s(3,4):1, advance=foot?s(4.5,9.3):s(1,7), distance=(foot?243:202.5)*advance;
    const x=(foot?-184:-39)+(foot?distance:-distance), flag=foot?s(9.5,11):s(7,10);
    for (let i=0;i<8;i++)line(-224+i*61,329,-213+i*61,312,paper,5);
    panel(168,96,11,239,ink);
    at(173,111+147*flag,0,()=>path('M0 0Q32 -16 68 0L66 53Q32 36 0 53Z',red,ink));
    if(foot){panel(-238,261,114,13,teal);for(const x of [-228,-147])panel(x,274,9,62,ink)}
    const y=223+35*(1-wake)+8*sin(advance*PI*6);
    person(x,foot?2:4,foot?1:-1,1.35,[x+(foot?57:-48),y],foot?.54*(1-wake):.17+.16*sin(advance*PI*5),foot?distance:-distance);
    if(foot){line(x+52,y+11,x+79,y-35,ink,15);line(x+52,y+11,x+79,y-35,gold,9);star(x+79,y-35,9)}
    else {
      const phase=advance*5%1, stick=x-65+40.5*(phase-Math.max(0,2*phase-1));
      const sole=333-30*Math.max(0,-sin(phase*PI*2));
      line(x-48,y,stick,sole,ink,6);dot(stick,sole,7,ink,null,4);
    }
    const fly=foot?s(.6,3)-s(4,8):s(3,8), bx=foot?90-205*fly:111-121*fly;
    const by=92+(foot?68:89)*fly+7*sin(t*4);
    at(bx,by,0,()=>{
      path('M-26 -2L-41 5L-21 8M4 4L40 -10L31 11Z',gold,ink);
      dot(0,0,28,teal,ink,19);dot(-15,-4,7,paper,ink);dot(-17,-4,3,ink);
      at(3,-6,.64*sin(t*10),()=>path('M0 0Q12 -41 41 -36Q38 -2 0 0Z',teal,gold));
    });
    glint(foot?-142:0,foot?163:305,25,foot?s(2.7,4.2):s(7,10));
  }};
}
