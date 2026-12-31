export default function drum({person, s, panel, path, line, dot, at, star, glint, sin, PI, red, ink, paper, gold, teal},foot){
  return {place:19,still:foot?9.8:7,draw(t){
    const flip=foot?s(1.8,5):0, grab=foot?s(5,9):s(4,7)-.35*s(8,10);
    const beat=(foot||t<6?sin(5*t):.65), lift=sin(grab*PI);
    person(-189,foot?3:0,1,1.26,[-123,213-39*beat],.1*beat);
    panel(-194,245,102,90,red);
    for(let j=0;j<3;j++)path(`M${-191+31*j} 250l16 77l16 -77`,null,gold,4);
    line(-124,213-39*beat,-97,200-39*beat,ink,7);dot(-97,200-39*beat,7,paper,ink);
    at(56,99,PI*flip,()=>path('M-117 -6H83V-22L121 0L83 22V6H-117Z',teal,ink,4));
    for(let i=0;i<3;i++){
      const x=-26+107*i, reach=(foot?i===2:i===0)?grab:0;
      person(x,i+1,-1,1.1,[x-28-17*reach,273-89*reach],-.17*reach);
    }
    const x=foot?-71+214*grab:-54-17*grab, y=foot?182-46*lift:261-69*grab;
    at(x,y,.22+PI*2*grab,()=>{
      panel(-9,-36,18,72,red);for(const a of [-28,28])dot(0,a,9,gold,ink);star(0,0,8);
    });
    glint(foot?143:-105,179,25,foot?s(8,11):s(5,8));
  }};
}
