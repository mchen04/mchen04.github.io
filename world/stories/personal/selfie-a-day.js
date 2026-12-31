export default function portrait({ctx, person, at, s, panel, box, dot, path, line, star, fade, glow, glint, ink, teal, gold, paper, red, blue},foot){
  return {place:23,curtain:true,still:foot?9:6,draw(){
    const lift=foot?s(2,6):0, prop=foot?1:s(.6,4), shutter=foot?s(7,8):0;
    const height=256-34*lift;
    panel(20,67,155,269,ink);panel(29,74,137,240,blue);
    person(-193,4,1,1.27,[-128,196+27*shutter],.17*prop);
    for(const side of [-1,1])line(-81,215,-85+43*side,333,ink,9);
    panel(-134,149,105,74,teal);panel(-45,160,26,56,ink);panel(-113,132,49,20,red);
    dot(-84,185,29,ink,gold);dot(-84,185,4+17*shutter,blue);star(-84,185,7+10*shutter);
    panel(88,height,17,336-height,teal);panel(51,height,92,13,ink);panel(65,325,66,11,ink);
    path(`M100 ${height-8}h-44v54h-13`,null,ink,17);
    ctx.save();ctx.beginPath();ctx.rect(24,64,134,height-64);ctx.clip();
    person(98,1,-1,1.16,[49,height-17],0,0,height+51);
    ctx.restore();
    fade(.7*prop,()=>at(98,273,0,()=>{
      path('M-27 -49L-20 -109Q-39 -123 -21 -158Q4 -184 28 -151Q45 -147 42 -171Q15 -192 15 -160Q44 -112 20 -104L29 -49Z',null,paper,4);
      line(-52,-143,-27,-143,gold,3);line(26,-143,49,-143,gold,3);
    }));
    if(foot){glint(-37,189,47,s(7,9.2));fade(shutter,()=>{glow(91,142,92);star(161,91,17)})}
  }};
}
