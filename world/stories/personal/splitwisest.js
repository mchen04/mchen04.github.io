export default function bill({person, s, box, line, panel, dot, path, star, table, glint, fade, at, sin, PI, ink, teal, red, gold, paper},foot){
  return {place:24,still:foot?9.8:8.2,draw(t){
    const back=foot?s(1,4.4):0, divide=foot?s(4.6,7):0, write=foot?s(8.2,11):s(1,4);
    panel(121,165,80,148,teal);panel(111,250,102,16,ink);star(161,191,16);
    for(let j=0;j<2;j++){
      const nod=foot?sin(PI*s(6+j*.8,7.5+j*.8)):s(5,9)*.58;
      person(-62+j*111,j+1,1,1.1,[j?108-65*back:-11,241-20*back],nod*.24);
    }
    person(-208,0,1,1.3,[-144,224-30*write],.1*write);
    table(-129,356,272);
    for(let j=0;j<3;j++){
      const x=-66+j*112-(j===2?120*back:0), y=256-(j===2?14*back:0);
      dot(x,y+3,44,paper,ink,12);dot(x,y,34,teal,null,6);
      const count=(foot?1:s(1+j*1.7,2+j*1.7))*(j===2?1-divide:1);
      fade(count,()=>{for(let k=0;k<2+(j===2?0:divide);k++){
        const z=(k===2?divide:1)*count;
        at(x-14+14*k,y-7-37*sin(count*PI),0,()=>{dot(0,0,9,gold,ink);star(0,0,6,red)},z);
      }});
    }
    panel(-165,133,56,90,paper);for(let j=0;j<4;j++)line(-154,150+16*j,-154+34*write,150+16*j,ink,3);
    if(foot)line(-146,194,-139+26*write,153+41*write,red,5);
    glint(foot?-132:162,foot?179:235,25,foot?s(9.7,11.8):s(6.5,9));
  }};
}
