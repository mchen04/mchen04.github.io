export default function bridge({s, person, panel, box, dot, star, line, path, glint, fade, sin, PI, teal, ink, gold, paper, red},foot){
  return {place:13,canal:true,still:foot?9.5:7.2,draw(t){
    const tug=foot?s(1.5,7):0, end=foot?-15+149*tug:-190+175*s(.7,6.7);
    for(const x of [-271,114]){
      panel(x,287,157,49,ink);for(let j=0;j<4;j++)box(x+16+j*32,301,14,24,gold);
    }
    panel(163,197,29,87,teal);panel(126,251,75,13,teal);line(188,265,188,286,ink,6);line(132,265,132,286,ink,6);
    person(-207,5,1,1.1,[-139,222],.14,0,287);
    if(foot)person(188,1,-1,1.11,[116,204+18*tug],-.16*tug,0,287);
    for(const x of [-171,-122])line(x,235,x,286,ink,9);
    if(foot)line(end,223,116,204+18*tug,gold,5);
    const sag=16*sin(tug*PI);
    path(`M-190 211Q-17 ${211+sag} ${end} 211v30Q-18 ${241+sag} -190 241Z`,teal,ink,4);
    line(-188,238,end,238,gold,2);dot(end,226,17,teal,ink);star(end,226,13);
    if(foot)for(let j=0;j<3;j++){
      const a=s(7+.8*j,9+.8*j);fade(a,()=>{panel(-128+a*(228-41*j),197-45*sin(PI*a),26,35,paper);star(-115+a*(228-41*j),214-45*sin(PI*a),10,red)});
    }
    glint(foot?130:167,216,20,s(6,9));
  }};
}
