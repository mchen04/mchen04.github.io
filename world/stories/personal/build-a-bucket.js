export default function hoop({ person, wheel, at, box, line, path, dot, panel, star, glint, s, sin, PI, teal, red, ink, paper, gold }, foot) {
  return {place:4,still:foot?7.65:8,draw(t){
    const fit=foot?s(1.5,4):.4*s(5,8)-.23*s(8,10), toss=foot?s(5,8.5):0;
    if (!foot) {
      panel(-32,135,15,201,ink);wheel(-25,139,82,14*s(.6,5));
      at(-25,139,14*s(.6,5),()=>{for(let j=0;j<8;j++)at(0,0,j*PI/4,()=>star(22,-52,12,j%2?red:paper))});
      path('M-41 45H-9L-25 75Z',red,ink);glint(-25,82,20,s(4,6));
    }
    const cx=foot?69:111;
    panel(cx+57,93,12,243,ink);panel(cx+43,92,35,100,teal);
    at(cx,180,0,()=>{
      for(let j=-3;j<=3;j++)line(j*15,1,j*10,60,paper,3);
      for(let j=1;j<=3;j++)line(-45+5*j,j*18,45-5*j,j*18,ink,2);
      panel(-24,-9,81,14,red);
    });
    const tx=foot?-27+57*fit:111-46*fit, ty=237-60*fit;
    person(foot?-65:180,foot?2:1,foot?1:-1,1.2,[foot?tx:tx+15,ty],.12*sin(3*t)*(1-fit));
    panel(tx-17,ty-8,34,15,red);star(tx,ty,8);
    if(foot){
      person(-207,0,1,1.24,[-137,208-53*s(4,5)],-.2*s(4,6));
      const x=-137+206*Math.min(1,toss/.72), y=208-53*s(4,5)-102*sin(PI*Math.min(1,toss/.72))+25*toss+136*s(7.35,9.5);
      dot(x,y,18,gold,ink);line(x-16,y,x+16,y,ink,2);line(x,y-17,x,y+17,ink,2);
      if(toss>.65)panel(14,175,111,9,red);
      glint(69,179,25,s(6.9,8.6));
    }
  }};
}
