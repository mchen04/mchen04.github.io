export default function ticket({s, person, at, line, panel, box, path, dot, star, glint, fade, ink, gold, red, paper, teal, blue},foot){
  return {place:25,still:foot?8:5,draw(t){
    const depart=foot?0:s(4.6,11), hand=foot?s(5.6,10):0, punch=foot?s(3,4.6)-s(4.6,5.9):0;
    const shift=245*depart;
    if(!foot){
      panel(160,134,14,201,ink);panel(31,88,217,73,ink);
      for(let j=0;j<12;j++)line(48+j*16,104,48+j*16,131+(j%3)*6,j<3?gold:paper,6);
    }
    at(shift,0,0,()=>{
      panel(-246,83,211,253,teal);panel(-233,101,185,168,blue);
      person(-168,8,1,1.14,[-97,234],.22*depart,0,309);
      panel(-246,252,211,84,teal);line(-239,264,-43,264,gold,3);star(-146,299,21);
      panel(-114,186,58,61,paper);
      for(let j=0;j<3;j++)fade(foot?1:s(j+.6,j+2.3),()=>line(-106,201+j*13,-80+j*4,201+j*13,ink,3));
      if(!foot)line(-96,235,-69,201+27*s(.6,4),red,5);
    });
    if(foot){
      const walk=-148.8*hand;
      person(160+walk,6,-1,1.24,[84+walk,207],.19*punch,walk);
      at(81+walk,208,0,()=>{
        panel(-44,-23,88,46,gold);star(-21,0,13,red);line(9,-21,9,20,ink,2);
        fade(s(4,5),()=>dot(27,0,8,ink));
      });
      fade(1-hand,()=>{panel(91,111,32,29,ink);panel(98,139,17,36+36*punch,red)});
      glint(108,208,23,s(4,6));
    }
  }};
}
