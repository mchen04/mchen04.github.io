export default function chapters({person, s, at, box, path, line, panel, table, dot, star, glint, sin, PI, ink, red, gold, paper, teal},foot) {
  return {place:10,still:foot?9.2:5.9,draw(t){
    const pick=foot?s(7,10):0, wind=s(1,9), x=foot?-68:129;
    person(-174,foot?1:0,1,1.23,[foot?-116:-102+39*wind,222-21*pick],.2*wind);
    table(-115,306,278);
    if (foot) person(214-69*pick,2,-1,1.15,[159-91*pick,256-36*pick],.25*pick,-69*pick);
    const end = foot ? 69 : -125;
    line(end,222,x,222,ink,7);line(end,222,x,222,gold,3);
    at(x,222,wind*14,()=>{
      dot(0,0,54,teal,ink);dot(0,0,42,gold,ink);
      for(let i=0;i<6;i++)at(0,0,i*PI/3,()=>dot(0,29,9,ink));
      dot(0,0,14,red,ink);star(0,0,10);
    });
    if(foot){
      for(let i=0;i<4;i++){
        const x=-15+28*i, knot=s(1+i*1.3,2.2+i*1.3);
        at(x,222,0,()=>{path('M0 0C-38 -31 -14 -37 0 0C13 -38 37 -31 0 0L-3 21',null,red,6);dot(0,0,7,red,ink)},knot);
      }
      glint(69,222,21,s(9,11.6));
    }else for(let j=0;j<8;j++){
      const q=s(j*.88,3+j*.88), a=-85+214*q;
      at(a,222-15*sin(PI*q),.22*sin(q*PI*3),()=>{
        panel(-21,-30,42,60,paper);for(let k=0;k<4;k++)line(-12,k*8-15,12,k*8-15,ink,2);
      },1-q);
    }
  }};
}
