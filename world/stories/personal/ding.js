export default function supper({person, table, at, panel, dot, line, path, star, glint, s, sin, PI, gold, ink, red, paper, teal, blue},foot) {
  return {place:8,still:foot?10.3:7.7,draw(t){
    const change=foot?1:s(6,8), ring=foot?s(8,10.8):0;
    for(let i=0;i<5;i++){
      const x=i*90-180, reach=foot?s(7,9):0;
      person(x,i+1,i<3?1:-1,1+(i%2)*.16,[x*(1-.36*reach),239-45*reach],i===3?.28*sin(PI*change):-.13*reach);
    }
    table(-240,480,273);
    for(let i=0;i<5;i++){
      const shift=i===3?1:i===4?-1:0;
      const x=(i-2)*90+90*change*shift, y=273-(foot?0:16*(1-s(i,i+1.2)))-Math.max(0,shift)*50*sin(PI*change);
      panel(x-29,y-32,58,31,paper);
      const order=[1,2,3,5,4][i];
      for(let j=0;j<order;j++)dot(x+9*(j-(order-1)/2),y-17,3.5,red);
      const lift=foot?s(1+i*1.21,2+i*1.21):0;
      at(x,y-148*lift,0,()=>{
        line(0,-42,63,-262,ink,2);dot(0,-47,6,gold,ink);
        path('M-38 -2Q-34 -44 0 -44Q34 -44 38 -2Z',i===3?red:teal,ink,3);
        line(-39,-4,39,-4,gold,5);star(0,-22,10);
      });
    }
    at(0,117+16*ring,.5*sin(t*13)*sin(PI*ring),()=>{
      line(0,-140,0,-5,ink,4);dot(0,28,10,ink);path('M-30 25Q-20 15 -19 -3Q0 -39 19 -3Q20 15 30 25Z',gold,ink,4);star(0,4,11);
    });
    for(const d of [-1,1])glint(48*d,130,25,ring);
  }};
}
