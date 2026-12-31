export default function crossing({person, s, panel, path, line, box, dot, at, book, star, glint, fade, glow, sin, ink, red, gold, blue, paper, teal},foot){
  return {place:15,canal:true,still:foot?8.6:4,draw(t){
    const sail=foot?1:s(4.5,11), open=foot?s(1,5):0, light=foot?s(5.4,8.6):0;
    const deck=284+3*sin(1.6*t)*sail;
    if(!foot){
      path('M118 271L134 89H168L186 271Z',paper,ink,4);panel(121,96,59,46,ink);
      path('M115 97L150 61L187 97Z',red,ink);glow(151,117,65);star(151,117,18);
      fade(s(5,9),()=>{for(let i=0;i<5;i++)dot(213-93*sail+i*6,112+i*34,109,blue,null,53)});
      panel(-267,deck,123,38,ink);
    }
    const x=-61+99*sail, walk=foot?0:132*s(.6,4), px=x-144+walk+(foot?132:0);
    person(px,5,1,1.1,[px+52+36*open,deck-86],.12,walk,deck);
    if(!foot)book(px+52,deck-86,.84,.5);
    panel(x+34,deck-63,98,14,teal);panel(x+43,deck-49,78,53,ink);
    panel(x+44,deck-49,76*(1-.9*open),49);star(x+49,deck-26,6);
    if(foot)fade(open,()=>{
      const y=deck-17-69*open;glow(x+86,y,92*light+1);
      book(x+86,y,1.12,open);line(x+94,y-23,x+125,y-31,red,5);glint(x+115,y-31,26,s(7,10));
    });
    at(x,deck,0,()=>{
      path('M-183 0H188L143 42H-128Z',teal,ink,4);line(-169,10,166,10,gold,4);
      for(let j=-3;j<=3;j++)dot(j*35,25,7,paper,ink);
      path('M-185 42Q-144 27 -127 41T-71 41T-14 41T33 41T95 41T167 40',null,paper,4);
    });
  }};
}
