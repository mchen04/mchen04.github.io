export default function balance({ at, person, s, line, dot, path, box, panel, star, fade, glint, sin, wood, red, blue, teal, ink, gold, paper }, foot) {
  function jersey(x,y,c,z){ at(x,y,0,()=>{
    path('M-15 -33Q0 -14 15 -33L34 -19L26 -5L20 -9V31H-20V-9L-26 -5L-34 -19Z',c,ink,4);
    star(0,1,12,gold);line(-17,23,17,23,paper);
  },z); }
  return {place:5, still:foot?10:9,draw(t){
    const last=foot?1:s(5.5,7), take=foot?s(2,5):0, open=foot?s(7,10.5):0;
    const slope=.3*(last-s(4.8,7)*take), beam=109*Math.sin(slope);
    for(const side of [-1,1])panel(148+side*29+side*32*open,162,22,174,wood);
    panel(96,149,130,17,ink);person(184,3,-1,.96,[143+40*open,232],-.1*open);
    person(-207,foot?4:0,1,foot?.97:1.36,[-142,260-18*take],.2*last-.3*take);
    path('M-20 112L-45 334H5Z',wood,ink,4);
    at(-20,220,slope,()=>panel(-112,-6,224,12,ink));dot(-20,220,12,gold,ink);star(-20,220,9,ink);
    for(const side of [-1,1])panel(-20+side*104-41,221+side*beam,82,11,wood);
    for(let j=0;j<2;j++){
      const rise=foot?1:s(1+j*3.8,3+j*3.8);
      fade(rise,()=>person(61+j*44,1+j,-1,.65+rise*.33,undefined,.08,0,220+beam));
    }
    line(-112,-4,-112,119,ink,4);jersey(-112,145,blue,1.1);
    if(foot)jersey(-124-83*take,163+107*take-23*sin(3.14*take),teal,.73);
    glint(-20,220,27,foot?s(6,8.4):s(6,7.8));
  }};
}
