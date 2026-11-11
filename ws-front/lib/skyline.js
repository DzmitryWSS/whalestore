// Ported verbatim from v2.html: Saint Petersburg skyline SVG string (hero art)
export function skyline(o){o=o||{};var W=1200,G=196,c1=o.far||'#1B2A42',c2=o.near||'#22324F',lit=o.lit||'#FFD58A',water=o.water!==false;
 var r=function(x,y,w,h,f){return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+(f||c2)+'"/>';};
 var VH=water?260:200,out='<svg class="spb" viewBox="0 0 '+W+' '+VH+'" preserveAspectRatio="xMidYMax slice" aria-hidden="true">';
 if(o.sky){out+='<circle cx="1040" cy="58" r="16" fill="#E9EEF8" fill-opacity=".9"/><circle cx="1040" cy="58" r="34" fill="#8FB0FF" fill-opacity=".08"/>';[[80,40],[260,70],[340,30],[560,55],[640,24],[900,40],[980,90],[1150,30],[720,80],[420,90]].forEach(function(s){out+='<circle cx="'+s[0]+'" cy="'+s[1]+'" r="1.4" fill="#C3CCDB" fill-opacity=".7"/>';});}
 // far layer: low city blocks
 var far=[[0,168,60],[55,160,50],[100,172,40],[230,164,70],[300,170,60],[360,158,50],[520,166,80],[600,160,60],[650,172,40],[860,162,60],[915,170,40],[1110,166,50],[1155,158,45]];
 far.forEach(function(b){out+=r(b[0],b[1],b[2],G-b[1],c1);});
 // Peter and Paul Cathedral (bell tower + needle spire)
 out+=r(118,150,90,G-150)+r(150,112,26,40)+r(155,92,16,22)+'<path d="M157 92 L163 18 L169 92 Z" fill="'+c2+'"/>'+'<path d="M163 18 L163 6" stroke="'+c2+'" stroke-width="2"/>';
 // Admiralty: long facade + tower + spire
 out+=r(380,168,170,G-168)+r(448,132,34,38)+r(455,112,20,22)+'<path d="M458 112 L465 40 L472 112 Z" fill="'+c2+'"/>';
 // colonnade hint on admiralty
 for(var i=0;i<9;i++)out+=r(390+i*18,176,4,16,c1);
 // St Isaac's Cathedral
 out+=r(690,150,160,G-150)+'<path d="M680 150 L770 124 L860 150 Z" fill="'+c2+'"/>'+r(728,104,84,24)+'<path d="M732 104 A38 40 0 0 1 808 104 Z" fill="'+c2+'"/>'+r(764,50,12,16)+'<path d="M770 50 L770 38 M765 43 L775 43" stroke="'+c2+'" stroke-width="2"/>';
 for(i=0;i<8;i++)out+=r(700+i*19,158,5,30,c1);
 for(i=0;i<6;i++)out+=r(736+i*13,110,3,16,c1);
 // corner domes of St Isaac
 [700,840].forEach(function(x){out+=r(x-8,132,16,18)+'<path d="M'+(x-9)+' 132 A9 10 0 0 1 '+(x+9)+' 132 Z" fill="'+c2+'"/>';});
 // Palace Bridge with raised leaves
 out+=r(940,180,24,G-180)+r(1060,180,24,G-180)+'<path d="M964 182 L1004 120 L1010 124 L972 186 Z" fill="'+c2+'"/><path d="M1060 182 L1020 120 L1014 124 L1052 186 Z" fill="'+c2+'"/>';
 out+=r(880,182,60,6)+r(1084,182,60,6);
 // embankment line
 out+=r(0,G,W,4,c2);
 // lanterns
 [40,250,330,600,660,900,1150].forEach(function(x){out+=r(x,170,2,26)+'<circle cx="'+(x+1)+'" cy="168" r="4" fill="'+lit+'"/><circle cx="'+(x+1)+'" cy="168" r="11" fill="'+lit+'" fill-opacity=".18"/>';});
 // lit windows
 [[392,182],[410,182],[428,182],[520,178],[540,178],[610,172],[625,172],[870,176],[885,176],[1120,178],[1170,170],[245,176],[262,176],[312,180],[70,174]].forEach(function(w){out+=r(w[0],w[1],5,6,lit);});
 if(water){out+='<rect x="0" y="200" width="'+W+'" height="60" fill="url(#spbw)"/>';
  [[60,214,140],[300,222,90],[420,212,180],[700,218,160],[930,226,120],[1080,214,90],[180,238,120],[560,240,200],[880,246,140]].forEach(function(l){out+='<rect x="'+l[0]+'" y="'+l[1]+'" width="'+l[2]+'" height="2" rx="1" fill="#8FB0FF" fill-opacity=".35"/>';});
  [[165,206,3,28],[465,206,3,24],[769,206,4,30]].forEach(function(l){out+='<rect x="'+l[0]+'" y="'+l[1]+'" width="'+l[2]+'" height="'+l[3]+'" rx="1.5" fill="'+lit+'" fill-opacity=".3"/>';});
  out='<svg class="spb" viewBox="0 0 '+W+' 260" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="spbw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14254A"/><stop offset="1" stop-color="#0B1220"/></linearGradient></defs>'+out.slice(out.indexOf('>')+1);}
 return out+'</svg>';}
