export default function street({s, person, at, panel, box, line, path, dot, star, glint, table, fade, sin, PI, ink, teal, paper, red, gold, blue},foot){
  return {place:16,still:foot?9.6:8,draw(){
    const shift=foot?s(2.5,8.7):0, edge=67+78*shift;
    person(-199,foot?5:4,1,1.24,[-137,219],.13);
    if(!foot)person(197,3,-1,1.1,[126,159+35*s(4,8)],-.13*s(6,9));
    table(-160,324,270);
    for(let i=0;i<3;i++){
      const z=foot?1:s(.6+i,2.1+i), x=i*63-129;
      at(x,256,0,()=>{
        panel(0,-69,55,69,paper);box(8,-51,14,23,blue);box(31,-36,16,36,teal);
        path('M-8 -69L26 -101L62 -69Z',i%2?teal:red,ink);
      },1,z);
    }
    const beam=foot?1:s(4,7);
    fade(beam,()=>at(-92,150-49*(1-beam),-.25*(1-beam),()=>{panel(0,-6,222,15);star(210,0,9)}));
    panel(-155,251,312,19,paper);
    for(let j=0;j<29;j++)line(-141+j*10,253,-141+j*10,258+(j%4===0?8:2),ink,2);
    line(edge,109,edge,254,shift>.84?teal:red,5);dot(edge,105,14,ink,gold);star(edge,105,11);
    if(foot)person(143+69*shift,2,-1,1.15,[edge,251],.22*(1-shift),69*shift);
    glint(edge,152,27,foot?s(6.3,10):s(6,8.5));
  }};
}
