export default function mirror({person, s, panel, box, line, dot, at, path, star, fade, glint, ink, teal, red, paper, gold, blue, mint},foot){
  function score(x,y,count,c){
    panel(x-51,y-25,102,50,ink);
    for(let j=0;j<count;j++){dot(x+(j-(count-1)/2)*26,y,11,c);star(x+(j-(count-1)/2)*26,y,7,paper)}
  }
  return {place:27,still:foot?10:6.9,draw(){
    const cover=foot?1:s(2.2,6), change=foot?1:s(5.3,6.3), reflect=foot?s(2,7):0;
    for(const side of [-1,1]){
      const x=164*side;
      panel(x-35,129,70,183,blue);line(x,58,x,128,ink,5);
      path(`M${x} 53l61 17l-61 19Z`,side<0?teal:change>.5?red:gold,ink);
      score(x,141,side===1&&change>.5?3:2,side<0?teal:red);
    }
    at(240-80*cover,284,0,()=>{
      line(-39,-221,-39,3,ink,6);
      path('M-34 -224Q109 -123 81 -23H-34Z',paper,ink,4);path('M-44 -170L-115 -23H-44Z',teal,ink);
      star(7,-93,27,red);path('M-132 -16H99L68 20H-96Z',red,ink,5);
    });
    person(-78,2,foot||s(1,4)>.5?1:-1,1.08,undefined,-.15);
    if(foot){
      person(170,4,-1,1.04,[84+30*reflect,210+38*reflect],.13);
      at(58,190,-.28+.28*reflect,()=>{
        panel(-53,-90,106,180,teal);panel(-47,-82,94,162,blue);
        line(-37,13,27,-76,mint,5);line(-35,52,42,-58,mint,3);
        fade(reflect,()=>{score(0,-43,2,teal);score(0,38,3,red)});
      },.23+.77*reflect,1);
      glint(82,177,23,s(6,9));
    }
  }};
}
