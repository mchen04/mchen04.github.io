export default function masks({person, s, fade, path, box, dot, at, panel, line, star, glint, sin, PI, gold, teal, red, paper, blue, ink}, foot){
  function mask(x,y,c){at(x,y,0,()=>{
    path('M-36 -21Q-12 -23 0 -11Q12 -25 36 -21Q31 12 14 12L0 23L-14 12Q-31 12 -36 -21Z',c,ink,3);
    dot(-14,-4,8,ink,paper,4);dot(14,-4,8,ink,paper,4);star(0,-6,8);
  });}
  return {place:17,curtain:true,still:foot?9.5:8,draw(t){
    const gone=s(1,4.5), clue=foot?s(1,4):0, step=-108*gone;
    person(-190+step,3,-1,1.2,undefined,0,step);mask(-192+step,187,teal);
    at(-168+17*sin(gone*PI),150+182*gone,.9*gone,()=>{
      path('M0 0Q-34 -30 2 -69Q32 -20 0 0Z',gold,ink);line(-1,9,2,-50,ink,2);
    });
    for(let j=0;j<3;j++){
      const x=-54+119*j, choose=foot?1:s(3+j*1.4,5+j*1.4), reject=foot&&j!==1?s(5+j,7+j):0;
      person(x,j,-1,.98,[x-36,245-63*choose+63*reject],.15*reject);
      fade(1-reject,()=>mask(x-6,254-95*choose,[red,teal,blue][j]));
      if(foot){line(x,0,x,91,gold,2);path(`M${x-22} 59h34v25l21 10v22h-55Z`,ink,gold,3);j===1?star(x,100,17,gold):dot(x,100,12,j?red:blue);}
    }
    if(foot)fade(clue,()=>{dot(-185,312,10,ink,gold,14);dot(-155,312,18,ink,gold,16);star(-157,312,14,gold);glint(65,100,30,s(8,11))});
  }};
}
