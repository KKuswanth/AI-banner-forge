'use strict';
const { createCanvas, registerFont } = require('canvas');
const GIFEncoder = require('gif-encoder-2');

// Register Windows system fonts so canvas renders them correctly
const WFONTS = 'C:\\Windows\\Fonts\\';
[
  ['impact.ttf',   {family:'Impact'}],
  ['impact.ttf',   {family:'impact'}],
  ['georgia.ttf',  {family:'Georgia'}],
  ['georgiab.ttf', {family:'Georgia',weight:'bold'}],
  ['georgiai.ttf', {family:'Georgia',style:'italic'}],
  ['trebuc.ttf',   {family:'Trebuchet MS'}],
  ['trebucbd.ttf', {family:'Trebuchet MS',weight:'bold'}],
  ['arial.ttf',    {family:'Arial'}],
  ['arialbd.ttf',  {family:'Arial',weight:'bold'}],
].forEach(function(f){try{registerFont(WFONTS+f[0],f[1]);}catch(e){}});

const wrapText = (ctx, text, x, y, maxW, lh) => {
  const words = String(text).split(' '); let line = '', cy = y;
  for (let n = 0; n < words.length; n++) {
    const t = line + words[n] + ' ';
    if (ctx.measureText(t).width > maxW && n > 0) { ctx.fillText(line.trim(), x, cy); line = words[n] + ' '; cy += lh; } else line = t;
  }
  ctx.fillText(line.trim(), x, cy); return cy;
};
const rr = (ctx, x, y, w, h, r) => {
  ctx.beginPath(); ctx.moveTo(x+r,y); ctx.lineTo(x+w-r,y); ctx.quadraticCurveTo(x+w,y,x+w,y+r);
  ctx.lineTo(x+w,y+h-r); ctx.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
  ctx.lineTo(x+r,y+h); ctx.quadraticCurveTo(x,y+h,x,y+h-r);
  ctx.lineTo(x,y+r); ctx.quadraticCurveTo(x,y,x+r,y); ctx.closePath();
};
const starPath = (ctx, cx, cy, spikes, ro, ri) => {
  let rot = (Math.PI/2)*3, step = Math.PI/spikes;
  ctx.beginPath(); ctx.moveTo(cx, cy-ro);
  for (let i=0;i<spikes;i++) { ctx.lineTo(cx+Math.cos(rot)*ro,cy+Math.sin(rot)*ro); rot+=step; ctx.lineTo(cx+Math.cos(rot)*ri,cy+Math.sin(rot)*ri); rot+=step; }
  ctx.lineTo(cx, cy-ro); ctx.closePath();
};
// ─── Date & Venue Renderer (shared by all templates) ────────────────────────
function drawDateVenue(ctx, W, H, date, venue, bgColor, textColor) {
  if (!date && !venue) return;
  ctx.save();
  // Bottom info bar
  var barH = Math.round(H * 0.072);
  var barY = H - barH;
  ctx.fillStyle = bgColor || 'rgba(0,0,0,0.65)';
  ctx.fillRect(0, barY, W, barH);
  // Separator line
  ctx.strokeStyle = textColor || '#FFD700';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, barY); ctx.lineTo(W, barY); ctx.stroke();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  var midY = barY + barH / 2;
  var parts = [];
  if (date) parts.push('📅  ' + date);
  if (venue) parts.push('📍  ' + venue);
  ctx.fillStyle = textColor || '#FFD700';
  ctx.font = 'bold ' + Math.round(W * 0.022) + 'px Georgia';
  ctx.shadowColor = 'rgba(0,0,0,0.8)';
  ctx.shadowBlur = 6;
  ctx.fillText(parts.join('     |     '), W / 2, midY);
  ctx.shadowBlur = 0;
  ctx.restore();
}


const selectTemplate = (occasion, businessContext) => {
  const kw = (occasion + ' ' + businessContext).toLowerCase();
  if (kw.includes('diwali') || kw.includes('deepavali')) return 'diwali';
  if (kw.includes('ramzan') || kw.includes('ramadan') || kw.includes('eid')) return 'ramzan';
  if (kw.includes('christmas') || kw.includes('xmas')) return 'christmas';
  if (kw.includes('new year')) return 'newyear';
  if (kw.includes('theatre') || kw.includes('movie') || kw.includes('cinema') || kw.includes('show') || kw.includes('stage')) return 'theatre';
  if (kw.includes('restaurant') || kw.includes('food') || kw.includes('dining') || kw.includes('cafe') || kw.includes('bakery')) return 'restaurant';
  if (kw.includes('gym') || kw.includes('fitness') || kw.includes('sport')) return 'gym';
  if (kw.includes('fashion') || kw.includes('clothing') || kw.includes('boutique') || kw.includes('apparel')) return 'fashion';
  if (kw.includes('corporate') || kw.includes('tech') || kw.includes('business') || kw.includes('summit') || kw.includes('conference')) return 'corporate';
  if (kw.includes('birthday') || kw.includes('party') || kw.includes('celebration')) return 'birthday';
  if (kw.includes('sale') || kw.includes('discount') || kw.includes('offer') || kw.includes('deal')) return 'sale';
  if (kw.includes('wedding') || kw.includes('marriage') || kw.includes('bridal')) return 'wedding';
  if (kw.includes('launch') || kw.includes('product') || kw.includes('arrival')) return 'launch';
  return 'generic';
};
const generateBanner = async (occasion, message, subHeadline, size, businessContext, format, date, venue) => {
  size=size||'1080x1080'; businessContext=businessContext||''; date=date||''; venue=venue||''; format=format||'png';
  const [W,H]=size.split('x').map(n=>parseInt(n,10)||1080);
  const canvas=createCanvas(W,H); const ctx=canvas.getContext('2d');
  const tpl=selectTemplate(occasion,businessContext);
  const fns={diwali:tDiwali,ramzan:tRamzan,christmas:tChristmas,newyear:tNewYear,theatre:tTheatre,restaurant:tRestaurant,gym:tGym,fashion:tFashion,corporate:tCorporate,birthday:tBirthday,sale:tSale,wedding:tWedding,launch:tLaunch,generic:tGeneric};
  const draw=(p)=>(fns[tpl]||tGeneric)(ctx,W,H,message,subHeadline,occasion,p,date,venue);
  if(format==='gif'){
    const enc=new GIFEncoder(W,H); enc.start(); enc.setRepeat(0); enc.setDelay(50); enc.setQuality(10);
    for(let i=0;i<30;i++){draw(i/30);enc.addFrame(ctx);} enc.finish(); return enc.out.getData();
  }
  draw(0); return canvas.toBuffer('image/png');
};function tDiwali(ctx,W,H,headline,sub,title,p,date,venue){
  var bg=ctx.createLinearGradient(0,0,W,H);
  bg.addColorStop(0,"#1A0000");bg.addColorStop(0.35,"#5C0A0A");bg.addColorStop(0.65,"#7B1A00");bg.addColorStop(1,"#1A0000");
  ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
  var cg=ctx.createRadialGradient(W/2,H*0.45,0,W/2,H*0.45,W*0.65);
  cg.addColorStop(0,"rgba(255,160,0,0.22)");cg.addColorStop(1,"rgba(0,0,0,0)");
  ctx.fillStyle=cg;ctx.fillRect(0,0,W,H);
  // Mandala rings
  ctx.save();ctx.translate(W/2,H/2);ctx.rotate(p*Math.PI*0.3);
  for(var r=90;r<W*0.72;r+=62){var al=0.04+(r/W)*0.05;ctx.strokeStyle="rgba(255,200,50,"+al+")";ctx.lineWidth=r<280?7:3;ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.stroke();for(var j=0;j<12;j++){var a2=(j/12)*Math.PI*2;ctx.fillStyle="rgba(255,200,50,"+(al*2.5)+")";ctx.beginPath();ctx.arc(Math.cos(a2)*r,Math.sin(a2)*r,3,0,Math.PI*2);ctx.fill();}}
  ctx.restore();
  // Rangoli
  ctx.save();ctx.translate(W/2,H-75);
  var rC=["#FF6B00","#FFD700","#FF1744","#E040FB","#00BCD4","#76FF03"];
  for(var ring=1;ring<=5;ring++){var petals=ring*8;for(var i=0;i<petals;i++){var angle=(i/petals)*Math.PI*2,rad=ring*24;ctx.fillStyle=rC[ring%rC.length];ctx.globalAlpha=0.5;ctx.beginPath();if(rad>0)ctx.ellipse(Math.cos(angle)*rad,Math.sin(angle)*rad,9,4,angle,0,Math.PI*2);ctx.fill();}}
  ctx.globalAlpha=1;ctx.fillStyle="#FFD700";ctx.shadowColor="#FFD700";ctx.shadowBlur=18;ctx.beginPath();ctx.arc(0,0,11,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;ctx.restore();
  // Fireworks
  var fwP=[[W*0.1,H*0.1],[W*0.9,H*0.08],[W*0.5,H*0.05],[W*0.22,H*0.2],[W*0.78,H*0.18]];
  var fwC=["#FFD700","#FF6B00","#FF1744","#E040FB","#00E5FF"];
  for(var fi=0;fi<fwP.length;fi++){var fx=fwP[fi][0],fy=fwP[fi][1],ph=(p+fi*0.19)%1,frad=ph*W*0.13,fal=Math.max(0,1-ph*1.5);ctx.save();ctx.translate(fx,fy);for(var fj=0;fj<16;fj++){var fa=(fj/16)*Math.PI*2;ctx.strokeStyle=fwC[fi%fwC.length];ctx.globalAlpha=fal;ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(Math.cos(fa)*frad*0.2,Math.sin(fa)*frad*0.2);ctx.lineTo(Math.cos(fa)*frad,Math.sin(fa)*frad);ctx.stroke();ctx.fillStyle="#FFF";ctx.globalAlpha=fal*0.7;ctx.beginPath();ctx.arc(Math.cos(fa)*frad,Math.sin(fa)*frad,2.5,0,Math.PI*2);ctx.fill();}ctx.globalAlpha=1;ctx.restore();}
  // Border
  ctx.strokeStyle="#D4A017";ctx.lineWidth=7;ctx.strokeRect(20,20,W-40,H-40);
  ctx.strokeStyle="#FF8C00";ctx.lineWidth=2;ctx.strokeRect(34,34,W-68,H-68);
  ctx.strokeStyle="rgba(212,160,23,0.3)";ctx.lineWidth=1;ctx.strokeRect(44,44,W-88,H-88);
  // Corner lotus
  [[50,50],[W-50,50],[50,H-50],[W-50,H-50]].forEach(function(c){ctx.save();ctx.translate(c[0],c[1]);for(var li=0;li<8;li++){ctx.save();ctx.rotate((li/8)*Math.PI*2);ctx.fillStyle=li%2===0?"#FFD700":"#FF8C00";ctx.beginPath();ctx.ellipse(0,-17,5,13,0,0,Math.PI*2);ctx.fill();ctx.restore();}ctx.fillStyle="#FFD700";ctx.shadowColor="#FFD700";ctx.shadowBlur=10;ctx.beginPath();ctx.arc(0,0,8,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;ctx.restore();});
  // Diyas
  function diya(lx,chainLen,swing){ctx.save();ctx.translate(lx,0);ctx.rotate(Math.sin(p*Math.PI*2)*0.1*swing);ctx.strokeStyle="rgba(212,160,23,0.7)";ctx.setLineDash([3,5]);ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,chainLen);ctx.stroke();ctx.setLineDash([]);for(var b=20;b<chainLen;b+=18){ctx.fillStyle=b%36===20?"#FF8C00":"#FFD700";ctx.beginPath();ctx.arc(0,b,3,0,Math.PI*2);ctx.fill();}var fp=14+Math.sin(p*Math.PI*8)*6;ctx.shadowColor="#FF8C00";ctx.shadowBlur=fp;ctx.fillStyle="#FFEB3B";ctx.beginPath();ctx.moveTo(0,chainLen-4);ctx.quadraticCurveTo(-9,chainLen-24,0,chainLen-42);ctx.quadraticCurveTo(9,chainLen-24,0,chainLen-4);ctx.fill();ctx.fillStyle="#FF6D00";ctx.beginPath();ctx.moveTo(0,chainLen-4);ctx.quadraticCurveTo(-5,chainLen-18,0,chainLen-28);ctx.quadraticCurveTo(5,chainLen-18,0,chainLen-4);ctx.fill();ctx.shadowBlur=0;var dg=ctx.createRadialGradient(0,chainLen+6,0,0,chainLen+6,27);dg.addColorStop(0,"#FF8F00");dg.addColorStop(1,"#BF360C");ctx.fillStyle=dg;ctx.beginPath();ctx.arc(0,chainLen+6,27,0,Math.PI);ctx.fill();ctx.fillStyle="#FF8F00";ctx.beginPath();ctx.ellipse(0,chainLen+6,27,6,0,0,Math.PI*2);ctx.fill();ctx.restore();}
  diya(W*0.13,H*0.24,1);diya(W*0.87,H*0.24,-1);diya(W*0.06,H*0.48,-0.7);diya(W*0.94,H*0.48,0.7);
  // Sparkles
  for(var si=0;si<40;si++){var sx=(Math.sin(si*137.5+p*4)*0.5+0.5)*W,sy=(Math.cos(si*97.3+p*2.5)*0.5+0.5)*H,sr=Math.max(0.2,1+Math.sin(p*Math.PI*5+si)*1.2),sa=0.25+Math.sin(p*Math.PI*4+si*0.7)*0.3;ctx.fillStyle="rgba(255,220,50,"+sa+")";ctx.beginPath();ctx.arc(sx,sy,sr,0,Math.PI*2);ctx.fill();}
  // Text
  var cx=W/2,cy=H*0.44;ctx.textAlign="center";ctx.textBaseline="middle";
  ctx.fillStyle="rgba(0,0,0,0.5)";rr(ctx,cx-W*0.3,cy-H*0.265,W*0.6,H*0.058,30);ctx.fill();
  ctx.fillStyle="#FFD700";ctx.font="bold "+Math.round(W*0.022)+"px Georgia";ctx.fillText("✦  "+title.toUpperCase()+"  ✦",cx,cy-H*0.237);
  ctx.fillStyle="#FFFFFF";ctx.font="bold "+Math.round(W*0.076)+"px Georgia";ctx.shadowColor="rgba(0,0,0,0.85)";ctx.shadowBlur=20;ctx.shadowOffsetY=5;
  wrapText(ctx,headline.toUpperCase(),cx,cy-H*0.125,W*0.74,W*0.086);ctx.shadowBlur=0;ctx.shadowOffsetY=0;
  ctx.strokeStyle="#D4A017";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(cx-W*0.28,cy+H*0.025);ctx.lineTo(cx+W*0.28,cy+H*0.025);ctx.stroke();
  [cx-W*0.28,cx,cx+W*0.28].forEach(function(dx){ctx.fillStyle="#FFD700";ctx.save();ctx.translate(dx,cy+H*0.025);ctx.rotate(Math.PI/4);ctx.fillRect(-5,-5,10,10);ctx.restore();});
  if(sub){ctx.fillStyle="rgba(200,80,0,0.88)";rr(ctx,cx-W*0.3,cy+H*0.05,W*0.6,H*0.072,36);ctx.fill();ctx.fillStyle="#FFFFFF";ctx.font="bold "+Math.round(W*0.038)+"px Arial";ctx.shadowColor="#FF6D00";ctx.shadowBlur=16;ctx.fillText(sub.toUpperCase(),cx,cy+H*0.086);ctx.shadowBlur=0;}
  ctx.fillStyle="rgba(255,215,0,0.6)";ctx.font="italic "+Math.round(W*0.019)+"px Georgia";ctx.fillText("✨  Celebrate the Festival of Lights  ✨",cx,H-46);

  drawDateVenue(ctx,W,H,date,venue,"rgba(0,0,0,0.6)","#FFD700");
}
function tRamzan(ctx,W,H,headline,sub,title,p,date,venue){
  var bg=ctx.createLinearGradient(0,0,0,H);bg.addColorStop(0,"#020818");bg.addColorStop(0.5,"#071428");bg.addColorStop(1,"#0A1F3D");ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
  var g1=ctx.createRadialGradient(W*0.3,H*0.25,0,W*0.3,H*0.25,W*0.45);g1.addColorStop(0,"rgba(100,50,200,0.12)");g1.addColorStop(1,"rgba(0,0,0,0)");ctx.fillStyle=g1;ctx.fillRect(0,0,W,H);
  for(var i=0;i<130;i++){var sx=(Math.sin(i*73.1)*0.5+0.5)*W,sy=(Math.cos(i*47.3)*0.5+0.5)*H*0.72,br=0.35+Math.sin(p*Math.PI*4+i*0.9)*0.65,sr=0.7+(i%5)*0.4;ctx.fillStyle="rgba(255,255,220,"+br+")";ctx.beginPath();ctx.arc(sx,sy,sr,0,Math.PI*2);ctx.fill();}
  ctx.save();var mx=W*0.82,my=H*0.18;var mh=ctx.createRadialGradient(mx,my,55,mx,my,145);mh.addColorStop(0,"rgba(245,197,24,0.2)");mh.addColorStop(1,"rgba(0,0,0,0)");ctx.fillStyle=mh;ctx.beginPath();ctx.arc(mx,my,145,0,Math.PI*2);ctx.fill();
  ctx.shadowColor="rgba(245,197,24,0.9)";ctx.shadowBlur=50;var mg=ctx.createRadialGradient(mx-15,my-15,5,mx,my,80);mg.addColorStop(0,"#FFF9C4");mg.addColorStop(0.6,"#F5C518");mg.addColorStop(1,"#E6A800");ctx.fillStyle=mg;ctx.beginPath();ctx.arc(mx,my,80,0,Math.PI*2);ctx.fill();
  ctx.fillStyle="#071428";ctx.beginPath();ctx.arc(mx+32,my-22,72,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;
  ctx.fillStyle="#FFF9C4";ctx.shadowColor="#FFF9C4";ctx.shadowBlur=12;starPath(ctx,mx-58,my-58,5,11,4);ctx.fill();ctx.shadowBlur=0;ctx.restore();
  function arabesque(ax,ay,sz){ctx.save();ctx.translate(ax,ay);ctx.strokeStyle="rgba(245,197,24,0.28)";ctx.lineWidth=1.5;for(var i=0;i<8;i++){ctx.save();ctx.rotate((i/8)*Math.PI*2);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,-sz);ctx.quadraticCurveTo(sz*0.4,-sz*0.7,sz*0.7,-sz*0.3);ctx.stroke();ctx.restore();}for(var r=sz*0.3;r<=sz;r+=sz*0.35){ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.stroke();}ctx.restore();}
  arabesque(75,75,62);arabesque(W-75,75,62);arabesque(75,H-75,62);arabesque(W-75,H-75,62);
  ctx.save();var bY=H;ctx.fillStyle="#020C1E";ctx.fillRect(0,bY-52,W,52);
  ctx.beginPath();ctx.arc(W/2,bY-52,148,Math.PI,0);ctx.fill();ctx.fillRect(W/2-148,bY-52,296,52);
  ctx.fillRect(W/2-4,bY-200,8,32);ctx.beginPath();ctx.moveTo(W/2-11,bY-200);ctx.lineTo(W/2+11,bY-200);ctx.lineTo(W/2,bY-228);ctx.fill();
  ctx.fillStyle="#F5C518";ctx.shadowColor="#F5C518";ctx.shadowBlur=10;ctx.beginPath();ctx.arc(W/2,bY-231,7,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;ctx.fillStyle="#020C1E";
  [[W*0.28,78],[W*0.72,78],[W*0.14,56],[W*0.86,56]].forEach(function(d){var dx=d[0],dr=d[1];ctx.beginPath();ctx.arc(dx,bY-52,dr,Math.PI,0);ctx.fill();ctx.fillRect(dx-dr,bY-52,dr*2,52);ctx.fillRect(dx-3,bY-52-dr-22,6,22);ctx.beginPath();ctx.moveTo(dx-9,bY-52-dr-22);ctx.lineTo(dx+9,bY-52-dr-22);ctx.lineTo(dx,bY-52-dr-42);ctx.fill();ctx.fillStyle="#F5C518";ctx.shadowColor="#F5C518";ctx.shadowBlur=6;ctx.beginPath();ctx.arc(dx,bY-52-dr-44,5,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;ctx.fillStyle="#020C1E";});
  [[W*0.36,235],[W*0.64,235],[W*0.18,178],[W*0.82,178]].forEach(function(d){var mx2=d[0],mh2=d[1];ctx.fillRect(mx2-12,bY-mh2,24,mh2);ctx.fillRect(mx2-17,bY-mh2*0.55,34,9);ctx.beginPath();ctx.moveTo(mx2-16,bY-mh2);ctx.lineTo(mx2+16,bY-mh2);ctx.lineTo(mx2,bY-mh2-48);ctx.fill();ctx.fillStyle="#F5C518";ctx.shadowColor="#F5C518";ctx.shadowBlur=7;ctx.beginPath();ctx.arc(mx2,bY-mh2-50,6,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;ctx.fillStyle="#020C1E";});
  ctx.restore();
  function lantern(lx,ly){ctx.save();ctx.translate(lx,0);ctx.strokeStyle="rgba(245,197,24,0.4)";ctx.setLineDash([3,5]);ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,ly);ctx.stroke();ctx.setLineDash([]);ctx.fillStyle="#C0392B";ctx.beginPath();ctx.moveTo(-23,ly+36);ctx.lineTo(23,ly+36);ctx.lineTo(15,ly+13);ctx.lineTo(-15,ly+13);ctx.fill();ctx.fillStyle="rgba(255,100,0,0.45)";rr(ctx,-18,ly+36,36,56,5);ctx.fill();ctx.strokeStyle="#F5C518";ctx.lineWidth=1.5;rr(ctx,-18,ly+36,36,56,5);ctx.stroke();ctx.strokeStyle="rgba(245,197,24,0.4)";ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(0,ly+36);ctx.lineTo(0,ly+92);ctx.stroke();ctx.beginPath();ctx.moveTo(-18,ly+64);ctx.lineTo(18,ly+64);ctx.stroke();ctx.fillStyle="#FFFFFF";ctx.shadowColor="#FF8C00";ctx.shadowBlur=22;ctx.beginPath();ctx.arc(0,ly+64,9,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;ctx.fillStyle="#C0392B";ctx.fillRect(-21,ly+92,42,9);ctx.beginPath();ctx.moveTo(-13,ly+101);ctx.lineTo(13,ly+101);ctx.lineTo(0,ly+122);ctx.fill();ctx.restore();}
  lantern(W*0.1,55);lantern(W*0.9,80);lantern(W*0.28,28);lantern(W*0.72,48);
  ctx.strokeStyle="#F5C518";ctx.lineWidth=5;ctx.strokeRect(24,24,W-48,H-48);
  ctx.strokeStyle="rgba(245,197,24,0.25)";ctx.lineWidth=1.5;ctx.strokeRect(36,36,W-72,H-72);
  var cx=W/2,cy=H*0.42;ctx.textAlign="center";ctx.textBaseline="middle";
  ctx.fillStyle="rgba(0,0,0,0.52)";rr(ctx,cx-W*0.3,cy-H*0.265,W*0.6,H*0.058,28);ctx.fill();
  ctx.fillStyle="#F5C518";ctx.font="bold "+Math.round(W*0.021)+"px Arial";ctx.fillText("☪  "+title.toUpperCase()+"  ☪",cx,cy-H*0.237);
  ctx.fillStyle="#FFFFFF";ctx.font="bold "+Math.round(W*0.073)+"px Georgia";ctx.shadowColor="rgba(0,0,0,0.9)";ctx.shadowBlur=24;ctx.shadowOffsetY=5;
  wrapText(ctx,headline.toUpperCase(),cx,cy-H*0.125,W*0.72,W*0.083);ctx.shadowBlur=0;ctx.shadowOffsetY=0;
  ctx.strokeStyle="#F5C518";ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(cx-W*0.25,cy+H*0.025);ctx.lineTo(cx+W*0.25,cy+H*0.025);ctx.stroke();
  if(sub){ctx.fillStyle="rgba(245,197,24,0.92)";rr(ctx,cx-W*0.28,cy+H*0.05,W*0.56,H*0.07,32);ctx.fill();ctx.fillStyle="#020818";ctx.font="bold "+Math.round(W*0.036)+"px Arial";ctx.shadowColor="rgba(245,197,24,0.6)";ctx.shadowBlur=12;ctx.fillText(sub.toUpperCase(),cx,cy+H*0.085);ctx.shadowBlur=0;}
  ctx.fillStyle="rgba(245,197,24,0.55)";ctx.font="italic "+Math.round(W*0.019)+"px Georgia";ctx.fillText("Ramadan Mubarak — Blessings & Peace",cx,H-46);

  drawDateVenue(ctx,W,H,date,venue,"rgba(0,0,0,0.6)","#F5C518");
}
function tTheatre(ctx,W,H,headline,sub,title,p,date,venue){
  var bg=ctx.createLinearGradient(0,0,0,H);bg.addColorStop(0,"#0A0000");bg.addColorStop(0.5,"#1E0000");bg.addColorStop(1,"#0A0000");ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
  var fg=ctx.createRadialGradient(W/2,H,0,W/2,H,W*0.7);fg.addColorStop(0,"rgba(180,0,0,0.18)");fg.addColorStop(1,"rgba(0,0,0,0)");ctx.fillStyle=fg;ctx.fillRect(0,0,W,H);
  ctx.save();ctx.globalCompositeOperation="screen";var sway=Math.sin(p*Math.PI*2)*130;
  [[W*0.08,W*0.42],[W*0.92,W*0.58]].forEach(function(s){var sx=s[0],tx=s[1];var lg=ctx.createLinearGradient(sx,0,tx+sway,H);lg.addColorStop(0,"rgba(255,240,180,0.32)");lg.addColorStop(1,"rgba(255,240,180,0)");ctx.fillStyle=lg;ctx.beginPath();ctx.moveTo(sx-18,0);ctx.lineTo(tx+sway-220,H);ctx.lineTo(tx+sway+220,H);ctx.lineTo(sx+18,0);ctx.fill();});
  ctx.globalCompositeOperation="source-over";ctx.restore();
  ctx.save();ctx.shadowColor="rgba(0,0,0,0.9)";ctx.shadowBlur=35;
  ctx.fillStyle="#5C0000";ctx.beginPath();ctx.moveTo(0,0);ctx.bezierCurveTo(W*0.24,H*0.12,W*0.14,H*0.72,0,H);ctx.fill();
  ctx.fillStyle="#8B0000";ctx.beginPath();ctx.moveTo(0,0);ctx.bezierCurveTo(W*0.19,H*0.08,W*0.09,H*0.62,0,H);ctx.fill();
  ctx.fillStyle="#5C0000";ctx.beginPath();ctx.moveTo(W,0);ctx.bezierCurveTo(W*0.76,H*0.12,W*0.86,H*0.72,W,H);ctx.fill();
  ctx.fillStyle="#8B0000";ctx.beginPath();ctx.moveTo(W,0);ctx.bezierCurveTo(W*0.81,H*0.08,W*0.91,H*0.62,W,H);ctx.fill();
  ctx.shadowBlur=0;ctx.restore();
  ctx.fillStyle="#8B0000";ctx.fillRect(0,0,W,H*0.065);ctx.fillStyle="#6B0000";for(var x=0;x<W;x+=55){ctx.beginPath();ctx.arc(x+27,H*0.065,27,0,Math.PI);ctx.fill();}
  ctx.strokeStyle="#D4A017";ctx.lineWidth=2;for(var xi=8;xi<W;xi+=18){ctx.beginPath();ctx.moveTo(xi,H*0.065);ctx.lineTo(xi,H*0.065+28);ctx.stroke();ctx.fillStyle="#D4A017";ctx.beginPath();ctx.arc(xi,H*0.065+31,4,0,Math.PI*2);ctx.fill();}
  var cx=W/2,cy=H*0.46,mw=W*0.62,mh=H*0.33;
  ctx.fillStyle="rgba(0,0,0,0.55)";rr(ctx,cx-mw/2,cy-mh/2,mw,mh,14);ctx.fill();
  ctx.strokeStyle="#D4A017";ctx.lineWidth=6;rr(ctx,cx-mw/2,cy-mh/2,mw,mh,14);ctx.stroke();
  ctx.strokeStyle="rgba(212,160,23,0.3)";ctx.lineWidth=2;rr(ctx,cx-mw/2+10,cy-mh/2+10,mw-20,mh-20,10);ctx.stroke();
  ctx.shadowColor="#FFD700";ctx.shadowBlur=12;
  for(var bx=cx-mw/2+16;bx<=cx+mw/2-16;bx+=28){var on=Math.sin(p*Math.PI*10+bx*0.08)>0;ctx.fillStyle=on?"#FFFDE7":"rgba(255,253,231,0.2)";ctx.globalAlpha=on?1:0.3;ctx.beginPath();ctx.arc(bx,cy-mh/2,5.5,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.arc(bx,cy+mh/2,5.5,0,Math.PI*2);ctx.fill();}
  for(var by=cy-mh/2+16;by<=cy+mh/2-16;by+=28){var on2=Math.sin(p*Math.PI*10+by*0.08)>0;ctx.fillStyle=on2?"#FFFDE7":"rgba(255,253,231,0.2)";ctx.globalAlpha=on2?1:0.3;ctx.beginPath();ctx.arc(cx-mw/2,by,5.5,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.arc(cx+mw/2,by,5.5,0,Math.PI*2);ctx.fill();}
  ctx.globalAlpha=1;ctx.shadowBlur=0;
  for(var si=15;si<W-60;si+=68){rr(ctx,si,H-95,56,82,12);ctx.fillStyle="#1A0000";ctx.fill();ctx.fillStyle="#2A0000";ctx.fillRect(si-5,H-65,8,52);ctx.fillRect(si+53,H-65,8,52);}
  ctx.save();ctx.translate(cx,H-138);
  [[-0.28,"#D4A017"],[0.18,"#C0392B"]].forEach(function(t){ctx.save();ctx.rotate(t[0]);ctx.fillStyle=t[1];ctx.shadowColor="rgba(0,0,0,0.6)";ctx.shadowBlur=12;rr(ctx,-72,-30,144,60,9);ctx.fill();ctx.globalCompositeOperation="destination-out";ctx.beginPath();ctx.arc(-72,0,13,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.arc(72,0,13,0,Math.PI*2);ctx.fill();ctx.globalCompositeOperation="source-over";ctx.fillStyle="#111";ctx.font="bold "+Math.round(W*0.018)+"px Arial";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText("ADMIT ONE",0,0);ctx.restore();});
  ctx.restore();
  ctx.textAlign="center";ctx.textBaseline="middle";
  ctx.fillStyle="#D4A017";ctx.font="bold "+Math.round(W*0.022)+"px Trebuchet MS";ctx.fillText("★  "+title.toUpperCase()+"  ★",cx,cy-mh/2+40);
  ctx.fillStyle="#FFFFFF";ctx.font="bold "+Math.round(W*0.068)+"px Impact";ctx.shadowColor="#000";ctx.shadowBlur=14;ctx.shadowOffsetY=5;
  wrapText(ctx,headline.toUpperCase(),cx,cy-H*0.04,mw*0.86,W*0.076);ctx.shadowBlur=0;ctx.shadowOffsetY=0;
  if(sub){ctx.fillStyle="#FF6B6B";ctx.font="italic bold "+Math.round(W*0.032)+"px Georgia";ctx.shadowColor="rgba(0,0,0,0.8)";ctx.shadowBlur=10;ctx.fillText(sub,cx,cy+mh/2-32);ctx.shadowBlur=0;}

  drawDateVenue(ctx,W,H,date,venue,"rgba(0,0,0,0.75)","#D4A017");
}
function tRestaurant(ctx,W,H,headline,sub,title,p,date,venue){
  var bg=ctx.createLinearGradient(0,0,W,H);bg.addColorStop(0,"#180600");bg.addColorStop(0.5,"#3D1000");bg.addColorStop(1,"#180600");ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
  var wg=ctx.createRadialGradient(W/2,H*0.38,0,W/2,H*0.38,W*0.6);wg.addColorStop(0,"rgba(255,110,0,0.18)");wg.addColorStop(1,"rgba(0,0,0,0)");ctx.fillStyle=wg;ctx.fillRect(0,0,W,H);
  for(var row=0;row<H/40+1;row++){var off=row%2===0?0:55;for(var col=-1;col<W/110+1;col++){ctx.strokeStyle="rgba(255,255,255,0.025)";ctx.lineWidth=1;ctx.strokeRect(col*110+off,row*40,108,38);}}
  ctx.save();ctx.translate(W*0.1,H*0.5);ctx.fillStyle="rgba(255,255,255,0.07)";ctx.fillRect(-5,-H*0.28,10,H*0.56);for(var i=-2;i<=2;i++)ctx.fillRect(-5+i*6,-H*0.28,4,H*0.13);ctx.restore();
  ctx.save();ctx.translate(W*0.9,H*0.5);ctx.fillStyle="rgba(255,255,255,0.07)";ctx.fillRect(-5,-H*0.28,10,H*0.56);ctx.beginPath();ctx.moveTo(-5,-H*0.28);ctx.lineTo(5,-H*0.28);ctx.lineTo(5,-H*0.1);ctx.lineTo(-5,-H*0.08);ctx.fill();ctx.restore();
  ctx.save();ctx.translate(W/2,H-95);var ps=ctx.createRadialGradient(0,20,0,0,20,100);ps.addColorStop(0,"rgba(0,0,0,0.4)");ps.addColorStop(1,"rgba(0,0,0,0)");ctx.fillStyle=ps;ctx.beginPath();ctx.ellipse(0,20,100,20,0,0,Math.PI*2);ctx.fill();
  ctx.fillStyle="rgba(255,255,255,0.08)";ctx.beginPath();ctx.arc(0,0,88,0,Math.PI*2);ctx.fill();ctx.strokeStyle="rgba(255,255,255,0.15)";ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,72,0,Math.PI*2);ctx.stroke();ctx.beginPath();ctx.arc(0,0,52,0,Math.PI*2);ctx.stroke();
  ctx.fillStyle="rgba(200,80,0,0.35)";ctx.beginPath();ctx.ellipse(0,-5,42,28,0,0,Math.PI*2);ctx.fill();
  var so=Math.sin(p*Math.PI*2)*6;ctx.strokeStyle="rgba(255,255,255,0.22)";ctx.lineWidth=2.5;ctx.lineCap="round";
  [-22,0,22].forEach(function(ox){ctx.beginPath();ctx.moveTo(ox,-88+so);ctx.quadraticCurveTo(ox+12,-115+so,ox,-142+so);ctx.quadraticCurveTo(ox-12,-169+so,ox,-196+so);ctx.stroke();});
  ctx.restore();
  ctx.strokeStyle="#C0392B";ctx.lineWidth=6;ctx.strokeRect(22,22,W-44,H-44);ctx.strokeStyle="#E67E22";ctx.lineWidth=2;ctx.strokeRect(36,36,W-72,H-72);
  [[40,40],[W-40,40],[40,H-40],[W-40,H-40]].forEach(function(c){ctx.save();ctx.translate(c[0],c[1]);ctx.fillStyle="#E67E22";ctx.beginPath();ctx.arc(0,0,12,0,Math.PI*2);ctx.fill();ctx.fillStyle="#C0392B";ctx.beginPath();ctx.arc(0,0,7,0,Math.PI*2);ctx.fill();ctx.restore();});
  var cx=W/2,cy=H*0.42;ctx.textAlign="center";ctx.textBaseline="middle";
  ctx.fillStyle="rgba(0,0,0,0.5)";rr(ctx,cx-W*0.3,cy-H*0.265,W*0.6,H*0.058,30);ctx.fill();
  ctx.fillStyle="#E67E22";ctx.font="bold "+Math.round(W*0.021)+"px Arial";ctx.fillText("— "+title.toUpperCase()+" —",cx,cy-H*0.237);
  ctx.fillStyle="#FFFFFF";ctx.font="bold "+Math.round(W*0.073)+"px Georgia";ctx.shadowColor="rgba(0,0,0,0.85)";ctx.shadowBlur=20;ctx.shadowOffsetY=5;
  wrapText(ctx,headline.toUpperCase(),cx,cy-H*0.125,W*0.7,W*0.083);ctx.shadowBlur=0;ctx.shadowOffsetY=0;
  ctx.strokeStyle="#E67E22";ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(cx-W*0.22,cy+H*0.025);ctx.lineTo(cx+W*0.22,cy+H*0.025);ctx.stroke();
  if(sub){ctx.fillStyle="rgba(230,126,34,0.9)";rr(ctx,cx-W*0.28,cy+H*0.05,W*0.56,H*0.07,34);ctx.fill();ctx.fillStyle="#FFFFFF";ctx.font="bold "+Math.round(W*0.036)+"px Arial";ctx.shadowColor="rgba(255,100,0,0.6)";ctx.shadowBlur=14;ctx.fillText(sub.toUpperCase(),cx,cy+H*0.085);ctx.shadowBlur=0;}
  ctx.fillStyle="rgba(230,126,34,0.55)";ctx.font="italic "+Math.round(W*0.019)+"px Georgia";ctx.fillText("Reserve Your Table Today",cx,H-46);

  drawDateVenue(ctx,W,H,date,venue,"rgba(0,0,0,0.65)","#E67E22");
}
function tBirthday(ctx,W,H,headline,sub,title,p,date,venue){
  var bg=ctx.createLinearGradient(0,0,W,H);bg.addColorStop(0,"#FF6B9D");bg.addColorStop(0.5,"#C44DFF");bg.addColorStop(1,"#FF6B9D");ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
  for(var i=0;i<60;i++){var px=(Math.sin(i*137.5)*0.5+0.5)*W,py=(Math.cos(i*97.3)*0.5+0.5)*H;ctx.fillStyle="rgba(255,255,255,0.06)";ctx.beginPath();ctx.arc(px,py,18,0,Math.PI*2);ctx.fill();}
  var cC=["#FFD700","#FF6B6B","#4ECDC4","#FFFFFF","#FF9F43","#A29BFE","#FF6B9D"];
  for(var ci=0;ci<70;ci++){var cpx=(Math.sin(ci*137.5+p*2.5)*0.5+0.5)*W,cpy=(Math.cos(ci*97.3+p*1.8)*0.5+0.5)*H;ctx.save();ctx.translate(cpx,cpy);ctx.rotate(ci*0.5+p*4);ctx.fillStyle=cC[ci%cC.length];ctx.globalAlpha=0.75;ctx.fillRect(-5,-3,10,6);ctx.restore();}ctx.globalAlpha=1;
  function balloon(bx,by,col,sz){sz=sz||1;ctx.save();ctx.translate(bx,by+Math.sin(p*Math.PI*2+bx*0.01)*10);ctx.fillStyle=col;ctx.shadowColor="rgba(0,0,0,0.2)";ctx.shadowBlur=12;ctx.beginPath();ctx.moveTo(0,0);ctx.bezierCurveTo(-38*sz,0,-38*sz,-58*sz,0,-74*sz);ctx.bezierCurveTo(38*sz,-58*sz,38*sz,0,0,0);ctx.fill();ctx.shadowBlur=0;ctx.fillStyle="rgba(255,255,255,0.32)";ctx.beginPath();ctx.ellipse(-13*sz,-52*sz,6*sz,11*sz,Math.PI/5,0,Math.PI*2);ctx.fill();ctx.strokeStyle=col;ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(-16,42,6,85);ctx.stroke();ctx.restore();}
  balloon(W*0.09,H*0.34,"#FF6B6B",1.2);balloon(W*0.19,H*0.19,"#FFD700",1);balloon(W*0.86,H*0.28,"#4ECDC4",1.1);balloon(W*0.77,H*0.16,"#A29BFE",0.9);balloon(W*0.04,H*0.58,"#FF9F43",0.85);balloon(W*0.96,H*0.52,"#FF6B9D",0.85);balloon(W*0.5,H*0.08,"#FFFFFF",0.75);
  ctx.fillStyle="rgba(255,255,255,0.18)";rr(ctx,W*0.08,H*0.28,W*0.84,H*0.44,22);ctx.fill();ctx.strokeStyle="rgba(255,255,255,0.45)";ctx.lineWidth=2;rr(ctx,W*0.08,H*0.28,W*0.84,H*0.44,22);ctx.stroke();
  ctx.save();ctx.translate(W/2,H-78);
  [[70,38,"#FF6B9D"],[52,32,"#C44DFF"],[36,28,"#FF9F43"]].forEach(function(l,i){var hw=l[0],hh=l[1],col=l[2],ly=i*hh-hh*3+10;ctx.fillStyle=col;ctx.fillRect(-hw,ly,hw*2,hh);ctx.fillStyle="rgba(255,255,255,0.5)";for(var d=-hw+8;d<hw;d+=16){ctx.beginPath();ctx.arc(d,ly,5,0,Math.PI*2);ctx.fill();}});
  [-18,0,18].forEach(function(ox){ctx.fillStyle="#FFFDE7";ctx.fillRect(ox-3,-82,6,24);ctx.fillStyle="#FFD700";ctx.shadowColor="#FFD700";ctx.shadowBlur=12;ctx.beginPath();ctx.moveTo(ox,-82);ctx.quadraticCurveTo(ox-5,-96,ox,-106);ctx.quadraticCurveTo(ox+5,-96,ox,-82);ctx.fill();ctx.shadowBlur=0;});
  ctx.restore();
  var cx=W/2,cy=H*0.5;ctx.textAlign="center";ctx.textBaseline="middle";
  ctx.fillStyle="#FFFFFF";ctx.font="bold "+Math.round(W*0.025)+"px Trebuchet MS";ctx.shadowColor="rgba(100,0,100,0.4)";ctx.shadowBlur=8;ctx.fillText("🎉  "+title.toUpperCase()+"  🎉",cx,H*0.31);ctx.shadowBlur=0;
  ctx.fillStyle="#FFFFFF";ctx.font="bold "+Math.round(W*0.073)+"px Impact";ctx.shadowColor="rgba(100,0,100,0.5)";ctx.shadowBlur=18;ctx.shadowOffsetY=5;
  wrapText(ctx,headline.toUpperCase(),cx,cy-H*0.07,W*0.76,W*0.083);ctx.shadowBlur=0;ctx.shadowOffsetY=0;
  if(sub){ctx.fillStyle="#FFD700";ctx.font="bold "+Math.round(W*0.035)+"px Arial";ctx.shadowColor="rgba(0,0,0,0.35)";ctx.shadowBlur=10;ctx.fillText(sub.toUpperCase(),cx,cy+H*0.1);ctx.shadowBlur=0;}

  drawDateVenue(ctx,W,H,date,venue,"rgba(100,0,100,0.6)","#FFD700");
}
function tCorporate(ctx,W,H,headline,sub,title,p,date,venue){
  var bg=ctx.createLinearGradient(0,0,W,H);bg.addColorStop(0,"#060E1C");bg.addColorStop(1,"#0F2040");ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
  ctx.strokeStyle="rgba(255,255,255,0.035)";ctx.lineWidth=1;for(var x=0;x<=W;x+=48){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,H);ctx.stroke();}for(var y=0;y<=H;y+=48){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke();}
  var da=ctx.createLinearGradient(0,H,W*0.7,0);da.addColorStop(0,"rgba(0,120,255,0.18)");da.addColorStop(1,"rgba(0,200,255,0.04)");ctx.fillStyle=da;ctx.beginPath();ctx.moveTo(0,H);ctx.lineTo(W*0.65,0);ctx.lineTo(W,0);ctx.lineTo(W,H);ctx.fill();
  ctx.fillStyle="rgba(8,18,38,0.85)";ctx.beginPath();ctx.moveTo(0,H);
  [[0,160],[70,160],[70,280],[150,280],[150,190],[230,190],[230,360],[310,360],[310,140],[390,140],[390,250],[470,250],[470,95],[550,95],[550,210],[630,210],[630,155],[710,155],[710,270],[790,270],[790,195],[870,195],[870,1080]].forEach(function(b){ctx.lineTo(b[0]*(W/870),H-b[1]*(H/1080));});
  ctx.lineTo(W,H);ctx.fill();
  ctx.fillStyle="rgba(0,200,255,0.15)";for(var wi=0;wi<30;wi++){var wx=(Math.sin(wi*137.5)*0.5+0.5)*W*0.85+W*0.07,wy=H-50-(Math.cos(wi*97.3)*0.5+0.5)*H*0.35;if(Math.sin(p*Math.PI*3+wi)>0.2){ctx.fillRect(wx,wy,8,10);}}
  ctx.save();ctx.globalAlpha=0.35;for(var li=0;li<5;li++){var ly=H*0.2+li*H*0.12,prog=(p+li*0.2)%1;ctx.strokeStyle="rgba(0,200,255,"+(0.4+li*0.1)+")";ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(0,ly);ctx.lineTo(W*prog,ly);ctx.stroke();ctx.fillStyle="rgba(0,200,255,0.8)";ctx.beginPath();ctx.arc(W*prog,ly,4,0,Math.PI*2);ctx.fill();}ctx.globalAlpha=1;ctx.restore();
  var lb=ctx.createLinearGradient(0,0,0,H);lb.addColorStop(0,"#00C8FF");lb.addColorStop(1,"#0078FF");ctx.fillStyle=lb;ctx.fillRect(0,0,8,H);
  var tx=W*0.1;ctx.textAlign="left";ctx.textBaseline="alphabetic";
  ctx.fillStyle="rgba(0,200,255,0.9)";ctx.font="bold "+Math.round(W*0.02)+"px Trebuchet MS";ctx.fillText(title.toUpperCase(),tx,H*0.3);
  ctx.fillStyle="#FFFFFF";ctx.font="bold "+Math.round(W*0.075)+"px Trebuchet MS";ctx.shadowColor="rgba(0,0,0,0.6)";ctx.shadowBlur=18;
  wrapText(ctx,headline.toUpperCase(),tx,H*0.4,W*0.78,W*0.086);ctx.shadowBlur=0;
  ctx.fillStyle="#0078FF";ctx.fillRect(tx,H*0.62,W*0.14,5);
  if(sub){ctx.fillStyle="#A8D8EA";ctx.font=Math.round(W*0.03)+"px Trebuchet MS";ctx.fillText(sub,tx,H*0.69);}
  ctx.textAlign="right";ctx.fillStyle="rgba(255,255,255,0.18)";ctx.font="bold "+Math.round(W*0.018)+"px Trebuchet MS";ctx.fillText(title.toUpperCase(),W-38,H-42);

  drawDateVenue(ctx,W,H,date,venue,"rgba(0,20,60,0.85)","#00C8FF");
}
function tGym(ctx,W,H,headline,sub,title,p,date,venue){
  ctx.fillStyle="#080808";ctx.fillRect(0,0,W,H);
  ctx.strokeStyle="rgba(255,30,30,0.1)";ctx.lineWidth=1;for(var x=0;x<=W;x+=55){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,H);ctx.stroke();}for(var y=0;y<=H;y+=55){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke();}
  var rs=ctx.createLinearGradient(0,H,W,0);rs.addColorStop(0,"rgba(255,0,0,0.28)");rs.addColorStop(0.5,"rgba(255,0,0,0.08)");rs.addColorStop(1,"rgba(0,0,0,0)");ctx.fillStyle=rs;ctx.fillRect(0,0,W,H);
  ctx.save();ctx.translate(W/2,H*0.72);ctx.fillStyle="rgba(255,255,255,0.07)";ctx.fillRect(-165,-16,330,32);[[-165,-44],[-165,-10],[135,-44],[135,-10]].forEach(function(d){ctx.fillRect(d[0],d[1],30,64);});ctx.restore();
  ctx.save();ctx.translate(W*0.85,H*0.25);ctx.fillStyle="rgba(255,220,0,0.15)";ctx.shadowColor="#FFD700";ctx.shadowBlur=20;ctx.beginPath();ctx.moveTo(0,-60);ctx.lineTo(-20,10);ctx.lineTo(0,10);ctx.lineTo(-25,70);ctx.lineTo(30,-10);ctx.lineTo(5,-10);ctx.closePath();ctx.fill();ctx.shadowBlur=0;ctx.restore();
  ctx.fillStyle="#FF0000";ctx.fillRect(0,0,7,H);
  var pr=(p*W*0.5)%W;ctx.strokeStyle="rgba(255,0,0,"+(Math.max(0,0.4-p*0.4))+")";ctx.lineWidth=3;ctx.beginPath();ctx.arc(W/2,H*0.42,pr,0,Math.PI*2);ctx.stroke();
  var cx=W/2,cy=H*0.42;ctx.textAlign="center";ctx.textBaseline="middle";
  ctx.fillStyle="rgba(0,0,0,0.55)";rr(ctx,cx-W*0.3,cy-H*0.265,W*0.6,H*0.058,30);ctx.fill();
  ctx.fillStyle="#FF0000";ctx.font="bold "+Math.round(W*0.021)+"px Impact";ctx.fillText(title.toUpperCase(),cx,cy-H*0.237);
  ctx.fillStyle="#FFFFFF";ctx.font="bold "+Math.round(W*0.082)+"px Impact";ctx.shadowColor="#FF0000";ctx.shadowBlur=25;ctx.shadowOffsetY=4;
  wrapText(ctx,headline.toUpperCase(),cx,cy-H*0.1,W*0.8,W*0.092);ctx.shadowBlur=0;ctx.shadowOffsetY=0;
  ctx.fillStyle="#FF0000";ctx.fillRect(cx-W*0.18,cy+H*0.06,W*0.36,5);
  if(sub){ctx.fillStyle="#FF4444";ctx.font="bold "+Math.round(W*0.036)+"px Impact";ctx.shadowColor="rgba(255,0,0,0.5)";ctx.shadowBlur=12;ctx.fillText(sub.toUpperCase(),cx,cy+H*0.13);ctx.shadowBlur=0;}
  ctx.fillStyle="rgba(255,50,50,0.5)";ctx.font="italic "+Math.round(W*0.018)+"px Arial";ctx.fillText("PUSH YOUR LIMITS",cx,H-46);

  drawDateVenue(ctx,W,H,date,venue,"rgba(0,0,0,0.8)","#FF0000");
}
function tFashion(ctx,W,H,hl,sub,title,p,date,venue){
  ctx.fillStyle="#F5F0EB";ctx.fillRect(0,0,W,H);
  var vg=ctx.createRadialGradient(W/2,H/2,W*0.3,W/2,H/2,W*0.75);
  vg.addColorStop(0,"rgba(0,0,0,0)");vg.addColorStop(1,"rgba(0,0,0,0.08)");
  ctx.fillStyle=vg;ctx.fillRect(0,0,W,H);
  ctx.save();ctx.globalAlpha=0.04;
  for(var x=0;x<W;x+=38){ctx.fillStyle="#000";ctx.fillRect(x,0,1,H);}
  ctx.globalAlpha=1;ctx.restore();
  ctx.fillStyle="#1A1A1A";ctx.fillRect(0,0,W*0.09,H);ctx.fillRect(W*0.91,0,W*0.09,H);
  ctx.fillStyle="#C9A84C";ctx.fillRect(W*0.09,0,3,H);ctx.fillRect(W*0.91-3,0,3,H);
  ctx.save();ctx.translate(W/2,H*0.16);
  ctx.strokeStyle="rgba(0,0,0,0.12)";ctx.lineWidth=9;ctx.lineCap="round";
  ctx.beginPath();ctx.arc(0,-22,22,Math.PI*1.1,Math.PI*1.9);ctx.stroke();
  ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(-W*0.22,H*0.13);ctx.stroke();
  ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(W*0.22,H*0.13);ctx.stroke();
  ctx.strokeStyle="rgba(201,168,76,0.4)";ctx.lineWidth=2;
  ctx.beginPath();ctx.moveTo(-W*0.22,H*0.13);ctx.lineTo(W*0.22,H*0.13);ctx.stroke();
  ctx.restore();
  ctx.save();ctx.translate(W/2,H*0.75);ctx.fillStyle="rgba(0,0,0,0.06)";
  [-W*0.28,-W*0.14,0,W*0.14,W*0.28].forEach(function(ox){
    ctx.beginPath();ctx.moveTo(ox,-H*0.08);ctx.lineTo(ox-18,0);ctx.lineTo(ox+18,0);ctx.fill();
    ctx.fillRect(ox-18,0,36,H*0.06);});ctx.restore();
  var cx=W/2,cy=H*0.52;ctx.textAlign="center";ctx.textBaseline="middle";
  ctx.fillStyle="#C9A84C";ctx.font=Math.round(W*0.018)+"px Georgia";
  ctx.fillText(title.toUpperCase(),cx,cy-H*0.24);
  ctx.fillStyle="#1A1A1A";ctx.font="bold "+Math.round(W*0.073)+"px Georgia";
  ctx.shadowColor="rgba(0,0,0,0.12)";ctx.shadowBlur=10;
  wrapText(ctx,hl.toUpperCase(),cx,cy-H*0.12,W*0.72,W*0.083);ctx.shadowBlur=0;
  ctx.fillStyle="#C9A84C";ctx.fillRect(cx-W*0.2,cy+H*0.03,W*0.4,2);
  if(sub){ctx.fillStyle="#555";ctx.font="italic "+Math.round(W*0.031)+"px Georgia";ctx.fillText(sub,cx,cy+H*0.1);}
  ctx.fillStyle="#C9A84C";ctx.font=Math.round(W*0.016)+"px Georgia";
  ctx.fillText("NEW COLLECTION",cx,H-46);

  drawDateVenue(ctx,W,H,date,venue,"rgba(26,26,26,0.9)","#C9A84C");
}
function tSale(ctx,W,H,hl,sub,title,p,date,venue){
  var bg=ctx.createLinearGradient(0,0,W,H);
  bg.addColorStop(0,"#CC0000");bg.addColorStop(0.5,"#FF2200");bg.addColorStop(1,"#CC0000");
  ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
  ctx.save();ctx.globalAlpha=0.08;ctx.fillStyle="#000";
  for(var i=-H;i<W+H;i+=55){ctx.beginPath();ctx.moveTo(i,0);ctx.lineTo(i+H,H);ctx.lineTo(i+H+28,H);ctx.lineTo(i+28,0);ctx.fill();}
  ctx.globalAlpha=1;ctx.restore();
  ctx.save();ctx.translate(W/2,H/2);ctx.rotate(p*Math.PI*0.12);ctx.fillStyle="#FF4400";
  ctx.beginPath();
  for(var i=0;i<20;i++){var a2=(i/20)*Math.PI*2,r=i%2===0?W*0.5:W*0.4;if(i===0)ctx.moveTo(Math.cos(a2)*r,Math.sin(a2)*r);else ctx.lineTo(Math.cos(a2)*r,Math.sin(a2)*r);}
  ctx.closePath();ctx.fill();ctx.restore();
  ctx.fillStyle="#FFFFFF";ctx.beginPath();ctx.arc(W/2,H/2,W*0.3,0,Math.PI*2);ctx.fill();
  ctx.save();ctx.translate(W*0.82,H*0.22);
  ctx.fillStyle="#FFD700";ctx.shadowColor="rgba(0,0,0,0.4)";ctx.shadowBlur=15;
  ctx.beginPath();ctx.moveTo(-45,-55);ctx.lineTo(45,-55);ctx.lineTo(55,-45);ctx.lineTo(55,45);ctx.lineTo(45,55);ctx.lineTo(-45,55);ctx.lineTo(-55,45);ctx.lineTo(-55,-45);ctx.closePath();ctx.fill();
  ctx.shadowBlur=0;ctx.fillStyle="#CC0000";ctx.font="bold "+Math.round(W*0.04)+"px Impact";
  ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText("SALE",0,0);
  ctx.fillStyle="#CC0000";ctx.beginPath();ctx.arc(0,-42,8,0,Math.PI*2);ctx.fill();ctx.restore();
  [[0,0,1,1],[W,0,-1,1],[0,H,1,-1],[W,H,-1,-1]].forEach(function(t){ctx.save();ctx.translate(t[0],t[1]);ctx.scale(t[2],t[3]);ctx.fillStyle="#FFD700";ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(90,0);ctx.lineTo(0,90);ctx.fill();ctx.restore();});
  var cx=W/2,cy=H/2;ctx.textAlign="center";ctx.textBaseline="middle";
  ctx.fillStyle="#CC0000";ctx.font="bold "+Math.round(W*0.026)+"px Impact";ctx.fillText(title.toUpperCase(),cx,cy-H*0.2);
  ctx.fillStyle="#CC0000";ctx.font="bold "+Math.round(W*0.1)+"px Impact";
  ctx.shadowColor="rgba(0,0,0,0.2)";ctx.shadowBlur=8;
  wrapText(ctx,hl.toUpperCase(),cx,cy-H*0.07,W*0.55,W*0.11);ctx.shadowBlur=0;
  if(sub){ctx.fillStyle="#FF2200";ctx.font="bold "+Math.round(W*0.033)+"px Impact";ctx.fillText(sub.toUpperCase(),cx,cy+H*0.15);}

  drawDateVenue(ctx,W,H,date,venue,"rgba(180,0,0,0.85)","#FFD700");
}
function tWedding(ctx,W,H,hl,sub,title,p,date,venue){
  ctx.fillStyle="#FDF8F0";ctx.fillRect(0,0,W,H);
  var vg=ctx.createRadialGradient(W/2,H/2,W*0.3,W/2,H/2,W*0.75);
  vg.addColorStop(0,"rgba(0,0,0,0)");vg.addColorStop(1,"rgba(0,0,0,0.07)");
  ctx.fillStyle=vg;ctx.fillRect(0,0,W,H);
  ctx.strokeStyle="#C9A84C";ctx.lineWidth=4;ctx.strokeRect(20,20,W-40,H-40);
  ctx.strokeStyle="rgba(201,168,76,0.35)";ctx.lineWidth=1.5;ctx.strokeRect(32,32,W-64,H-64);
  function rose(rx,ry){ctx.save();ctx.translate(rx,ry);ctx.fillStyle="#E8B4B8";for(var i=0;i<7;i++){ctx.save();ctx.rotate((i/7)*Math.PI*2);ctx.beginPath();ctx.ellipse(13,0,11,6,0,0,Math.PI*2);ctx.fill();ctx.restore();}ctx.fillStyle="#D4849A";ctx.beginPath();ctx.arc(0,0,9,0,Math.PI*2);ctx.fill();ctx.fillStyle="#C06080";ctx.beginPath();ctx.arc(0,0,5,0,Math.PI*2);ctx.fill();ctx.restore();}
  rose(52,52);rose(W-52,52);rose(52,H-52);rose(W-52,H-52);
  ctx.strokeStyle="rgba(201,168,76,0.2)";ctx.lineWidth=1.5;
  for(var x=80;x<W-80;x+=60){ctx.beginPath();ctx.moveTo(x,32);ctx.quadraticCurveTo(x+30,20,x+60,32);ctx.stroke();ctx.fillStyle="rgba(232,180,184,0.4)";ctx.beginPath();ctx.arc(x+30,22,5,0,Math.PI*2);ctx.fill();}
  ctx.save();ctx.translate(W/2,H*0.72);
  ctx.strokeStyle="#C9A84C";ctx.lineWidth=8;ctx.shadowColor="rgba(201,168,76,0.5)";ctx.shadowBlur=15;
  ctx.beginPath();ctx.arc(-28,0,38,0,Math.PI*2);ctx.stroke();
  ctx.beginPath();ctx.arc(28,0,38,0,Math.PI*2);ctx.stroke();ctx.shadowBlur=0;
  ctx.fillStyle="rgba(200,230,255,0.8)";ctx.strokeStyle="#C9A84C";ctx.lineWidth=1.5;
  ctx.beginPath();ctx.moveTo(28,-38);ctx.lineTo(38,-52);ctx.lineTo(28,-66);ctx.lineTo(18,-52);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.restore();
  var cx=W/2,cy=H*0.42;ctx.textAlign="center";ctx.textBaseline="middle";
  ctx.fillStyle="#C9A84C";ctx.font="italic "+Math.round(W*0.02)+"px Georgia";ctx.fillText(title.toUpperCase(),cx,cy-H*0.24);
  ctx.fillStyle="#3D2B1F";ctx.font="italic bold "+Math.round(W*0.073)+"px Georgia";
  ctx.shadowColor="rgba(0,0,0,0.1)";ctx.shadowBlur=8;
  wrapText(ctx,hl,cx,cy-H*0.12,W*0.72,W*0.083);ctx.shadowBlur=0;
  ctx.fillStyle="#C9A84C";ctx.fillRect(cx-W*0.22,cy+H*0.03,W*0.44,1.5);
  if(sub){ctx.fillStyle="#7D6B5A";ctx.font="italic "+Math.round(W*0.031)+"px Georgia";ctx.fillText(sub,cx,cy+H*0.1);}
  ctx.fillStyle="rgba(201,168,76,0.6)";ctx.font=Math.round(W*0.016)+"px Georgia";ctx.fillText("Together Forever",cx,H-46);

  drawDateVenue(ctx,W,H,date,venue,"rgba(60,40,20,0.7)","#C9A84C");
}
function tChristmas(ctx,W,H,hl,sub,title,p,date,venue){
  var bg=ctx.createLinearGradient(0,0,0,H);bg.addColorStop(0,"#071A07");bg.addColorStop(1,"#0F2E0F");ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
  for(var i=0;i<80;i++){var sx=(Math.sin(i*73.1)*0.5+0.5)*W,sy=((Math.cos(i*47.3)*0.5+0.5)+p*0.4)%1*H,sr=1.2+(i%4)*0.6;ctx.fillStyle="rgba(255,255,255,"+(0.5+Math.sin(i*0.7)*0.4)+")";ctx.beginPath();ctx.arc(sx,sy,sr,0,Math.PI*2);ctx.fill();}
  var sg=ctx.createLinearGradient(0,H-60,0,H);sg.addColorStop(0,"rgba(255,255,255,0.15)");sg.addColorStop(1,"rgba(255,255,255,0.05)");ctx.fillStyle=sg;ctx.fillRect(0,H-60,W,60);
  ctx.save();ctx.translate(W/2,H-55);
  var tg=ctx.createLinearGradient(-W*0.22,0,W*0.22,0);tg.addColorStop(0,"#1A5C1A");tg.addColorStop(0.5,"#228B22");tg.addColorStop(1,"#1A5C1A");
  [[0,-H*0.58,W*0.17],[0,-H*0.4,W*0.25],[0,-H*0.22,W*0.33]].forEach(function(t){ctx.fillStyle=tg;ctx.beginPath();ctx.moveTo(t[0],t[1]);ctx.lineTo(t[0]-t[2],0);ctx.lineTo(t[0]+t[2],0);ctx.fill();ctx.fillStyle="rgba(255,255,255,0.35)";ctx.beginPath();ctx.moveTo(t[0],t[1]);ctx.lineTo(t[0]-t[2]*0.4,t[1]+H*0.04);ctx.lineTo(t[0]+t[2]*0.4,t[1]+H*0.04);ctx.fill();});
  ctx.fillStyle="#5C3317";ctx.fillRect(-14,0,28,52);
  var oC=["#FF0000","#FFD700","#4169E1","#FF69B4","#00CED1"];
  [[W*0.09,-H*0.12],[W*0.15,-H*0.26],[-W*0.11,-H*0.14],[-W*0.07,-H*0.32],[W*0.04,-H*0.4],[-W*0.04,-H*0.22]].forEach(function(o,i){ctx.fillStyle=oC[i%oC.length];ctx.shadowColor=oC[i%oC.length];ctx.shadowBlur=10;ctx.beginPath();ctx.arc(o[0],o[1],11,0,Math.PI*2);ctx.fill();ctx.fillStyle="rgba(255,255,255,0.4)";ctx.beginPath();ctx.arc(o[0]-3,o[1]-3,4,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;});
  ctx.fillStyle="#FFD700";ctx.shadowColor="#FFD700";ctx.shadowBlur=25;starPath(ctx,0,-H*0.6,5,20,9);ctx.fill();ctx.shadowBlur=0;
  [[-W*0.18,0,"#FF0000","#FFD700"],[W*0.18,0,"#4169E1","#FF69B4"],[-W*0.08,0,"#228B22","#FF0000"]].forEach(function(g){ctx.fillStyle=g[2];ctx.fillRect(g[0]-18,g[1],36,28);ctx.fillStyle=g[3];ctx.fillRect(g[0]-2,g[1],4,28);ctx.fillRect(g[0]-18,g[1]+12,36,4);ctx.fillStyle=g[3];ctx.beginPath();ctx.arc(g[0],g[1],8,0,Math.PI*2);ctx.fill();});
  ctx.restore();
  ctx.strokeStyle="#CC0000";ctx.lineWidth=6;ctx.strokeRect(22,22,W-44,H-44);ctx.strokeStyle="#FFD700";ctx.lineWidth=2;ctx.strokeRect(34,34,W-68,H-68);
  var cx=W/2,cy=H*0.35;ctx.textAlign="center";ctx.textBaseline="middle";
  ctx.fillStyle="rgba(0,0,0,0.5)";rr(ctx,cx-W*0.3,cy-H*0.265,W*0.6,H*0.058,30);ctx.fill();
  ctx.fillStyle="#FFD700";ctx.font="bold "+Math.round(W*0.022)+"px Georgia";ctx.fillText("✦  "+title.toUpperCase()+"  ✦",cx,cy-H*0.237);
  ctx.fillStyle="#FFFFFF";ctx.font="bold "+Math.round(W*0.073)+"px Georgia";ctx.shadowColor="rgba(0,0,0,0.8)";ctx.shadowBlur=18;ctx.shadowOffsetY=4;
  wrapText(ctx,hl.toUpperCase(),cx,cy-H*0.12,W*0.72,W*0.083);ctx.shadowBlur=0;ctx.shadowOffsetY=0;
  if(sub){ctx.fillStyle="rgba(204,0,0,0.9)";rr(ctx,cx-W*0.28,cy+H*0.05,W*0.56,H*0.07,34);ctx.fill();ctx.fillStyle="#FFFFFF";ctx.font="bold "+Math.round(W*0.036)+"px Arial";ctx.shadowColor="rgba(255,0,0,0.5)";ctx.shadowBlur=12;ctx.fillText(sub.toUpperCase(),cx,cy+H*0.085);ctx.shadowBlur=0;}
  ctx.fillStyle="rgba(255,215,0,0.6)";ctx.font="italic "+Math.round(W*0.019)+"px Georgia";ctx.fillText("Merry Christmas & Happy Holidays",cx,H-46);

  drawDateVenue(ctx,W,H,date,venue,"rgba(0,30,0,0.85)","#FFD700");
}
function tNewYear(ctx,W,H,hl,sub,title,p,date,venue){
  ctx.fillStyle="#000000";ctx.fillRect(0,0,W,H);
  var gs=ctx.createRadialGradient(W/2,H/2,0,W/2,H/2,W*0.55);gs.addColorStop(0,"rgba(255,215,0,0.12)");gs.addColorStop(1,"rgba(0,0,0,0)");ctx.fillStyle=gs;ctx.fillRect(0,0,W,H);
  var fC=["#FFD700","#FF6B6B","#4ECDC4","#A29BFE","#FF9F43","#FFFFFF"];
  for(var i=0;i<8;i++){var fx=(Math.sin(i*137.5)*0.4+0.5)*W,fy=(Math.cos(i*97.3)*0.3+0.3)*H,ph=(p+i*0.13)%1,rad=ph*W*0.2,al=Math.max(0,1-ph*1.3);ctx.save();ctx.translate(fx,fy);for(var j=0;j<16;j++){var a2=(j/16)*Math.PI*2;ctx.strokeStyle=fC[i%fC.length];ctx.globalAlpha=al;ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(Math.cos(a2)*rad*0.2,Math.sin(a2)*rad*0.2);ctx.lineTo(Math.cos(a2)*rad,Math.sin(a2)*rad);ctx.stroke();ctx.fillStyle="#FFFFFF";ctx.globalAlpha=al*0.8;ctx.beginPath();ctx.arc(Math.cos(a2)*rad,Math.sin(a2)*rad,2.5,0,Math.PI*2);ctx.fill();}ctx.globalAlpha=1;ctx.restore();}
  for(var i=0;i<50;i++){var px=(Math.sin(i*73.1+p*3)*0.5+0.5)*W,py=(Math.cos(i*47.3+p*2)*0.5+0.5)*H,pa=0.3+Math.sin(p*Math.PI*5+i)*0.4;ctx.fillStyle="rgba(255,215,0,"+pa+")";ctx.beginPath();ctx.arc(px,py,1.5,0,Math.PI*2);ctx.fill();}
  ctx.strokeStyle="#FFD700";ctx.lineWidth=5;ctx.strokeRect(22,22,W-44,H-44);ctx.strokeStyle="rgba(255,215,0,0.3)";ctx.lineWidth=1.5;ctx.strokeRect(34,34,W-68,H-68);
  var cx=W/2,cy=H*0.45;ctx.textAlign="center";ctx.textBaseline="middle";
  ctx.fillStyle="rgba(0,0,0,0.55)";rr(ctx,cx-W*0.3,cy-H*0.265,W*0.6,H*0.058,30);ctx.fill();
  ctx.fillStyle="#FFD700";ctx.font="bold "+Math.round(W*0.022)+"px Georgia";ctx.fillText("✨  "+title.toUpperCase()+"  ✨",cx,cy-H*0.237);
  ctx.fillStyle="#FFFFFF";ctx.font="bold "+Math.round(W*0.075)+"px Georgia";ctx.shadowColor="#FFD700";ctx.shadowBlur=28;ctx.shadowOffsetY=4;
  wrapText(ctx,hl.toUpperCase(),cx,cy-H*0.12,W*0.75,W*0.085);ctx.shadowBlur=0;ctx.shadowOffsetY=0;
  ctx.strokeStyle="#FFD700";ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(cx-W*0.25,cy+H*0.025);ctx.lineTo(cx+W*0.25,cy+H*0.025);ctx.stroke();
  if(sub){ctx.fillStyle="rgba(255,215,0,0.92)";rr(ctx,cx-W*0.28,cy+H*0.05,W*0.56,H*0.07,34);ctx.fill();ctx.fillStyle="#000";ctx.font="bold "+Math.round(W*0.036)+"px Arial";ctx.shadowColor="rgba(255,215,0,0.6)";ctx.shadowBlur=12;ctx.fillText(sub.toUpperCase(),cx,cy+H*0.085);ctx.shadowBlur=0;}
  ctx.fillStyle="rgba(255,215,0,0.55)";ctx.font="italic "+Math.round(W*0.019)+"px Georgia";ctx.fillText("Happy New Year — New Beginnings Await",cx,H-46);

  drawDateVenue(ctx,W,H,date,venue,"rgba(0,0,0,0.8)","#FFD700");
}
function tLaunch(ctx,W,H,hl,sub,title,p,date,venue){
  ctx.fillStyle="#030310";ctx.fillRect(0,0,W,H);
  var cg=ctx.createRadialGradient(W/2,H*0.38,0,W/2,H*0.38,W*0.55);cg.addColorStop(0,"rgba(0,200,255,0.18)");cg.addColorStop(1,"rgba(0,0,0,0)");ctx.fillStyle=cg;ctx.fillRect(0,0,W,H);
  var hr=38;ctx.strokeStyle="rgba(0,200,255,0.07)";ctx.lineWidth=1;
  for(var row=-1;row<H/hr/1.5+2;row++){for(var col=-1;col<W/hr/1.73+2;col++){var hx=col*hr*1.73+(row%2)*hr*0.87,hy=row*hr*1.5;ctx.beginPath();for(var i=0;i<6;i++){var a2=(i/6)*Math.PI*2-Math.PI/6;if(i===0)ctx.moveTo(hx+Math.cos(a2)*hr,hy+Math.sin(a2)*hr);else ctx.lineTo(hx+Math.cos(a2)*hr,hy+Math.sin(a2)*hr);}ctx.closePath();ctx.stroke();}}
  var sl=((p*H*1.5)%H);ctx.strokeStyle="rgba(0,200,255,0.3)";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,sl);ctx.lineTo(W,sl);ctx.stroke();
  ctx.save();ctx.translate(W/2,H*0.36);ctx.rotate(-0.05+Math.sin(p*Math.PI*2)*0.025);
  ctx.shadowColor="#00C8FF";ctx.shadowBlur=35;
  ctx.fillStyle="#0A2A4A";ctx.beginPath();ctx.moveTo(-85,-85);ctx.lineTo(85,-85);ctx.lineTo(85,85);ctx.lineTo(-85,85);ctx.closePath();ctx.fill();
  ctx.strokeStyle="#00C8FF";ctx.lineWidth=2;ctx.stroke();
  ctx.fillStyle="#0D3560";ctx.beginPath();ctx.moveTo(-85,-85);ctx.lineTo(85,-85);ctx.lineTo(105,-105);ctx.lineTo(-65,-105);ctx.closePath();ctx.fill();ctx.strokeStyle="#00C8FF";ctx.stroke();
  ctx.fillStyle="#071E38";ctx.beginPath();ctx.moveTo(85,-85);ctx.lineTo(105,-105);ctx.lineTo(105,65);ctx.lineTo(85,85);ctx.closePath();ctx.fill();ctx.strokeStyle="#00C8FF";ctx.stroke();
  ctx.shadowBlur=0;ctx.fillStyle="#00C8FF";ctx.font="bold "+Math.round(W*0.042)+"px Impact";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText("NEW",0,0);
  ctx.restore();
  for(var i=0;i<20;i++){var px=W/2+(Math.sin(i*137.5)*0.5)*W*0.4,py=H*0.36+(Math.cos(i*97.3)*0.5)*H*0.3,pa=0.2+Math.sin(p*Math.PI*4+i)*0.3;ctx.fillStyle="rgba(0,200,255,"+pa+")";ctx.beginPath();ctx.arc(px,py,2,0,Math.PI*2);ctx.fill();}
  var cx=W/2,cy=H*0.65;ctx.textAlign="center";ctx.textBaseline="middle";
  ctx.fillStyle="rgba(0,200,255,0.9)";ctx.font="bold "+Math.round(W*0.021)+"px Trebuchet MS";ctx.fillText(title.toUpperCase(),cx,cy-H*0.18);
  ctx.fillStyle="#FFFFFF";ctx.font="bold "+Math.round(W*0.073)+"px Impact";ctx.shadowColor="#00C8FF";ctx.shadowBlur=22;ctx.shadowOffsetY=4;
  wrapText(ctx,hl.toUpperCase(),cx,cy-H*0.08,W*0.78,W*0.083);ctx.shadowBlur=0;ctx.shadowOffsetY=0;
  if(sub){ctx.fillStyle="rgba(0,200,255,0.9)";ctx.font="bold "+Math.round(W*0.033)+"px Trebuchet MS";ctx.fillText(sub.toUpperCase(),cx,cy+H*0.08);}

  drawDateVenue(ctx,W,H,date,venue,"rgba(0,10,30,0.85)","#00C8FF");
}
function tGeneric(ctx,W,H,hl,sub,title,p,date,venue){
  var bg=ctx.createLinearGradient(0,0,W,H);bg.addColorStop(0,"#4A0080");bg.addColorStop(0.5,"#1A3A8A");bg.addColorStop(1,"#4A0080");ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
  var rg=ctx.createRadialGradient(W/2,H/2,0,W/2,H/2,W*0.55);rg.addColorStop(0,"rgba(255,255,255,0.1)");rg.addColorStop(1,"rgba(0,0,0,0)");ctx.fillStyle=rg;ctx.fillRect(0,0,W,H);
  ctx.save();ctx.globalAlpha=0.08;[[W*0.1,H*0.15,120],[W*0.9,H*0.2,90],[W*0.15,H*0.8,100],[W*0.85,H*0.75,80]].forEach(function(s){ctx.strokeStyle="#FFFFFF";ctx.lineWidth=3;ctx.beginPath();ctx.arc(s[0],s[1],s[2],0,Math.PI*2);ctx.stroke();ctx.beginPath();ctx.arc(s[0],s[1],s[2]*0.6,0,Math.PI*2);ctx.stroke();});ctx.globalAlpha=1;ctx.restore();
  ctx.save();ctx.globalAlpha=0.06;for(var i=0;i<8;i++){var lx=(i/8)*W+(p*W*0.5)%(W/8);ctx.strokeStyle="#FFFFFF";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(lx,0);ctx.lineTo(lx+H,H);ctx.stroke();}ctx.globalAlpha=1;ctx.restore();
  ctx.strokeStyle="rgba(255,255,255,0.3)";ctx.lineWidth=5;ctx.strokeRect(22,22,W-44,H-44);ctx.strokeStyle="rgba(255,255,255,0.1)";ctx.lineWidth=1.5;ctx.strokeRect(36,36,W-72,H-72);
  var cx=W/2,cy=H*0.45;ctx.textAlign="center";ctx.textBaseline="middle";
  ctx.fillStyle="rgba(0,0,0,0.45)";rr(ctx,cx-W*0.3,cy-H*0.265,W*0.6,H*0.058,30);ctx.fill();
  ctx.fillStyle="rgba(255,255,255,0.85)";ctx.font="bold "+Math.round(W*0.022)+"px Arial";ctx.fillText(title.toUpperCase(),cx,cy-H*0.237);
  ctx.fillStyle="#FFFFFF";ctx.font="bold "+Math.round(W*0.075)+"px Arial";ctx.shadowColor="rgba(0,0,0,0.6)";ctx.shadowBlur=18;ctx.shadowOffsetY=5;
  wrapText(ctx,hl.toUpperCase(),cx,cy-H*0.12,W*0.75,W*0.085);ctx.shadowBlur=0;ctx.shadowOffsetY=0;
  ctx.strokeStyle="rgba(255,255,255,0.4)";ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(cx-W*0.25,cy+H*0.025);ctx.lineTo(cx+W*0.25,cy+H*0.025);ctx.stroke();
  if(sub){ctx.fillStyle="rgba(255,200,0,0.92)";rr(ctx,cx-W*0.28,cy+H*0.05,W*0.56,H*0.07,34);ctx.fill();ctx.fillStyle="#1A1A1A";ctx.font="bold "+Math.round(W*0.036)+"px Arial";ctx.shadowColor="rgba(255,200,0,0.5)";ctx.shadowBlur=12;ctx.fillText(sub.toUpperCase(),cx,cy+H*0.085);ctx.shadowBlur=0;}

  drawDateVenue(ctx,W,H,date,venue,"rgba(30,0,60,0.8)","#FFD700");
}
module.exports = { generateBanner };
