/* Divas · colección de Navidad. Artwork drawn in local canvas coordinates. */
(function (root) {
  'use strict';
  const TAU = Math.PI * 2, PI = Math.PI;
  const art = [
    ['abeto-atelier','Abeto de satén','Botánica',100,136,tree],
    ['corona-joya','Corona de joyas','Botánica',124,124,wreath],
    ['esquina-invernal','Esquina de pino','Botánica',148,116,pineCorner],
    ['ramita-acebo','Acebo de terciopelo','Botánica',112,100,holly],
    ['guirnalda-botanica','Guirnalda del taller','Botánica',176,75,garland],
    ['esfera-acanalada','Esfera de seda','Esferas y hielo',98,120,ribbedOrb],
    ['esfera-arlequin','Esfera arlequín','Esferas y hielo',98,120,harlequin],
    ['remate-cristal','Gota de Murano','Esferas y hielo',70,140,finial],
    ['copo-filigrana','Copo de filigrana','Esferas y hielo',112,122,snowflake],
    ['estrella-facetada','Estrella facetada','Esferas y hielo',116,112,starJewel],
    ['lazo-saten','Lazo de satén','Lazos y regalos',134,91,satinBow],
    ['lazo-terciopelo','Lazo de terciopelo','Lazos y regalos',101,134,velvetBow],
    ['regalo-couture','Regalo de alta costura','Lazos y regalos',123,100,gift],
    ['torre-regalos','Torre de regalos','Lazos y regalos',114,139,giftTower],
    ['campanas-gemelas','Campanas gemelas','Luces y metales',132,112,bells],
    ['luces-perladas','Luces perladas','Luces y metales',176,80,lightString],
    ['candelabro','Candelabro de gala','Luces y metales',108,136,candlestick],
    ['arana-palacio','Araña de palacio','Luces y metales',136,135,chandelier],
    ['esquina-perlas','Esquina de perlas','Luces y metales',137,118,pearlCorner],
    ['baston-confiteria','Bastón de confitería','Dulces y brindis',83,128,candyCane],
    ['menta-rayada','Bombón de menta','Dulces y brindis',147,82,peppermint],
    ['galleta-especias','Galleta de especias','Dulces y brindis',106,124,gingerbread],
    ['copa-brindis','Copa de brindis','Dulces y brindis',108,124,coupe],
    ['pastel-nevado','Tarta nevada','Dulces y brindis',116,122,cake],
    ['cascanueces','Cascanueces de gala','Invierno',75,150,nutcracker],
    ['reno-dorado','Reno de oro','Invierno',141,128,reindeer],
    ['trineo-real','Trineo real','Invierno',151,81,sleigh],
    ['patin-hielo','Patín de hielo','Invierno',128,107,skate],
    ['casitas-nevadas','Villa nevada','Invierno',150,97,village]
  ];
  const items = art.map(([id,nombre,grupo,w,h]) => Object.freeze({id,nombre,grupo,aspect:w/h}));
  const entries = new Map(art.map(a => [a[0],a]));
  const paths = new Map();
  const counts = {M:2,L:2,C:6,Q:4,Z:0};
  // A deliberately small path vocabulary; no Path2D, images, text, or offscreen surfaces.
  function trace(c,d) {
    let ops=paths.get(d);
    if(!ops){
      const tok=d.match(/[MLCQZ]|-?(?:\d*\.\d+|\d+)(?:e[+-]?\d+)?/gi)||[];
      ops=[];
      for(let i=0;i<tok.length;){const k=tok[i++],n=counts[k];if(n===undefined)break;
        ops.push([k,...tok.slice(i,i+n).map(Number)]);i+=n;}
      if(paths.size<1300)paths.set(d,ops);
    }
    c.beginPath();
    for(const a of ops){switch(a[0]){case 'M':c.moveTo(a[1],a[2]);break;case 'L':c.lineTo(a[1],a[2]);break;case 'Q':c.quadraticCurveTo(a[1],a[2],a[3],a[4]);break;case 'C':c.bezierCurveTo(a[1],a[2],a[3],a[4],a[5],a[6]);break;case 'Z':c.closePath();}}
  }
  function paint(c,f,s,w=1){if(f){c.fillStyle=f;c.fill();}if(s&&w>0){c.strokeStyle=s;c.lineWidth=w;c.stroke();}}
  function path(c,d,f,s,w){trace(c,d);paint(c,f,s,w);}
  function poly(c,pts,f,s,w){c.beginPath();c.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)c.lineTo(pts[i][0],pts[i][1]);c.closePath();paint(c,f,s,w);}
  function line(c,pts,s,w=1){c.beginPath();c.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)c.lineTo(pts[i][0],pts[i][1]);paint(c,null,s,w);}
  function ell(c,x,y,rx,ry,f,s,w=1,rot=0){c.beginPath();c.ellipse(x,y,rx,ry,rot,0,TAU);paint(c,f,s,w);}
  function rect(c,x,y,w,h,f){c.fillStyle=f;c.fillRect(x,y,w,h);}
  function at(c,x,y,sx,sy,angle,fn){c.save();c.translate(x,y);if(angle)c.rotate(angle);if(sx!==1||sy!==1)c.scale(sx,sy);fn();c.restore();}
  function gradient(c,x0,y0,x1,y1,stops){const g=c.createLinearGradient(x0,y0,x1,y1);for(const [n,col] of stops)g.addColorStop(n,col);return g;}
  function radial(c,x0,y0,r0,x1,y1,r1,stops){const g=c.createRadialGradient(x0,y0,r0,x1,y1,r1);for(const [n,col] of stops)g.addColorStop(n,col);return g;}
  function ncolor(v,fallback){
    if(typeof v!=='string')return fallback;let s=v.trim();
    if(/^#[0-9a-f]{3,4}$/i.test(s))return '#'+[s[1],s[2],s[3]].map(k=>k+k).join('');
    if(/^#[0-9a-f]{6}(?:[0-9a-f]{2})?$/i.test(s))return s.slice(0,7);
    const rgb=/^rgba?\(\s*(\d+)\s*[, ]\s*(\d+)\s*[, ]\s*(\d+)/i.exec(s);
    return rgb?'#'+rgb.slice(1,4).map(v=>Math.min(255,+v).toString(16).padStart(2,'0')).join(''):fallback;
  }
  function mix(a,b,t){let v='#';for(const k of [1,3,5])v+=Math.round(parseInt(a.slice(k,k+2),16)*(1-t)+parseInt(b.slice(k,k+2),16)*t).toString(16).padStart(2,'0');return v;}
  function family(mid,dark,bright){return {mid,high:mix(mid,bright,.79),light:mix(mid,bright,.49),shade:mix(mid,dark,.45),deep:mix(mid,dark,.76)};}
  function palette(o){const a=ncolor(o.color,'#dc94b0'),b=ncolor(o.color2,'#d7aa62');return {
    a:family(a,'#391b39','#fff6f0'),b:family(b,'#493021','#fffbde'),
    leaf:family(mix('#477669',b,.12),'#092b34','#d8efd9'),
    snow:family(mix('#f4eee7',a,.16),'#827182','#ffffff'),
    berry:family(mix(a,'#9b2450',.42),'#431332','#ffe6de'),
    skin:family('#efc3a7','#926062','#fff1d9'),pastry:family(mix('#be7847',b,.18),'#542d2b','#ffe7b6'),
    ink:'#382637',ivory:'#fff8e8',white:'#fffcf5'
  };}
  function metal(c,x0,y0,x1,y1,q){return gradient(c,x0,y0,x1,y1,[[0,q.shade],[.16,q.mid],[.31,q.high],[.44,q.light],[.57,q.mid],[.71,q.shade],[.86,q.light],[1,q.deep]]);}
  function silk(c,x0,y0,x1,y1,q){return gradient(c,x0,y0,x1,y1,[[0,q.deep],[.22,q.shade],[.44,q.mid],[.59,q.high],[.7,q.mid],[1,q.shade]]);}
  function gleam(c,x,y,r,col='#fffcf1',rot=0){at(c,x,y,r,r,rot,()=>path(c,'M 0 -1 Q .09 -.13 .75 0 Q .09 .08 0 1 Q -.08 .12 -.75 0 Q -.09 -.08 0 -1 Z',col));}
  function bead(c,x,y,r,q){if(r<.35)return;const g=radial(c,x-r*.37,y-r*.46,0,x+.05*r,y+.12*r,r*1.04,[[0,q.high],[.17,q.light],[.48,q.mid],[.82,q.shade],[1,q.deep]]);ell(c,x,y,r,r,g,q.shade,Math.min(.75,r*.14));ell(c,x-r*.35,y-r*.43,r*.19,r*.105,'#fffcf0',null,0,-.4);}
  function facet(c,x,y,rx,ry,q,edge,angle=0){at(c,x,y,rx,ry,angle,()=>{
    const A=[0,-1],B=[.68,-.43],C=[.73,.28],D=[0,1],E=[-.72,.28],F=[-.67,-.4],G=[-.26,-.22],H=[.28,-.27],I=[.21,.32],J=[-.28,.26];
    poly(c,[A,B,C,D,E,F],q.mid,edge||q.shade,.095);poly(c,[A,B,H,G],q.high);poly(c,[A,G,F],q.light);poly(c,[F,G,J,E],q.mid);poly(c,[B,C,I,H],q.shade);poly(c,[G,H,I,J],q.light);poly(c,[D,J,I],q.high);poly(c,[D,E,J],q.shade);poly(c,[D,I,C],q.deep);line(c,[F,G,A],q.high,.055);
  });}
  function bez(p,t){const z=1-t;return [z*z*z*p[0]+3*z*z*t*p[2]+3*z*t*t*p[4]+t*t*t*p[6],z*z*z*p[1]+3*z*z*t*p[3]+3*z*t*t*p[5]+t*t*t*p[7]];}
  function strand(c,points,q,n=15,r=1.65,thread){c.beginPath();c.moveTo(points[0],points[1]);c.bezierCurveTo(...points.slice(2));paint(c,null,thread||q.shade,.85);for(let i=0;i<=n;i++){const [x,y]=bez(points,i/n);bead(c,x,y,r*(.82+.18*Math.sin(i*PI/n)),q);}}
  function five(c,x,y,ro,ri,q,p,turn=-PI/2){const a=[];for(let i=0;i<10;i++){const t=turn+i*PI/5,r=i%2?ri:ro;a.push([x+Math.cos(t)*r,y+Math.sin(t)*r]);}poly(c,a,q.mid,q.deep,Math.max(.6,ro*.034));for(let i=0;i<10;i++)poly(c,[[x,y],a[i],a[(i+1)%10]],[q.high,q.mid,q.light,q.shade,q.high,q.deep,q.mid,q.shade,q.light,q.deep][i]);for(let i=0;i<10;i+=2)line(c,[[x,y],a[i]],p||q.light,Math.max(.35,ro*.013));}
  function fir(c,p,x0,y0,x1,y1,width=1,shade=p.leaf){
    const dx=x1-x0,dy=y1-y0,l=Math.hypot(dx,dy),n=Math.max(7,Math.round(l/3.4));
    at(c,x0,y0,1,1,Math.atan2(dy,dx),()=>{
      path(c,`M 0 0 Q ${l*.45} ${-l*.035} ${l} 0`,null,shade.deep,Math.max(.8,l*.035));
      for(let k=0;k<n;k++){const t=(k+.35)/n,x=l*t,stem=-l*.055*t*(1-t),a=l*(.09+.205*(1-t))*width;for(const s of [-1,1]){const len=a*(.80+.18*Math.sin(k*2.27+s)),f=len*(.62+.17*Math.cos(k+s));
        c.beginPath();c.moveTo(x-1,stem);c.quadraticCurveTo(x+f*.43,stem+s*len*.37,x+f,stem+s*len);c.quadraticCurveTo(x+f*.24,stem+s*len*.73,x-1.5,stem+.25*s);c.closePath();paint(c,[shade.shade,shade.mid,shade.light,shade.mid,shade.deep][(k+(s>0?2:0))%5]);
      }}
      line(c,[[l*.1,-.1],[l*.52,-l*.012],[l,0]],shade.light,.55);
    });
  }
  function hollyLeaf(c,x,y,l,w,a,q){at(c,x,y,l/48,w/16,a,()=>{
    const d='M 0 0 Q 9 -2 11 -10 Q 17 -6 24 -13 Q 29 -9 34 -15 Q 40 -9 48 0 Q 40 4 37 12 Q 31 8 27 15 Q 22 10 16 13 Q 13 6 6 7 Z';
    path(c,d,gradient(c,15,-16,27,16,[[0,q.deep],[.48,q.mid],[.52,q.shade],[1,q.light]]),q.shade,.9);
    path(c,'M 2 0 Q 22 -1 46 0 M 12 0 L 16 -5 M 22 0 L 28 -7 M 31 0 L 36 -5 M 16 1 L 21 7 M 28 1 L 32 6',null,q.light,.78);
  });}
  function smallBow(c,x,y,s,p,a=0){at(c,x,y,s,s,a,()=>{
    path(c,'M -1 1 Q -8 12 -13 16 L -7 15 L -4 20 Q 0 11 2 3 M 2 1 Q 11 7 17 14 L 11 14 L 9 18 Q 4 11 1 3 Z',p.a.shade,p.a.deep,.6);
    path(c,'M 0 0 C -11 -12 -22 -11 -18 -2 C -19 7 -10 6 0 2 C 9 7 19 9 20 1 C 23 -8 11 -10 0 0 Z',silk(c,-4,-10,0,8,p.a),p.a.deep,.8);
    path(c,'M -15 -5 Q -9 -4 -3 1 M 5 1 Q 12 -2 17 -3',null,p.a.high,1);bead(c,1,1,3.1,p.b);
  });}
  function tree(c,p){
    path(c,'M 43 100 L 59 100 L 57 124 L 45 124 Z',metal(c,43,0,59,0,p.b),p.b.deep,.7);
    path(c,'M 33 118 Q 50 122 67 118 L 63 130 Q 50 135 37 130 Z',metal(c,31,0,69,1,p.b),p.b.shade,1);ell(c,50,118,18,3.5,p.b.light,p.b.shade,.8);
    const tier=(cx,top,w,h)=>at(c,cx,top,w/44,h/44,0,()=>{
      const d='M 0 0 C -4 10 -8 17 -18 23 L -14 23 Q -22 30 -31 34 L -25 34 Q -33 39 -44 41 Q -37 45 -26 43 L -29 45 Q -16 48 -8 44 Q -3 48 3 44 Q 14 48 22 44 L 20 42 Q 33 46 43 41 Q 33 38 25 32 L 30 33 Q 17 26 13 21 L 17 22 Q 6 12 0 0 Z';
      path(c,d,gradient(c,-30,0,33,18,[[0,p.a.deep],[.22,p.a.shade],[.43,p.a.mid],[.61,p.a.light],[.84,p.a.mid],[1,p.a.shade]]),p.a.shade,1.1);
      path(c,'M -37 41 Q -23 39 -13 32 M -26 42 Q -15 39 -7 32 M -13 44 Q -7 39 -3 35 M 2 43 Q 1 38 2 34 M 11 43 Q 7 38 6 34 M 25 42 Q 15 37 12 31 M 36 40 Q 26 36 20 30',null,p.a.light,.97);
      path(c,'M -34 40 Q -27 39 -24 37 M 12 38 L 17 41 M 27 37 L 33 40',null,p.snow.high,.74);
    });
    tier(50,55,45,54);tier(49.5,41,37,49);tier(50,31,28,39);tier(50,20,20,35);tier(50,14,12,27);
    strand(c,[37,45,43,52,52,56,63,56],p.b,9,1.2);strand(c,[29,65,41,76,58,81,75,81],p.b,14,1.25);strand(c,[18,87,32,97,53,104,69,105],p.b,16,1.25);
    [[50,34,2.4],[40,54,3.2],[59,62,2.9],[33,74,3.4],[52,83,3.2],[69,91,3.8],[24,95,3.6],[48,102,3]].forEach(([x,y,r],i)=>bead(c,x,y,r,i%3?p.b:p.snow));five(c,50,12,9,4,p.b);gleam(c,47,9,3.2);gleam(c,60,62,3);gleam(c,24,94,2.7);
  }
  function wreath(c,p){
    ell(c,62,61,44,44,null,p.leaf.deep,12);ell(c,62,61,45.5,45.5,null,p.b.mid,1.2);
    for(let i=0;i<26;i++){const a=i*TAU/26-.08,r=43+(i%3),x=62+Math.cos(a)*r,y=61+Math.sin(a)*r;
      const a2=a+.38,r2=53+(i%3);fir(c,p,x,y,62+Math.cos(a2)*r2,61+Math.sin(a2)*r2,1.3);
      fir(c,p,x,y,62+Math.cos(a+.41)*37,61+Math.sin(a+.41)*37,1.25);
      if(i%3===1){hollyLeaf(c,x,y,16,4.9,a+1.18,p.leaf);hollyLeaf(c,x,y,14,4.1,a+2.10,p.leaf);}}
    [[22,53],[31,32],[67,19],[90,31],[104,63],[89,94],[36,96],[18,70]].forEach(([x,y],i)=>{bead(c,x,y,i%3?3.8:4.7,i%2?p.a:p.b);bead(c,x+3.6,y+3.3,2.4,i%2?p.snow:p.a);if(i%2)bead(c,x+5,y-1.8,1.85,p.b);});
    smallBow(c,62,99,1.08,p,-.08);gleam(c,29.5,30,3.8);gleam(c,88,93,3.2);
  }
  function pineCorner(c,p){
    c.translate(16,7);c.scale(.91,.92);
    path(c,'M 8 105 C 14 74 25 34 13 12 C 39 20 88 12 141 16',null,p.b.shade,2.6);
    [[13,13,10,101,1],[14,14,24,77,.77],[12,13,42,60,.8],[13,13,59,45,.66],[13,13,88,30,.62],[12,12,119,18,.59],[52,17,141,12,.47],[11,53,7,108,.55]].forEach(a=>fir(c,p,...a));
    [[16,14,32,9,.72],[24,23,30,9,1.25],[39,19,27,8,-.18],[28,27,24,7,.47]].forEach(a=>hollyLeaf(c,...a,p.leaf));
    [[11,12,6],[19,12,4.3],[15,20,4.7],[44,28,3.4],[51,27,2.7],[22,50,3.9],[26,56,2.9],[76,18,2.5]].forEach(([x,y,r],i)=>bead(c,x,y,r,i===4||i===7?p.b:p.berry));
    path(c,'M 30 17 C 40 36 55 47 74 40 Q 82 37 78 34 C 75 32 71 37 77 37 M 16 33 C 28 56 33 68 23 80',null,p.b.light,1.1);gleam(c,13,10,4.4);gleam(c,47,27,2.6);
  }
  function holly(c,p){
    path(c,'M 22 89 Q 44 69 57 50 Q 77 32 94 17',null,p.b.shade,3);
    hollyLeaf(c,53,56,45,14,-2.25,p.leaf);hollyLeaf(c,56,55,51,14,-.77,p.leaf);hollyLeaf(c,50,62,43,14,2.94,p.leaf);hollyLeaf(c,56,60,45,14,.15,p.leaf);
    hollyLeaf(c,52,50,34,9,-1.41,p.leaf);[[58,56,8],[48,60,7],[56,66,6],[64,64,4]].forEach(([x,y,r],i)=>bead(c,x,y,r,i===3?p.b:p.berry));gleam(c,56,53,4,-.2);
  }
  function garland(c,p){
    path(c,'M 6 11 C 40 42 111 68 171 10',null,p.leaf.deep,6);
    const curve=[7,13,57,54,116,59,170,13];for(let i=1;i<22;i++){const t=i/22,dir=t<.5?-1:1,[x,y]=bez(curve,t),[xx,yy]=bez(curve,Math.max(0,Math.min(1,t+dir*.14)));fir(c,p,x,y,xx,yy+8,1.25);fir(c,p,x,y,xx,yy-5,1.02);if(i%3===0)hollyLeaf(c,x,y,13,3.8,Math.atan2(yy-y,xx-x)-.34,p.leaf);}
    strand(c,[9,15,26,36,48,55,81,46],p.b,17,1.5);strand(c,[83,46,111,62,148,45,167,20],p.b,17,1.5);
    [[18,21,3.1],[41,36,3.7],[62,44,3.2],[113,43,4],[142,35,3.2],[161,23,3]].forEach(([x,y,r],i)=>{bead(c,x,y,r,i%2?p.berry:p.b);bead(c,x+3.6,y+2.5,2,p.a);});
    smallBow(c,87,44,.92,p,.06);gleam(c,111,41,3.3);
  }
  function cap(c,p,x,y,s=1){at(c,x,y,s,s,0,()=>{
    ell(c,0,-7.3,4.1,6.9,null,p.b.deep,1.75);path(c,'M -2.8 -8 Q -2.3 -14 1 -13.8',null,p.b.high,.85);
    path(c,'M -9 -1 Q 0 -4 9 -1 L 10 6 L 7 5 L 5 7 L 2 5 L 0 7 L -3 5 L -6 7 L -9 5 Z',metal(c,-10,0,10,0,p.b),p.b.shade,1);
    path(c,'M -8 0 Q 0 -2 8 0 M -7 2 L -7 4 M -3 1 L -3 4 M 2 1 L 2 4 M 6 2 L 6 4',null,p.b.light,.83);
  });}
  function ribbedOrb(c,p){
    const x=49,y=69,r=43;bead(c,x,y,r,p.a);
    c.save();c.beginPath();c.ellipse(x,y,r,r,0,0,TAU);c.clip();
    for(let i=-3;i<4;i++){
      const a=i/4*PI/2,b=(i+1)/4*PI/2,pts=[];for(let j=0;j<=22;j++){const t=j*PI/22;pts.push([x+Math.sin(a)*r*Math.sin(t),y-Math.cos(t)*r]);}for(let j=22;j>=0;j--){const t=j*PI/22;pts.push([x+Math.sin(b)*r*Math.sin(t),y-Math.cos(t)*r]);}
      poly(c,pts,gradient(c,x+Math.sin(a)*r,0,x+Math.sin(b)*r,0,[[0,'rgba(44,17,37,.24)'],[.33,'rgba(255,244,234,.22)'],[.6,'rgba(255,244,234,.06)'],[1,'rgba(73,28,51,.20)']]));
      line(c,pts.slice(0,23),i%2?p.a.light:p.b.light,.68);
    }
    path(c,'M 17 48 Q 24 35 36 31 M 13 57 Q 13.5 52 15 49',null,'rgba(255,255,246,.8)',2.25);
    path(c,'M 11 83 Q 45 101 85 82 M 13 86 Q 50 104 83 86',null,p.b.light,.82);
    strand(c,[12,82,31,94,64,99,86,80],p.b,21,1.13);
    c.restore();cap(c,p,49,24,1.08);path(c,'M 49 9 Q 49 5 50 3',null,p.b.mid,1);gleam(c,29,39,4.1,-.12);
  }
  function harlequin(c,p){
    const cx=49,cy=69,r=42.5,project=(lon,lat)=>[cx+r*Math.sin(lon)*Math.cos(lat),cy-r*Math.sin(lat)];bead(c,cx,cy,r,p.a);
    c.save();c.beginPath();c.ellipse(cx,cy,r,r,0,0,TAU);c.clip();
    const H=PI/6,D=PI/3.15;
    for(let j=-3;j<=3;j++){const lat=j*H;for(let i=-3;i<=3;i++){
      const u=(i+(Math.abs(j)%2)*.5)*D;if(Math.abs(u)>PI/2+D/2)continue;
      const corners=[[u,lat+H],[u+D/2,lat],[u,lat-H],[u-D/2,lat]];
      const ps=[];for(let k=0;k<4;k++){const f=corners[k],t=corners[(k+1)%4];for(let n=0;n<6;n++){const s=n/6;ps.push(project(Math.max(-PI/2,Math.min(PI/2,f[0]+(t[0]-f[0])*s)),Math.max(-PI/2,Math.min(PI/2,f[1]+(t[1]-f[1])*s))));}}
      const tone=(j+12)%2?p.a:p.b;const center=project(u,lat);
      poly(c,ps,gradient(c,center[0]-12,center[1]-12,center[0]+12,center[1]+12,[[0,tone.high],[.45,tone.mid],[1,tone.shade]]),p.b.high,1.14);
      if((i+j)%2===0&&Math.abs(lat)<1.2&&Math.abs(u)<1.25){const s=project(u,lat);gleam(c,s[0],s[1],2.5,tone.high);}
    }}
    const shade=gradient(c,cx-r,cy,cx+r,cy,[[0,'rgba(56,19,41,.60)'],[.15,'rgba(83,36,48,.08)'],[.31,'rgba(255,255,249,.21)'],[.55,'rgba(255,255,249,0)'],[.83,'rgba(82,37,50,.12)'],[1,'rgba(53,18,42,.58)']]);rect(c,5,25,88,88,shade);c.restore();
    ell(c,cx,cy,r,r,null,p.b.shade,1.2);path(c,'M 15 52 Q 18 42 27 37',null,'rgba(255,255,242,.8)',2);cap(c,p,49,24,1.07);gleam(c,30,40,4.8,-.2);
  }
  function finial(c,p){
    cap(c,p,35,20,.97);const d='M 29 26 Q 24 29 26 34 C 27 39 17 40 13 48 C 7 58 13 68 23 72 Q 31 76 26 82 C 15 92 21 101 29 106 C 32 108 30 112 28 115 Q 27 118 32 121 Q 35 127 35 135 Q 38 125 39 121 Q 44 117 41 113 Q 38 108 42 105 C 51 99 53 90 44 83 Q 39 77 47 71 C 60 64 62 53 55 45 Q 52 40 45 38 Q 40 36 44 32 Q 46 28 40 26 Z';
    path(c,d,silk(c,10,0,59,2,p.a),p.b.shade,1.2);c.save();trace(c,d);c.clip();
    path(c,'M 26 38 Q 10 55 26 69 Q 21 51 31 39 Z M 33 39 Q 25 56 32 72 Q 31 52 35 38 Z M 42 39 Q 56 60 42 70 Q 51 54 39 39 Z',p.a.light);
    path(c,'M 18 50 Q 16 58 21 62 M 29 85 Q 23 94 30 100 M 36 87 Q 32 97 35 104',null,p.snow.high,1.55);
    path(c,'M 15 63 Q 30 77 53 63 M 22 98 Q 34 107 49 98',null,p.b.mid,1.4);
    [[26,35,18,3],[24,73,22,3.6],[26.5,80,16.5,2.9],[28,105.5,14,2.9],[29,117.3,12,2]].forEach(([x,y,w,h])=>{rect(c,x,y,w,h,metal(c,x,0,x+w,0,p.b));});c.restore();
    bead(c,35,124,2.9,p.b);gleam(c,24,44,4.3);gleam(c,30,90,2.3);
  }
  function snowflake(c,p){
    at(c,56,61,1,1,0,()=>{
      for(let i=0;i<6;i++)at(c,0,0,1,1,i*PI/3,()=>{
        path(c,'M -2 1 L -2 -32 L 0 -53 L 2 -32 L 2 1 Z',metal(c,-2,0,2,0,p.b),p.b.shade,.77);
        for(const s of [-1,1])at(c,0,0,s,1,0,()=>{
          path(c,'M 1 -13 L 15 -24 L 18 -33 L 14 -30 L 12 -25 L 1 -19 Z M 1 -29 L 10 -36 L 13 -44 L 9 -42 L 7 -37 L 1 -34 Z',p.b.light,p.b.shade,.75);
          facet(c,16,-29,2.7,5.9,p.a,p.b.mid,.38);facet(c,11,-41,2.2,4.2,p.snow,p.b.mid,.47);
        });
        facet(c,0,-49,4.7,9.1,i%2?p.snow:p.a,p.b.mid);path(c,'M 0 -12 L 6 -20 L 0 -27 L -6 -20 Z',null,p.b.mid,1.3);
      });
      for(let i=0;i<6;i++){const t=i*PI/3;bead(c,Math.sin(t)*8.2,Math.cos(t)*8.2,2.45,p.snow);}
      facet(c,0,0,9.2,10,p.a,p.b.shade);gleam(c,-2.2,-2.8,3.3);
    });
  }
  function starJewel(c,p){
    five(c,58,59,53,23.1,p.b,p.b.high);
    for(let i=0;i<5;i++){const a=-PI/2+i*TAU/5;at(c,58,59,1,1,a+PI/2,()=>{
      path(c,'M 0 -46 L -1 -34 M -1 -28 L -2 -21',null,p.b.high,.83);facet(c,0,-15,3.8,7.9,p.a,p.b.shade);
    });}
    bead(c,58,59,6.7,p.b);bead(c,58,59,4.3,p.a);gleam(c,55,56.5,4);gleam(c,59,23,2.8);
  }
  function satinBow(c,p){
    const q=p.a;
    path(c,'M 59 37 C 54 53 35 63 17 67 Q 22 72 28 73 L 23 83 C 50 80 65 61 70 43 Z',silk(c,32,59,48,83,q),q.deep,1.15);
    path(c,'M 68 38 C 77 54 101 52 119 64 L 111 69 L 113 80 C 96 75 76 69 64 47 Z',silk(c,89,51,83,77,q),q.deep,1.15);
    path(c,'M 28 75 Q 52 64 60 47 M 74 48 Q 89 65 105 68',null,q.light,1.3);
    path(c,'M 64 38 C 46 29 31 6 12 14 C 6 17 4 41 9 50 C 16 64 47 54 62 45 Z',silk(c,22,13,30,57,q),q.deep,1.5);
    path(c,'M 70 37 C 86 26 108 6 121 14 C 128 18 133 39 125 49 C 115 59 88 50 71 44 Z',silk(c,107,12,102,55,q),q.deep,1.5);
    path(c,'M 10 48 C 18 39 40 41 59 42 Q 30 58 16 54 Q 12 53 10 48 Z M 74 42 C 90 39 114 38 124 47 C 115 55 94 49 74 42 Z',q.deep);
    path(c,'M 14 22 C 21 15 38 27 53 38 M 15 27 C 25 23 31 28 39 32 M 80 37 C 93 27 108 16 116 18',null,q.high,2);
    path(c,'M 11 48 Q 31 38 59 42 M 75 42 Q 105 36 123 46',null,p.b.light,1.15);
    path(c,'M 60 34 Q 66 31 72 35 L 75 45 Q 70 51 61 47 Q 56 43 60 34 Z',metal(c,58,0,75,1,q),q.deep,1.15);path(c,'M 62 35 Q 64 40 62 44',null,q.high,1.3);bead(c,70,42,2.6,p.b);
  }
  function velvetBow(c,p){
    const q=p.a;
    path(c,'M 48 39 C 49 54 31 66 31 83 C 31 95 42 101 43 109 C 44 116 36 122 29 124 L 39 127 L 45 132 C 60 122 65 110 58 97 C 48 80 55 70 62 58 Q 68 46 58 40 Z',silk(c,33,0,66,4,q),q.deep,1.15);
    path(c,'M 56 40 C 67 60 86 62 83 78 Q 82 88 69 96 L 78 97 L 80 104 C 92 96 99 86 95 74 C 89 57 71 51 68 39 Z',silk(c,75,62,94,80,q),q.deep,1.2);
    path(c,'M 38 125 C 53 113 53 107 45 97 Q 34 82 45 67 M 71 52 C 92 71 94 80 82 92',null,p.b.mid,1.3);
    path(c,'M 49 44 C 32 43 8 35 6 18 C 4 9 12 3 22 6 C 38 7 50 25 55 39 Z',silk(c,16,31,36,10,q),q.deep,1.4);
    path(c,'M 56 38 C 62 22 71 9 84 9 C 98 10 101 28 89 41 C 81 50 68 47 60 46 Z',silk(c,66,19,93,41,q),q.deep,1.4);
    path(c,'M 10 15 Q 30 17 48 39 Q 26 32 17 24 Q 11 20 10 15 Z M 63 40 Q 79 22 92 21 C 94 32 81 43 67 43 Z',q.deep);
    path(c,'M 12 12 C 21 7 38 19 45 29 M 68 31 Q 80 16 90 16',null,q.light,2.2);path(c,'M 13 22 Q 28 34 45 39 M 67 43 Q 82 39 90 28',null,p.b.mid,1.1);
    path(c,'M 46 38 Q 52 32 59 36 Q 64 39 64 44 Q 58 49 51 49 Z',metal(c,45,0,65,0,p.b),p.b.deep,1);facet(c,55,41.3,5.7,6.4,p.berry,p.b.shade,-.38);gleam(c,52.5,38,2.3);
  }
  function box(c,p,w,h,q,pattern=0){
    const l=w*.51,r=w*.49,dy=w*.125,dep=w*.22,k=w*.13;
    const front=[[0,0],[l,dy],[w,0],[w,h],[l,h+dy],[0,h]];
    poly(c,front,q.mid,q.deep,.95);poly(c,[[0,0],[l,dy],[l,h+dy],[0,h]],gradient(c,0,0,l,h,[[0,q.light],[.55,q.mid],[1,q.shade]]));poly(c,[[l,dy],[w,0],[w,h],[l,h+dy]],gradient(c,l,0,w,h*.4,[[0,q.shade],[.67,q.mid],[1,q.shade]]));
    c.save();c.beginPath();c.moveTo(0,0);for(const a of front.slice(1))c.lineTo(...a);c.closePath();c.clip();
    if(pattern===1){for(let i=-2;i<15;i++)line(c,[[i*w*.12,-2],[i*w*.12-w*.28,h+dy+2]],q.light,Math.max(1,w*.024));}
    else{for(let row=0;row<3;row++)for(let j=1;j<10;j++){const x=(j+(row%2)*.45)*w*.095,y=h*.20+row*h*.28+dy*(1-Math.abs(x-l)/l);if(pattern===2)ell(c,x,y,.95,.95,q.high);else if(j%2)gleam(c,x,y,w*.023,q.high);}}
    c.restore();
    poly(c,[[0,-1],[w*.48,-dep],[w,-1],[l,dy]],q.light,q.shade,.95);
    poly(c,[[0,-1],[l,dy],[w,-1],[w,h*.11],[l,dy+h*.11],[0,h*.11]],metal(c,0,0,w,dep*.34,q),q.shade,.9);
    const z=w*.29;poly(c,[[z,-z/l*dep*.23+dy*.56],[z+k,dy*.86],[z+k,h+dy*.86],[z,h+dy*.56]],metal(c,z,0,z+k,0,p.b),p.b.shade,.6);
    poly(c,[[z,dy*.56],[z+k,dy*.86],[w*.81,-dep*.37],[w*.69,-dep*.61]],p.b.light,p.b.mid,.6);
    poly(c,[[w*.68,dy*.67],[w*.78,dy*.46],[w*.78,h+dy*.46],[w*.68,h+dy*.67]],metal(c,w*.68,0,w*.78,0,p.b),p.b.shade,.55);
    poly(c,[[w*.68,dy*.67],[w*.78,dy*.46],[w*.30,-dep*.59],[w*.19,-dep*.4]],p.b.mid,p.b.shade,.55);
    line(c,[[0,h],[l,h+dy],[w,h]],q.light,.8);
  }
  function gift(c,p){
    c.translate(0,-17);
    at(c,9,48,1,1,.015,()=>box(c,p,104,46,p.a,0));smallBow(c,61,35,1.02,p,-.13);
    path(c,'M 66 38 Q 80 47 74 57',null,p.b.deep,1);at(c,74,58,1,1,.25,()=>{path(c,'M -2 0 L 5 0 L 7 4 L 7 17 L -4 17 L -4 4 Z',p.snow.high,p.b.shade,.7);ell(c,1,3,1,1,p.b.deep);gleam(c,1.5,10,2.9,p.b.mid);});gleam(c,46,72,3.6);
  }
  function giftTower(c,p){
    at(c,6,84,1,1,-.025,()=>box(c,p,99,34,p.a,1));at(c,19,57,1,1,.04,()=>box(c,p,77,32,p.b,2));
    at(c,34,33,1,1,-.045,()=>box(c,p,52,25,p.a,0));smallBow(c,60,22,.72,p,-.2);gleam(c,38,51,3.2);gleam(c,88,95,2.6);
  }
  function bell(c,p,x,y,s,ang,q){at(c,x,y,s,s,ang,()=>{
    ell(c,0,-1.5,3,5,null,p.b.shade,2.6);
    path(c,'M -21 40 C -14 32 -13 22 -11 13 C -9 4 -6 1 0 1 C 7 1 11 6 12 15 C 14 28 16 34 22 40 L 23 43 C 13 51 -12 51 -23 43 Z',metal(c,-21,0,21,2,q),q.deep,1.05);
    path(c,'M -17 35 Q -11 26 -10 19 M -9 14 Q -8 8 -5 6',null,q.high,1.7);
    path(c,'M -19 36 Q -1 43 18 36 M -20 38 Q -1 45 20 38',null,p.b.light,1.05);
    ell(c,0,43,23,6.2,q.deep,p.b.shade,1.2);ell(c,0,42.8,21,4.5,gradient(c,-19,40,21,46,[[0,q.shade],[.7,q.deep],[1,q.mid]]));
    bead(c,1,46.1,4.6,p.b);path(c,'M -21 43 Q -10 50 5 48.7 Q 15 48.5 22 44',null,p.b.high,1.15);
  });}
  function bells(c,p){
    path(c,'M 67 20 C 60 26 49 34 43 46 M 67 20 C 79 25 83 38 86 46',null,p.b.shade,3.4);
    bell(c,p,52,36,1.12,.43,p.b);bell(c,p,78,34,1.18,-.40,p.a);
    hollyLeaf(c,64,28,31,7.4,-2.84,p.leaf);hollyLeaf(c,70,25,26,7,-.36,p.leaf);smallBow(c,66,26,1.06,p,-.03);
    gleam(c,29,70,5);gleam(c,98,66,3.3);
  }
  function bulb(c,p,x,y,a,q,s=1){at(c,x,y,s,s,a,()=>{
    path(c,'M 0 -3 L 0 3',null,p.b.deep,1.7);
    path(c,'M -3 5 Q -3 8 -5 12 C -9 19 -4 25 0 28 C 4 24 9 19 5 12 Q 3 8 3 5 Z',radial(c,-2,13,0,1,17,13,[[0,q.high],[.32,q.light],[.65,q.mid],[1,q.deep]]),q.shade,.9);
    path(c,'M -1 6 L -1 12 Q -4 15 -1 18 Q 0 21 1 17 Q 4 15 1 12 L 1 7',null,p.b.light,.68);
    path(c,'M -3 12 Q -5 15 -4 18',null,p.white,1.14);path(c,'M -3.4 2.5 L 3.4 2.5 L 3.4 7 L -3.4 7 Z',metal(c,-4,0,4,0,p.b),p.b.shade,.65);
    line(c,[[-3,4],[3.1,4]],p.b.light,.64);
  });}
  function lightString(c,p){
    const cord=[5,9,49,39,111,55,171,9];c.beginPath();c.moveTo(cord[0],cord[1]);c.bezierCurveTo(...cord.slice(2));paint(c,null,p.b.deep,3.0);
    path(c,'M 6 8 C 52 36 109 54 171 8 M 7 12 C 52 35 111 61 171 12',null,p.b.light,1.02);
    for(let i=0;i<9;i++){const t=.035+i*.116,[x,y]=bez(cord,t),angle=(t-.5)*.72+.14*Math.sin(i*1.8);bulb(c,p,x,y,angle,[p.a,p.b,p.snow][i%3],i%2?.78:1.02);}
    gleam(c,32,39,3.2);gleam(c,107,56,3.8);
  }
  function wax(c,p,x,y,h,q,flame=1){at(c,x,y,1,1,0,()=>{
    path(c,`M -4.2 0 Q 0 1.7 4.2 0 L 4.2 ${h} Q 0 ${h+2} -4.2 ${h} Z`,gradient(c,-4,0,5,0,[[0,q.shade],[.27,q.light],[.55,q.high],[1,q.mid]]),q.shade,.7);
    path(c,'M -4 1 C -2 1 -3 6 -1.5 6 C .2 6 -1 2 1 2 Q 3 2 4 1',null,q.high,1.25);
    line(c,[[0,0],[.4,-3.5]],p.ink,.95);at(c,0,-2,flame,flame,0,()=>{
      path(c,'M 0 0 C -5 -2 -3.6 -7 .5 -13 Q .2 -9 2.4 -6 C 4.3 -2.6 2.5 -.2 0 0 Z',gradient(c,0,-12,0,1,[[0,p.b.mid],[.43,p.b.high],[.76,p.b.light],[1,p.a.shade]]),p.b.mid,.55);path(c,'M -.3 -1 Q -1.7 -3 .4 -6 Q 2 -2 0 -1 Z',p.ivory);
    });
  });}
  function sconce(c,p,x,y,sz){at(c,x,y,sz,sz,0,()=>{
    path(c,'M -8 0 Q 0 2 8 0 Q 6 6 2 6 L 1 10 L -1 10 L -2 6 Q -6 6 -8 0 Z',metal(c,-8,0,8,0,p.b),p.b.shade,.7);ell(c,0,0,8.5,1.5,p.b.light,p.b.shade,.65);
  });}
  function candlestick(c,p){
    const arms='M 54 98 C 53 87 47 81 36 81 C 18 82 16 73 17 62 M 54 99 C 58 84 62 80 74 81 C 92 83 94 71 92 62';
    path(c,arms,null,p.b.deep,5.4);path(c,arms,null,p.b.mid,3.7);path(c,arms,null,p.b.high,1.02);
    path(c,'M 49 45 Q 54 47 58 45 L 57 68 Q 61 77 57 83 Q 54 86 58 98 L 57 108 L 62 116 L 45 116 L 51 108 L 50 99 Q 54 89 50 83 Q 46 76 51 67 Z',metal(c,46,0,61,0,p.b),p.b.shade,.95);
    [[17,38,25],[54,23,24],[92,37,26]].forEach(([x,y,h],i)=>{wax(c,p,x,y,h,i===1?p.a:p.snow,i===1?1.1:.88);sconce(c,p,x,y+h+.4,1);});
    bead(c,54,79,5.8,p.b);facet(c,54,79,3.5,4.2,p.a,p.b.shade);
    path(c,'M 50 109 Q 54 106 58 109 Q 56 115 66 118 L 73 122 L 73 124 L 35 124 L 36 121 L 43 118 Q 52 115 50 109 Z',metal(c,35,0,73,0,p.b),p.b.shade,1);ell(c,54,124,23,4.3,metal(c,31,0,77,1,p.b),p.b.shade,1);path(c,'M 34 125 Q 53 131 75 125',null,p.b.high,1.3);gleam(c,51,78,3.2);
  }
  function chandelier(c,p){
    path(c,'M 68 5 L 68 20',null,p.b.shade,1.6);for(let i=0;i<3;i++)ell(c,68,7+i*4,1.9,2.8,null,p.b.mid,.8);
    path(c,'M 61 23 Q 68 20 75 23 Q 71 27 70 29 L 66 29 Q 65 25 61 23 Z',metal(c,60,0,76,0,p.b),p.b.shade,.75);
    const cascade='M 68 28 C 58 34 61 57 49 60 C 39 63 35 54 38 50 M 68 28 C 77 34 75 55 86 60 C 95 64 101 57 98 51 M 67 33 C 55 51 48 69 28 68 Q 16 69 17 60 M 69 33 C 82 53 90 70 109 68 Q 122 69 119 59';
    path(c,cascade,null,p.b.shade,3.1);path(c,cascade,null,p.b.light,1.55);
    strand(c,[16,63,23,91,51,90,66,71],p.snow,15,1.65,p.b.mid);strand(c,[70,71,89,91,114,90,120,64],p.snow,15,1.65,p.b.mid);
    strand(c,[35,57,41,72,54,72,66,61],p.a,10,1.32);strand(c,[70,61,80,73,96,72,101,56],p.a,10,1.32);
    path(c,'M 67 32 L 65 53 Q 60 59 65 65 L 64 74 L 60 82 Q 68 87 76 82 L 72 74 L 71 65 Q 76 60 71 53 L 69 32 Z',metal(c,60,0,76,0,p.b),p.b.shade,.75);
    const drops=[[17,61,5.5,10],[30,77,4.6,7.8],[43,81,5.3,10.8],[54,78,3.3,7],[68,85,9.8,18],[81,78,3.3,7],[93,81,5.3,10.8],[106,77,4.6,7.8],[119,61,5.4,10]];
    drops.forEach(([x,y,rx,ry],i)=>{const bottom=i===4?12:6;line(c,[[x,y],[x,y+bottom]],p.b.mid,1);bead(c,x,y+bottom-1,1.8,p.b);facet(c,x,y+bottom+ry,rx,ry,i%2?p.snow:p.a,p.b.mid);});
    [17,37,98,119].forEach((x,i)=>{bead(c,x,i===1||i===2?49.5:59.5,3.7,p.b);});facet(c,68,44,5,8.4,p.a,p.b.mid);gleam(c,65,108,4.4);gleam(c,41,92,3.1);
  }
  function pearlCorner(c,p){
    const a=[6,104,11,60,22,24,53,10],b=[6,79,26,49,40,33,89,9],d=[7,54,33,30,72,21,130,9];
    path(c,'M 5 111 C 12 51 14 14 52 6 C 73 1 105 10 132 5 M 5 95 C 9 45 7 21 26 11',null,p.b.shade,1.45);
    path(c,'M 9 71 C 13 27 22 10 59 8 C 55 21 40 29 23 30 Q 24 16 42 13 Q 34 22 19 29 M 12 47 C 17 33 28 31 33 34 Q 25 43 12 47',null,p.b.light,1.55);
    strand(c,a,p.snow,21,2.05,p.b.mid);strand(c,b,p.a,23,1.75,p.b.mid);strand(c,d,p.snow,29,1.83,p.b.mid);
    [[9,87,3.35,7],[16,60,3.65,6.5],[34,37,3.5,7.5],[61,25,3.1,6.4],[92,17,3.1,6],[120,11,2.6,4.9]].forEach(([x,y,rx,ry],i)=>{line(c,[[x,y],[x,y+4]],p.b.mid,.75);facet(c,x,y+4+ry,rx,ry,i%2?p.a:p.snow,p.b.mid);});
    at(c,19,17,.8,.8,.3,()=>{for(let i=0;i<5;i++){const t=TAU*i/5;facet(c,Math.sin(t)*5.5,Math.cos(t)*5.5,3,5,p.a,p.b.mid,-t);}bead(c,0,0,3,p.b);});gleam(c,45,13,3.2);gleam(c,10,83,2.7);
  }
  function candyCane(c,p){
    const d='M 14 37 C 11 21 19 7 35 5 C 54 2 70 14 69 32 L 62 114 C 62 121 57 124 52 123 C 46 123 43 119 44 113 L 52 32 C 53 25 48 20 41 20 C 34 20 30 24 30 31 C 31 37 30 43 23 44 Q 16 44 14 37 Z';
    path(c,d,gradient(c,14,0,71,8,[[0,p.snow.shade],[.17,p.snow.high],[.42,p.snow.light],[.6,p.snow.high],[.89,p.snow.mid],[1,p.snow.shade]]),p.a.deep,1.15);c.save();trace(c,d);c.clip();
    for(let i=0;i<5;i++){const y=46+i*17.1;path(c,`M 40 ${y+2} Q 55 ${y+4} 72 ${y-6} L 72 ${y+1.5} Q 56 ${y+13} 40 ${y+10} Z`,silk(c,45,0,70,2,p.a));path(c,`M 40 ${y+12} Q 55 ${y+16} 72 ${y+5}`,null,p.b.mid,1.15);}
    path(c,'M 12 26 Q 20 31 31 29 L 33 35 Q 22 38 12 33 Z M 17 12 Q 27 15 31 26 L 35 21 Q 32 12 24 7 Z M 38 4 Q 44 12 42 21 L 48 23 Q 51 12 48 4 Z M 56 9 Q 58 19 51 26 L 54 32 Q 65 24 65 16 Z M 68 26 Q 60 34 51 34 L 50 41 Q 64 39 70 35 Z',p.a.mid);
    path(c,'M 17 26 Q 18 14 28 11 M 53 13 Q 65 17 64 31 M 62 42 L 56 105',null,'rgba(255,255,249,.68)',1.6);c.restore();
    hollyLeaf(c,53,74,18,5,-.79,p.leaf);smallBow(c,51,73,.63,p,-.27);gleam(c,26,13,3.4);
  }
  function peppermint(c,p){
    const q=p.a;const wrap=(x,flip)=>at(c,x,41,flip,1,0,()=>{
      path(c,'M 0 -7 C -8 -8 -18 -18 -32 -20 L -29 -11 L -35 -6 L -29 -1 L -35 6 L -28 9 L -29 19 C -17 17 -10 7 0 7 Z',metal(c,-27,-17,-13,18,p.b),p.b.shade,1.15);
      path(c,'M -30 -16 L -3 -1 M -29 -7 L -4 0 M -28 3 L -3 1 M -27 13 L -2 3',null,p.b.light,1.1);ell(c,-1,0,3.2,8.7,q.shade,p.b.shade,.8);path(c,'M -2 -5 L 1 5',null,p.b.light,1.15);
    });wrap(39,1);wrap(108,-1);
    const x=73.5,y=41,r=35;ell(c,x,y,r,r,p.snow.high,p.b.shade,1.3);
    at(c,x,y,1,1,0,()=>{for(let i=0;i<7;i++)at(c,0,0,1,1,i*TAU/7,()=>{
      path(c,'M 0 0 C -13 -5 -19 -18 -12 -32.6 Q -3 -36.2 3.8 -34.7 C -8 -25 -9 -10 0 0 Z',silk(c,-17,-10,3,-28,q));
      path(c,'M -1 -2 C -10 -12 -11 -25 -4 -33',null,q.light,.85);
    });});
    ell(c,x,y,32.8,32.8,null,'rgba(255,255,247,.64)',1.4);path(c,'M 45 32 Q 49 20 62 14 M 44 38 L 45 34',null,p.white,1.65);ell(c,x,y,2,2,p.snow.high);gleam(c,50,21,3.5);
  }
  function gingerbread(c,p){
    const q=p.pastry,d='M 37 45 C 23 35 29 14 44 8 C 59 2 77 12 78 28 Q 79 39 70 46 L 86 41 C 100 37 107 53 96 60 L 77 68 L 77 79 L 86 99 C 93 114 78 122 69 111 L 56 95 L 43 111 C 34 123 19 115 24 102 L 32 80 L 32 69 L 14 64 C 0 60 5 42 17 44 Z';
    path(c,d,radial(c,46,38,0,55,65,64,[[0,q.light],[.48,q.mid],[.8,q.mid],[1,q.shade]]),q.deep,2);
    path(c,'M 35 28 C 37 17 50 11 61 15 M 12 53 Q 11 58 18 59 M 30 106 Q 28 113 35 112 M 77 112 Q 83 113 82 107',null,q.high,1.25);
    path(c,'M 17 47 Q 16 51 20 53 Q 24 55 21 60 M 88 44 Q 91 47 87 50 Q 83 53 88 57 M 25 99 Q 29 97 32 101 Q 34 104 38 102 Q 41 101 44 105 M 67 106 Q 71 105 71 101 Q 73 98 77 100 Q 80 101 83 98',null,p.snow.high,2.6);
    ell(c,46,29,2.35,2.7,p.ink);ell(c,64,28.5,2.35,2.7,p.ink);ell(c,45.4,28.3,.62,.62,p.snow.high);ell(c,63.4,27.7,.62,.62,p.snow.high);
    ell(c,41,35.5,3.2,2,p.a.mid);ell(c,69.3,34.7,3.2,2,p.a.mid);path(c,'M 48 37 Q 55 44 62 36',null,p.snow.high,2.05);
    smallBow(c,54,51,.56,p);bead(c,55,66,3.5,p.a);bead(c,55,76.5,3.45,p.snow);bead(c,55,86.5,2.9,p.a);
    [[34,41],[38,24],[72,23],[16,56],[74,85],[45,87],[28,108],[81,104],[74,56],[57,20]].forEach(([x,y],i)=>ell(c,x,y,.65,.48,i%2?q.shade:q.high));
  }
  function coupe(c,p){
    path(c,'M 51 64 Q 54 67 57 64 L 56 91 Q 56 104 62 109 L 72 111 L 73 114 L 34 114 L 35 111 L 46 108 Q 51 105 52 91 Z',metal(c,48,0,58,0,p.snow),p.b.shade,.85);
    ell(c,54,113.4,23,4.1,gradient(c,0,110,0,118,[[0,p.snow.high],[.45,p.snow.light],[1,p.b.mid]]),p.b.shade,.95);path(c,'M 35 114 Q 51 118 72 114 M 53.5 71 L 53.5 96',null,p.snow.high,1.2);
    const bowl='M 9 39 Q 12 56 33 65 Q 46 70 54 70 Q 62 70 76 64 Q 93 57 99 39 Q 59 45 9 39 Z';
    path(c,bowl,gradient(c,9,40,99,40,[[0,'rgba(229,225,232,.68)'],[.2,'rgba(255,255,250,.30)'],[.5,'rgba(255,255,247,.13)'],[.9,'rgba(255,253,246,.44)'],[1,'rgba(202,188,201,.75)']]),p.b.shade,1.3);
    c.save();trace(c,bowl);c.clip();path(c,'M 10 45 Q 53 52 98 44 L 98 71 L 10 72 Z',gradient(c,0,44,0,70,[[0,p.a.light],[.52,p.a.mid],[.84,p.a.shade],[1,p.b.light]]));ell(c,54,45.5,43,3.4,p.a.high,p.b.light,.68);
    [[30,53,1.3],[35,57,.9],[42,52,1.2],[62,57,1],[65,53,1.4],[69,59,1],[59,64,.95],[26,49,.7],[74,51,1.1]].forEach(([x,y,r])=>ell(c,x,y,r,r,null,p.snow.high,.63));
    path(c,'M 17 44 Q 22 57 41 64 M 87 45 Q 83 55 75 59',null,'rgba(255,255,248,.85)',1.65);c.restore();
    ell(c,54,39.4,45.2,4.9,null,p.b.mid,1.25);path(c,'M 10 39 Q 26 35 52 35 M 66 35 Q 86 35 97 39',null,p.snow.high,1.3);
    path(c,'M 72 45 L 96 13',null,p.b.shade,1.45);bead(c,92,18.7,4.2,p.berry);bead(c,86,27,4.5,p.a);fir(c,p,81,34,86,9,.8);gleam(c,79,39.7,4.1);gleam(c,42,114,2.8);
  }
  function cake(c,p){
    path(c,'M 54 92 Q 60 94 64 92 L 63 102 Q 64 108 69 109 L 77 112 Q 59 118 40 112 Q 49 108 52 107 Q 55 103 54 92 Z',metal(c,48,0,71,0,p.b),p.b.shade,.8);ell(c,58,113,19,3,p.b.light,p.b.shade,.8);
    ell(c,58,88,52,8.2,metal(c,7,0,111,1,p.b),p.b.shade,1.05);path(c,'M 8 88 Q 53 103 109 88',null,p.b.high,1.05);
    const tier=(x,y,w,h,q)=>{
      path(c,`M ${x-w} ${y} Q ${x} ${y-10} ${x+w} ${y} L ${x+w} ${y+h} C ${x+w-7} ${y+h+8} ${x-w+7} ${y+h+8} ${x-w} ${y+h} Z`,gradient(c,x-w,0,x+w,0,[[0,q.shade],[.15,q.mid],[.47,q.light],[.84,q.mid],[1,q.shade]]),q.shade,.95);
      ell(c,x,y,w,5.7,p.snow.high,q.shade,.85);
      at(c,x-w,y,w/40,1,0,()=>path(c,'M 0 0 C 9 4 17 4 23 4 Q 24 12 27 12 C 30 12 28 6 32 5 Q 37 6 42 5 Q 43 16 46 16 C 50 16 47 5 51 5 Q 57 5 61 4 Q 64 11 66 10 Q 68 9 68 4 Q 77 3 80 0 L 80 -1 C 59 4 16 5 0 -1 Z',p.snow.high,p.snow.light,.65));
      for(let i=0;i<=18;i++){const t=i/18,xx=x-w+2+(2*w-4)*t,yy=y+h+4.3*Math.sin(t*PI);bead(c,xx,yy,1.42,i%3?p.snow:p.b);}
    };
    tier(58,65,43,17,p.a);tier(58,45,29,15,p.a);
    path(c,'M 19 68 Q 28 81 37 72 Q 45 85 57 73 Q 69 84 80 71 Q 88 79 97 67',null,p.snow.high,1.1);
    fir(c,p,58,43,44,24,.84);fir(c,p,58,43,69,24,.74);fir(c,p,67,42,80,32,.74);
    [[43,42,4],[50,39,4.5],[59,42,5.3],[67,38,4],[73,42,3.1]].forEach(([x,y,r],i)=>bead(c,x,y,r,i%3?p.berry:p.b));five(c,58,24,8,3.5,p.b);line(c,[[58,32],[58,37]],p.b.shade,1.1);gleam(c,56,21,2.3);
  }
  function nutcracker(c,p){
    const q=p.a,g=p.b,n=p.snow;
    // Slim boots, trousers, and a lathe-turned display base.
    path(c,'M 25 101 L 37 101 L 35 129 L 26 129 Z M 39 101 L 50 101 L 50 129 L 41 129 Z',silk(c,24,0,50,0,g),g.deep,1.05);
    path(c,'M 26 119 Q 31 117 36 119 L 35 133 Q 36 138 31 138 L 19 138 Q 17 133 26 131 Z M 40 119 Q 46 117 50 119 L 50 131 Q 59 133 56 138 L 42 138 Q 39 137 41 132 Z',gradient(c,20,0,57,0,[[0,p.ink],[.25,q.deep],[.52,p.ink],[.83,q.shade],[1,p.ink]]),p.ink,.9);
    path(c,'M 25 120.5 L 35 120.5 M 41 120.5 L 50 120.5',null,g.light,1.3);ell(c,37.5,140,24,3.8,metal(c,13,0,62,0,g),g.deep,1);path(c,'M 14 140 L 14 143 Q 38 148 61 143 L 61 140 Q 38 145 14 140 Z',g.shade,g.deep,.8);
    path(c,'M 23 69 Q 37 63 52 69 L 50 87 L 53 101 Q 37 109 22 101 L 25 87 Z',silk(c,21,0,52,1,q),q.deep,1.15);
    path(c,'M 25 91 Q 37 94 50 91 L 51 95 Q 36 98 24 95 Z',p.ink,g.shade,.65);rect(c,34,92,7,4.4,g.mid);rect(c,35.6,93.1,3.8,2.1,p.ink);
    for(let i=0;i<3;i++){const yy=73+i*5.2;path(c,`M 30 ${yy} Q 37 ${yy+4} 45 ${yy}`,null,g.high,1.22);bead(c,30,yy,1.4,g);bead(c,45,yy,1.4,g);}
    for(const s of [-1,1])at(c,37,0,s,1,0,()=>{
      path(c,'M 13 68 Q 21 65 24 73 L 26 89 L 21 94 L 16 91 L 14 80 Z',silk(c,13,0,26,0,q),q.deep,.9);path(c,'M 17 87 L 25 86 L 26 92 L 18 94 Z',metal(c,17,0,26,0,g),g.shade,.65);bead(c,22,97,4.2,p.skin);
      path(c,'M 13 68 Q 15 64 20 65 Q 24 65 25 70 L 24 73 L 14 72 Z',metal(c,13,0,26,0,g),g.shade,.67);for(let k=0;k<4;k++)line(c,[[15+k*2.4,71],[15.6+k*2.4,75]],g.light,.86);
      for(let j=0;j<3;j++){ell(c,17.5-j*.8,44+j*5.2,4.3,4.4,n.mid,n.shade,.72);ell(c,16.6-j*.8,43+j*5.2,2.4,1.9,n.high);}
    });
    path(c,'M 23 38 Q 37 33 51 38 L 50 54 Q 47 62 41 65 Q 37 68 31 65 Q 25 62 24 55 Z',gradient(c,23,0,51,0,[[0,p.skin.shade],[.32,p.skin.light],[.73,p.skin.mid],[1,p.skin.shade]]),p.skin.shade,.85);
    path(c,'M 27 46 Q 29 43.5 33 45 M 41 45 Q 45 43 48 45.5',null,p.ink,1.44);ell(c,31,48,1.6,2,p.ink);ell(c,44,48,1.6,2,p.ink);ell(c,26.9,51.8,2.2,1.6,q.mid);ell(c,47.7,51.8,2.2,1.6,q.mid);
    path(c,'M 36 48 L 34.8 53.7 Q 37.3 55 39.4 53.3',null,p.skin.shade,1.1);
    path(c,'M 37 55 Q 33 52 30 55 Q 26 58 23 55 Q 24 62 31 60 Q 36 59 37 57 Q 42 63 49 59 Q 52 57 52 55 Q 48 58 45 55 Q 41 52 37 55 Z',p.ink);
    path(c,'M 31 60 L 44 60 L 42 64 L 33 64 Z',p.snow.high,p.skin.shade,.45);line(c,[[37,60.5],[37,63]],p.skin.shade,.55);
    path(c,'M 31 65 Q 38 68 43 65 Q 42 70 37 73 Q 32 69 31 65 Z',p.snow.high,p.snow.shade,.72);
    path(c,'M 22 18 Q 37 12 52 18 L 50 39 Q 37 43 24 39 Z',silk(c,22,0,54,1,q),q.deep,1);path(c,'M 22 18 Q 37 13 52 18 L 53 21 Q 38 17 22 22 Z M 24 34 Q 36 38 51 34 L 51 39 Q 37 43 23 39 Z',metal(c,20,0,53,0,g),g.shade,.7);
    path(c,'M 38 17 C 34 10 39 5 44 3 C 44 8 43 12 38 17 Z',n.high,g.shade,.65);five(c,37.4,27,5.8,2.7,g);gleam(c,35.5,25.3,2.1);
  }
  function reindeer(c,p){
    const q=p.b;
    at(c,0,0,1,1,0,()=>{
      // The branching antlers are narrower away from the brow.
      path(c,'M 100 44 C 99 32 91 25 84 16 Q 80 11 81 6 M 95 30 Q 83 29 75 21 M 88 22 Q 87 14 89 9 M 81 26 Q 76 26 70 22 M 106 41 C 109 30 115 19 112 7 M 110 29 Q 123 22 126 14 M 114 20 Q 120 15 119 8 M 119 24 Q 127 23 131 18',null,q.deep,2.85);
      path(c,'M 100 43 Q 98 30 85 17 M 106 39 Q 114 25 113 10 M 108 31 Q 118 25 124 18 M 95 30 Q 84 28 77 23',null,q.light,1.1);
    });
    path(c,'M 31 75 C 37 80 44 84 46 92 L 36 102 L 31 117 L 26 118 L 28 112 L 30 99 L 36 91 Q 25 86 25 80 Z M 74 77 L 84 84 L 88 96 L 97 99 L 103 106 L 100 109 L 93 103 L 84 101 L 78 91 L 69 88 Z',q.shade,q.deep,1.2);
    const body='M 13 66 Q 18 70 24 66 C 32 59 42 60 55 62 C 71 66 77 59 84 48 L 93 38 Q 94 34 96 32 Q 104 36 108 40 L 120 43 Q 124 44 123 48 Q 118 53 113 53 L 104 54 Q 98 57 96 64 Q 89 82 77 84 Q 66 92 49 84 Q 42 84 39 89 L 28 100 L 20 115 L 14 119 L 10 117 L 16 112 L 23 97 L 29 84 Q 25 84 22 79 Q 18 75 19 73 Q 12 72 10 68 Q 9 64 9 61 Z';
    path(c,body,gradient(c,19,52,96,100,[[0,q.shade],[.20,q.light],[.43,q.mid],[.7,q.light],[.94,q.shade],[1,q.deep]]),q.deep,1.25);
    path(c,'M 73 77 Q 81 78 82 83 L 85 92 L 97 87 Q 101 85 105 87 L 114 92 L 114 96 L 109 95 L 105 92 L 100 91 L 86 99 Q 81 101 79 95 L 75 88 L 68 86 Z',metal(c,70,78,99,96,q),q.deep,1.02);
    path(c,'M 97 39 Q 86 31 83 34 Q 83 40 95 44 Z',q.mid,q.deep,.9);path(c,'M 94 40 Q 90 36 86 35',null,p.a.mid,1.2);
    path(c,'M 109 42 Q 113 39 116 39 Q 115 44 111 46',q.light,q.shade,.72);ell(c,108,45.1,1.65,1.35,p.ink);ell(c,108.4,44.8,.45,.4,p.snow.high);ell(c,121,46.1,2.5,1.9,p.ink);path(c,'M 115 50 Q 118 50 119 49',null,q.deep,.7);
    path(c,'M 87 50 Q 93 57 101 58 L 98 63 Q 91 62 84 55 Z',p.a.mid,p.a.deep,.8);for(let i=0;i<4;i++)bead(c,87+i*3.3,54.2+i*1.7,1.25,p.b);bead(c,94.5,65.3,3.1,p.b);
    path(c,'M 29 68 C 40 62 49 66 60 67 M 80 68 Q 85 64 88 59',null,q.high,1.55);gleam(c,61,67.2,3.1);
  }
  function sleigh(c,p){
    c.translate(0,-15);
    const q=p.a,g=p.b;
    path(c,'M 29 66 L 40 81 Q 46 87 51 87 M 55 70 L 61 83 M 94 66 L 87 83 M 111 57 Q 104 75 95 82',null,g.shade,4.3);path(c,'M 29 66 L 41 82 M 55 70 L 61 82 M 111 58 Q 105 75 95 82',null,g.high,1.4);
    at(c,31,41,.54,.54,-.21,()=>box(c,p,66,36,p.b,2));smallBow(c,48,31,.36,p,-.24);at(c,59,33,.56,.56,.08,()=>box(c,p,60,42,p.a,1));smallBow(c,76,27,.41,p,-.11);
    const d='M 12 36 C 29 36 37 42 41 51 Q 55 58 74 56 C 87 56 94 49 101 39 C 110 25 121 21 133 24 C 141 26 143 34 139 39 Q 134 44 130 40 Q 127 37 130 35 Q 133 32 135 35 Q 137 30 130 29 C 120 28 118 42 111 53 C 102 70 85 77 61 76 C 38 76 26 66 23 54 Q 20 43 12 41 Z';
    path(c,d,silk(c,45,37,55,84,q),g.deep,1.4);
    path(c,'M 13 37 C 30 38 37 45 41 51 Q 68 66 88 52 Q 97 47 103 37 C 111 25 123 22 133 25 Q 140 27 140 33',null,g.light,2.7);
    path(c,'M 28 55 C 35 75 70 78 92 69 M 43 62 C 39 56 34 60 39 64 C 47 71 72 72 86 64 Q 92 60 89 58 Q 87 56 85 60',null,g.mid,1.4);
    path(c,'M 13 78 C 11 85 16 88 24 88 L 93 88 C 111 87 120 81 128 69 Q 134 59 139 63 Q 144 68 138 72',null,g.deep,5.0);path(c,'M 13 77 C 11 83 16 86 23 86 L 92 86 C 110 86 118 81 126 69 Q 133 57 139 62 Q 144 67 138 70',null,g.light,2.9);
    gleam(c,103,39,3.4);gleam(c,53,86,2.9);
  }
  function skate(c,p){
    const g=p.b,q=p.a,n=p.snow;
    path(c,'M 22 76 L 29 77 L 27 88 L 40 90 L 41 84 L 47 83 L 46 92 L 83 92 Q 87 88 89 82 L 96 81 L 92 92 Q 109 91 115 84 L 115 89 Q 113 96 102 97 L 36 99 Q 19 99 12 93 L 10 88 Q 15 91 22 91 Z',metal(c,0,79,0,100,g),g.deep,1.1);
    path(c,'M 14 93 Q 27 100 43 97 L 99 95 Q 110 95 115 90',null,n.high,1.25);
    path(c,'M 22 71 L 48 73 L 45 84 Q 34 83 22 80 Z',gradient(c,0,71,0,85,[[0,g.deep],[.45,g.mid],[.58,g.shade],[1,g.deep]]),g.deep,.9);
    const d='M 20 12 Q 36 17 48 12 L 52 28 Q 51 40 59 48 Q 69 58 84 60 Q 101 58 112 66 Q 119 74 111 79 Q 97 86 75 83 Q 56 81 43 76 Q 32 79 20 75 Q 16 67 19 55 Q 23 36 20 12 Z';
    path(c,d,gradient(c,17,18,89,83,[[0,q.shade],[.23,q.mid],[.48,q.light],[.73,q.mid],[1,q.shade]]),q.deep,1.22);
    path(c,'M 24 23 Q 31 25 35 23 Q 40 42 52 51 Q 53 55 48 57 Q 39 57 34 52 Q 30 64 21 65 Q 21 46 24 39 Z',q.light,q.shade,.9);
    path(c,'M 47 26 Q 48 40 60 50 Q 67 56 83 60 L 79 65 Q 59 61 50 53 Q 41 44 39 29 Z',q.shade,q.deep,.95);
    path(c,'M 20 11 Q 34 15 47 10 Q 52 10 52 16 L 51 22 Q 44 24 39 23 Q 32 27 26 23 Q 21 24 18 21 Q 16 14 20 11 Z',gradient(c,0,9,0,27,[[0,n.high],[.62,n.light],[1,n.shade]]),n.shade,.9);
    path(c,'M 21 17 Q 27 21 32 20 M 36 19 Q 41 20 47 16',null,n.high,1.65);
    [[43,29,50,27],[45,35,52,32],[48,41,55,37],[51,46,58,43],[56,51,63,48],[63,55,69,52]].forEach(([x,y,a,b])=>{ell(c,x,y,1.12,1.1,g.deep);ell(c,a,b,1.12,1.1,g.deep);line(c,[[x,y],[a,b]],n.high,1.62);});
    path(c,'M 49 27 C 52 19 63 18 60 23 Q 58 28 50 28 C 58 24 65 27 62 30 Q 58 32 51 29 M 53 28 Q 62 32 65 39',null,n.high,1.4);
    path(c,'M 42 74 Q 78 89 109 78 M 87 64 Q 100 62 108 68',null,q.high,1.45);path(c,'M 21 73 Q 34 76 42 73 Q 78 87 105 79 Q 112 78 115 74 L 115 78 Q 109 86 84 86 Q 63 85 42 78 Q 28 81 20 77 Z',g.shade,g.deep,.62);gleam(c,94,94,2.7);
  }
  function village(c,p){
    const cottage=(x,y,w,h,q,roof,snowP,door)=>at(c,x,y,w/36,h/54,0,()=>{
      path(c,'M 3 24 L 18 8 L 33 24 L 33 50 Q 18 54 3 51 Z',gradient(c,3,0,34,0,[[0,q.shade],[.25,q.light],[.83,q.mid],[1,q.shade]]),q.shade,.82);
      path(c,'M 23 10 L 23 1 L 28 1 L 28 15 Z',q.shade,q.deep,.85);path(c,'M 22 .5 Q 25 -1 29 .5 L 29 3 L 22 3 Z',snowP.high,snowP.shade,.65);
      path(c,'M -1 25 L 18 5 L 37 24 L 33 27 L 18 13 L 3 28 Z',roof.mid,roof.deep,1);
      path(c,'M -1 24 L 17 4 Q 18 3 19 5 L 37 22 L 35 24 Q 32 25 30 21 Q 28 22 25 17 Q 22 18 20 14 L 18 11 Q 15 13 13 17 Q 10 17 8 21 Q 5 20 3 25 Q 1 27 -1 26 Z',snowP.high,snowP.shade,.7);
      ell(c,18,20,2.6,2.8,p.b.high,p.b.shade,.7);line(c,[[18,18],[18,22]],p.b.shade,.55);
      for(const xx of [7,24]){rect(c,xx,31,5.4,8,p.b.shade);rect(c,xx+.65,31.75,4.1,6.45,p.b.high);line(c,[[xx+2.7,31.9],[xx+2.7,38.2]],p.b.shade,.6);line(c,[[xx+.6,35.25],[xx+4.8,35.25]],p.b.shade,.55);path(c,`M ${xx-.6} 39 Q ${xx+2.4} 40 ${xx+6.2} 39`,null,snowP.high,1.15);}
      path(c,'M 14 52 L 14 39 Q 18 34 22 39 L 22 52 Z',door.mid,door.shade,.95);bead(c,20.4,44,1,p.b);path(c,'M 2 50 Q 6 48 9 51 Q 13 49 16 51 Q 23 53 27 50 Q 33 48 35 51 L 35 53 L 2 54 Z',snowP.high);
    });
    path(c,'M 6 78 C 23 68 42 72 63 74 Q 92 68 111 72 Q 133 74 144 81 Q 136 86 116 84 C 101 93 67 91 51 88 Q 23 90 6 83 Z',gradient(c,0,72,0,90,[[0,p.snow.high],[.65,p.snow.light],[1,p.snow.shade]]),p.snow.shade,.75);
    cottage(8,38,44,43,p.b,p.a,p.snow,p.berry);cottage(92,31,42,51,p.a,p.b,p.snow,p.berry);cottage(49,14,50,72,p.a,p.berry,p.snow,p.b);
    const pine=(x,y,s)=>at(c,x,y,s,s,0,()=>{path(c,'M 0 0 L -5 11 L -3 11 L -8 18 L -5 18 L -10 24 Q 0 28 10 24 L 5 18 L 8 18 L 3 11 L 5 11 Z',p.leaf.mid,p.leaf.shade,1);path(c,'M -5 11 Q -1 10 0 6 Q 1 10 4 11 M -6 18 Q -3 18 -2 16 M 0 23 Q 4 24 7 22',null,p.snow.high,1.2);});
    pine(11,60,.70);pine(135,53,.99);pine(39,67,.64);
    path(c,'M 26 83 Q 37 85 40 83 M 84 86 Q 97 82 109 84 M 119 82 L 128 83',null,p.snow.high,1.45);gleam(c,77,17,2.9,p.b.high);gleam(c,105,28,1.9,p.b.light);
  }
  function draw(c,id,w,h,options={}){
    const a=entries.get(id);if(!a||!c||!Number.isFinite(w)||!Number.isFinite(h)||w<=0||h<=0)return false;
    const o=options||{},nw=a[3],nh=a[4],k=Math.min(w/nw,h/nh);
    c.save();try{
      c.scale(o.stretch?w/nw:k,o.stretch?h/nh:k);c.translate(-nw/2,-nh/2);c.lineCap='round';c.lineJoin='round';
      a[5](c,palette(o));
    }finally{c.restore();}
    return true;
  }
  const api=Object.freeze({items:Object.freeze(items),draw});
  if(typeof module==='object'&&module.exports)module.exports=api;
  if(root)root.DivasNavidadArt=api;
})(typeof window!=='undefined'?window:null);
