export default function ledger({person, s, sin, PI, at, table, line, path, panel, box, dot, star, glint, glow, fade, gold, red, teal, ink, paper},foot){
  return {place:22,still:foot?9.6:7,draw(t){
    const sleeve=foot?1:s(3,6), tip=foot?1:s(5.5,7.2), check=foot?s(2,5):0;
    const count=foot?s(5,10):s(.4,4.3), tilt=foot?.31*(1-s(.7,3)):sleeve*.31;
    person(-169,8,1,1.33,[-90+42*count,235-70*count],.21*check);
    person(189,3,-1,1.12,[137-(foot?53:130)*sleeve,241-40*sleeve],.13*sleeve);
    table(-121,256,270);
    if(foot)fade(check,()=>{
      panel(-104,116,101,98,paper);for(let j=0;j<4;j++)line(-91,134+j*18,-34,134+j*18,ink,3);
      path('M-35 190L-25 201L-10 168',null,teal,5);
    });
    for (let j=0;j<7;j++) {
      const down=tip*(foot?1-s(4.5+j*.76,5.8+j*.76):1), x=-19+down*(13+j*20);
      dot(x,262-(j%2)*5*down-13*j*(1-down),17,j%2?teal:red,ink,7);star(x,258-13*j*(1-down),4);
    }
    at(68,267,tilt,()=>{
      panel(-21,-9,42,10,ink);box(-10,-84,20,75,paper,ink,4);line(0,-86,0,-94,ink);
      glow(0,-112,106);path(`M0 -89Q-17 -102 ${5*sin(6*t)} -134Q19 -95 0 -89Z`,gold,red,2);
    });
    glint(-18,173,23,foot?s(9,11.4):s(4,6));
  }};
}
