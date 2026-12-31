export default function town({person, book, s, sin, panel, box, line, path, dot, at, fade, star, glint, ink, teal, red, paper, gold, blue},foot){
  return {place:26,still:foot?10:7,draw(t){
    const hush=foot?1:s(6.4,8.8), seated=foot?s(1,4):0, open=foot?s(5,9):0;
    const travel=foot?-34.5*open:0;
    person(-187-travel,6,1,1.15,[-119-travel,224+28*open],.2*open,-travel);
    for(let i=0;i<3;i++){
      const x=i*106-33, quiet=i===1?hush:0;
      panel(x-45,190,95,146,[red,teal,blue][i]);panel(x+17,143,20,58,ink);
      path(`M${x-55} 199l54 -64l62 64Z`,ink,gold,3);star(x,174,13);
      panel(x-33,241,38,95,ink);panel(x+13,222,27,36,ink);
      fade(1-quiet,()=>{
        box(x+15,225,23,30,gold);line(x+27,225,x+27,256,ink);
        for(let k=0;k<4;k++){
          const q=(.48*t+i*.3+k/4)%1;fade(1-q,()=>dot(x+31+36*q,133-83*q,6+q*13,paper));
        }
      });
      panel(x-40,318,57,16,ink);
      const land=foot?1:s(1+1.8*i,2.7+1.8*i), sit=i===1?seated:0;
      fade(land,()=>at(x+20-38*sit,335-89*(1-land)-14*sit,0,()=>{
        dot(0,-62+11*sit,13,paper,ink);
        path(`M-7 ${-50+11*sit}l-12 32h38l-12 -32Z`,paper,ink);star(0,-33+11*sit,8,red);
        for(const k of [-1,1])line(k*6,-20+11*sit,k*7-16*sit,-2+8*sit,ink,5);
      }));
    }
    if(foot){
      book(-119-travel,252,1.25,.25+.75*open);
      fade(open,()=>path('M-120 221l8 -6l8 4v10h-16Z M-65 221l8 -6l8 4',null,ink,2));glint(-83,224,19,s(8.4,11))}
  }};
}
