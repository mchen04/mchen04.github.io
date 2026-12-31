export default function umbrellas({s, person, at, panel, line, box, path, dot, star, glint, ink, red, blue, gold, teal, paper, sin, PI}, foot) {
  return {place:12,still:foot?6.9:4.7,draw(t){
    const post=foot?s(2,5):0, collect=foot?s(7,10):0;
    const x=foot?-93+99*post+103*collect:-127+164*s(1,7), y=foot?260-103*post+69*collect:217-40*sin(t*.56);
    if(foot){
      panel(-15,109,30,226,ink);panel(-64,85,128,145);panel(-53,96,106,124,teal);
      person(-136,1,1,1.18,[-78+62*(post-collect),243-62*(post-collect)],.11*post);
      const walk=-99*s(5,7);person(243+walk,2,-1,1.1,[200+walk-67*(post-collect)*s(5,7),241-62*(post-collect)],.13,walk);
    }else{
      person(-190,0,1,1.17,[-126,217],.15);dot(-190,157,29,paper,ink,17);box(-212,160,44,19,paper,ink,4);
    }
    at(x,y+(foot?0:65*s(6,8)),foot?0:.26*sin(t*3),()=>{panel(-25,-29,50,58,paper);line(-12,15,12,-12,ink,6);dot(11,-11,9,null,ink);star(-13,-14,7,red);dot(0,-26,5,gold,ink)});
    if(foot)glint(7,128,22,s(4.8,6.6));
    else for(let i=0;i<4;i++){
      const d=-162*s(i*.8+2,8+i), u=48+76*i+d;
      person(u,1+i,-1,.9,[u-34,241],0,d);
      line(u-34,241,u-34,105,ink,6);
      at(u-34,145+8*sin(t+i),0,()=>{
        path('M-76 12Q-49 -70 0 -53Q53 -62 76 12Q43 -8 25 12Q1 -9 -23 12Q-49 -8 -76 12Z',[red,teal,blue,gold][i],ink,4);
        path('M-23 10Q-19 -37 0 -53Q28 -12 25 12',null,paper,2);
      });
    }
  }};
}
