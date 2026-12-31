export default function winter({s,person, at, path, box, dot, line, star, glint, panel, fade, sin, cos, gold, teal, ink, red, paper, mint},foot){
  return {place:23,still:foot?10:8.7,draw(t){
    const chill=foot?1-s(1,6):s(3,9), grow=foot?s(3,9):0;
    panel(145,134,14,201,ink);panel(77,96,152,70,ink);
    fade(1-chill,()=>{for(let k=0;k<3;k++){dot(106+k*47,130,15,k===2?red:teal);star(106+k*47,130,9)}});
    for(let j=0;j<3;j++)line(-254,309+11*j,234,309+11*j,paper,2);
    box(-278,337-34*chill,556,34*chill,'#f4f4ea');
    const x=-52+50*grow;
    at(x,334,0,()=>{
      path(`M-9 0L-4 ${-74-grow*104}L9 0Z`,ink);
      for(let j=0;j<5;j++){
        const a=(j-2)*.66, z=1+grow*2;
        at(0,-53-99*grow,a,()=>{
          path('M0 0Q-28 -16 -3 -44Q26 -17 0 0Z',j%2?teal:'#49835a',ink,1.3);line(0,0,-3,-36,mint,1);
        },z);
      }
      if(!foot){panel(-25,-29,50,30,red);star(0,-15,12)}
    });
    if(foot){
      const step=-108*s(1,6);person(-109+step,2,1,1.2,[-57+step,242],.21,step);
      line(-66+step,196,-21+step,305,ink,7);path(`M${-28+step} 290l-9 47h48l-27 -41Z`,gold,ink);
      dot(81,332,130*grow,"#28203c55",null,6);
      for(let j=0;j<3;j++)fade(s(6+.6*j,8+.6*j),()=>person(34+j*60,j,-1,.83));
    }else{
      const step=76.2*s(.6,3);person(-186+step,0,1,1.27,[-124+step,285-22*chill],.28,step);
    }
    fade(chill,()=>{for(let k=0;k<65;k++)dot(-264+(k*113)%530+11*sin(k+t*2),(k*17+t*46)%322,1.6+k%3,paper)});
    glint(x,222-96*grow,21,foot?s(7,11):s(2,4));
  }};
}
