export default function scouts({person, at, panel, line, path, dot, star, s, sin, fade, PI, teal, red, ink, paper, gold, blue},foot) {
  return {place:6,still:foot?10:7,draw(t){
    const gust=foot?1:s(1,4), uncover=foot?s(4,8):0, run=foot?102.6:102.6*s(3,8);
    for (const side of [-1,1]) {
      const x=side*201;
      panel(x-7,170,14,166,ink);panel(x-53,65,106,112,blue);
      at(x,116,0,()=>{
        if(side<0){
          path('M-21 49L-7 -4H7L21 49Z',paper,ink);
          for(let i=0;i<4;i++)at(0,0,i*PI/2+gust*t*.6,()=>path('M0 0L-4 -40H12L6 0Z',red,gold));
          dot(0,0,7,ink);
        }else{
          path('M-39 22H40L24 38H-26Z',teal,ink);path('M0 15V-40L31 15ZM-6 -25L-32 15H-6Z',paper,gold);
        }
        fade(1-uncover,()=>{panel(-46,-44,92,97,teal);star(0,0,22)});
      });
      const a=side*(72+run), point=foot?s(1,4):0;
      person(a,side<0?1:2,side,1.14,[a+50*side,252-72*point],-.15*point,run*side);
    }
    person(0,9,1,1.35,[55,225],.12*gust);
    at(55,225,0,()=>{
      for(let i=-4;i<5;i++)at(0,0,i*(.02+.18*(gust-.7*uncover))+.45,()=>path('M0 0L-12 -79H12Z',i%2?red:gold,ink,1));
      star(0,0,13);
    });
    if(!foot) fade(s(2,4)-s(7,9),()=>{for(const side of [-1,1])at(0,0,0,()=>path(`M40 169Q100 ${121+18*sin(3*t)} 175 188`,null,paper,5),side,1)});
  }};
}
