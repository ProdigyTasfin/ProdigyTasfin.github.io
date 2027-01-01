/* The 3D globe: finds the visitor's country among the places where Google showed us.
   The country comes from this site's own /cdn-cgi/trace response. It is used once, in the browser, and never saved or sent. */
(() => {
  'use strict';
  const root = document.querySelector('[data-globe]');
  if (!root) return;
  const $ = (s) => root.querySelector(s);
  // Code, name, latitude, longitude, Google Search appearances from July to December 2026.
  const places = [["US","United States",39,-98,37662],["IN","India",22.5,79,11870],["GB","United Kingdom",52.6,-1.5,6985],["CA","Canada",51,-96,4213],["PH","Philippines",13,122,3692],["AU","Australia",-25.5,134.5,3557],["ID","Indonesia",-2.5,117,2646],["ZA","South Africa",-29,24,1455],["MY","Malaysia",3.9,102.2,1446],["DE","Germany",51,10.3,1209],["NL","Netherlands",52.3,5.2,1059],["SG","Singapore",1.4,103.8,1046],["KE","Kenya",1,38,944],["PK","Pakistan",30,70,857],["NZ","New Zealand",-41,174,765],["BR","Brazil",-12,-50,710],["AE","United Arab Emirates",24,54,686],["NG","Nigeria",10,8,682],["MX","Mexico",23,-102,631],["BD","Bangladesh",24,90,618],["ES","Spain",40,-4,592],["IE","Ireland",53.3,-7.9,581],["SE","Sweden",61,15,545],["IT","Italy",42.8,12.5,526],["PL","Poland",52,19.3,496],["JP","Japan",36.2,138.2,480],["RU","Russia",58,70,477],["FR","France",46.8,2.5,469],["VN","Vietnam",16,107.9,463],["UG","Uganda",1,32,428],["NP","Nepal",28,84,414],["RO","Romania",46,25,408],["EG","Egypt",27,30,376],["SA","Saudi Arabia",25,45,368],["HK","Hong Kong",22.4,114.2,367],["TH","Thailand",15,100,360],["FI","Finland",62.5,26,351],["BE","Belgium",50.7,4.6,331],["LK","Sri Lanka",7,81,317],["DK","Denmark",56,9.5,307],["NO","Norway",62,10,299],["CO","Colombia",4,-72,294],["CZ","Czechia",49.8,15.5,286],["GR","Greece",39,22,283],["IL","Israel",31.5,35.1,276],["TW","Taiwan",23.8,121,275],["AR","Argentina",-34,-64,275],["TR","Turkey",39,35,268],["GH","Ghana",8,-2,251],["RS","Serbia",44,21,232],["PT","Portugal",39.5,-8,224],["CH","Switzerland",46.8,8.2,218],["HU","Hungary",47,20,214],["BG","Bulgaria",43,25,214],["AT","Austria",47.5,14.3,213],["KR","South Korea",36.4,127.9,204],["PE","Peru",-10,-76,196],["UA","Ukraine",49,32,187],["MM","Myanmar",22,98,169],["HR","Croatia",45.2,15.5,168],["JM","Jamaica",18.2,-77.5,162],["SK","Slovakia",48.7,19.5,157],["CL","Chile",-33.4,-70.9,154],["DZ","Algeria",28,3,154],["IR","Iran",32,53,153],["MA","Morocco",32,-5,147],["KH","Cambodia",13,105,143],["QA","Qatar",25.5,51.2,134],["LT","Lithuania",56,24,127],["ZW","Zimbabwe",-20,30,126],["VE","Venezuela",8,-66,121],["CN","China",34.5,109,114],["ET","Ethiopia",8,38,111],["EC","Ecuador",-2,-77.5,109],["TZ","Tanzania",-6,35,106],["SI","Slovenia",46.1,14.8,104],["IQ","Iraq",33,44,102],["KW","Kuwait",29.5,45.8,100],["LB","Lebanon",33.8,35.8,91],["GT","Guatemala",15.5,-90.2,85],["TT","Trinidad & Tobago",11,-61,82],["ZM","Zambia",-15,30,82],["UZ","Uzbekistan",41,64,81],["KZ","Kazakhstan",48,68,79],["GE","Georgia",42,43.5,79],["SY","Syria",35,38,76],["BY","Belarus",53,28,75],["TN","Tunisia",34,9,72],["DO","Dominican Republic",19,-70.7,71],["CR","Costa Rica",10,-84,70],["OM","Oman",21,57,68],["PR","Puerto Rico",18.2,-66.5,66],["MW","Malawi",-13.5,34,65],["CY","Cyprus",35,33,64],["EE","Estonia",59,26,64],["PG","Papua New Guinea",-6,147,63],["JO","Jordan",31,36,62],["BO","Bolivia",-17,-65,60],["LV","Latvia",57,25,60],["MU","Mauritius",-20.3,57.5,60],["SV","El Salvador",13.8,-88.9,58],["RW","Rwanda",-2,30,58],["MK","North Macedonia",41.8,22,56],["BA","Bosnia & Herzegovina",44,18,54],["HN","Honduras",15,-86.5,53],["MT","Malta",35.8,14.6,52],["AL","Albania",41,20,50],["UY","Uruguay",-33,-56,50],["AZ","Azerbaijan",40.5,47.5,48],["MN","Mongolia",46,105,47],["BH","Bahrain",26,50.5,46],["GY","Guyana",5,-59,45],["PA","Panama",9,-80,44],["NA","Namibia",-22,17,42],["BZ","Belize",17.2,-88.8,39],["BW","Botswana",-22,24,37],["MV","Maldives",3.2,73,37],["PY","Paraguay",-23,-58,37],["IS","Iceland",65,-18,36],["NI","Nicaragua",13,-85,35],["CM","Cameroon",6,12,31],["BS","Bahamas",24.2,-76,28],["BB","Barbados",13.2,-59.5,28],["SD","Sudan",15,30,27],["BT","Bhutan",27.5,90.5,26],["GU","Guam",13.5,144.8,26],["LU","Luxembourg",49.8,6.2,26],["SL","Sierra Leone",8.5,-11.5,24],["FJ","Fiji",-18,175,23],["LY","Libya",25,17,23],["XK","Kosovo",42.7,21.2,22],["MD","Moldova",47,29,22],["PS","Palestine",31.9,35.2,21],["BN","Brunei",4.5,114.7,21],["LC","St. Lucia",13.9,-61.0,21],["SR","Suriname",4,-56,20],["AM","Armenia",40,45,19],["KG","Kyrgyzstan",41,75,19],["SZ","Eswatini",-26.5,31.5,19],["SS","South Sudan",7,30,17],["CI","Côte d’Ivoire",8,-5,16],["VI","U.S. Virgin Islands",18.4,-64.9,16],["MO","Macau",22.2,113.5,15],["TJ","Tajikistan",39,71,14],["AF","Afghanistan",33,65,13],["GM","Gambia",13.5,-16.6,13],["LR","Liberia",6.5,-9.5,13],["SN","Senegal",14,-14,13],["LA","Laos",18,105,12],["ME","Montenegro",42.5,19.3,12],["YE","Yemen",15,48,12],["AW","Aruba",12.5,-70.0,11],["CU","Cuba",21.5,-80,11],["JE","Jersey",49.2,-2.2,11],["MZ","Mozambique",-18.2,35,11],["SX","Sint Maarten",18.0,-63.0,11],["KY","Cayman Islands",19.5,-80.5,10],["IM","Isle of Man",54.2,-4.5,10],["SB","Solomon Islands",-8,159,10],["SO","Somalia",10,49,10],["VC","St. Vincent & Grenadines",13.2,-61.2,10],["TC","Turks & Caicos Islands",21.8,-71.6,10],["MG","Madagascar",-20,47,9],["AG","Antigua & Barbuda",17.1,-61.8,8],["GD","Grenada",12.1,-61.7,8],["BM","Bermuda",32.3,-64.8,7],["CD","Congo - Kinshasa",0,25,7],["GN","Guinea",11,-10,7],["TM","Turkmenistan",40,60,7],["AS","American Samoa",-14.3,-170,6],["HT","Haiti",19,-72.4,6],["SC","Seychelles",-4.6,55.7,6],["TO","Tonga",-20,-175,6],["VG","British Virgin Islands",18.4,-64.6,5],["CW","Curaçao",12.1,-68.9,5],["GI","Gibraltar",36.1,-5.3,5],["LS","Lesotho",-29.5,28.5,5],["MR","Mauritania",20,-12,5],["MP","Northern Mariana Islands",15.2,145.8,5],["WS","Samoa",-13.6,-172.3,5],["KN","St. Kitts & Nevis",17.3,-62.8,5],["AO","Angola",-12.5,18.5,4],["PW","Palau",7.5,134.5,4],["TD","Chad",15,19,3],["FO","Faroe Islands",62,-7,3],["GA","Gabon",-1,11.8,3],["GP","Guadeloupe",16.2,-61.6,3],["GG","Guernsey",49.5,-2.6,3],["FM","Micronesia",6.9,158.2,3],["NE","Niger",16,8,3],["MF","St. Martin",18.1,-64.0,3],["TL","Timor-Leste",-8.8,125.9,3],["BJ","Benin",9.5,2.2,2],["CV","Cape Verde",16,-24,2],["DM","Dominica",15.4,-61.3,2],["GF","French Guiana",4,-53,2],["VU","Vanuatu",-16,167,2],["AD","Andorra",42.5,1.5,1],["BF","Burkina Faso",13,-2,1],["BI","Burundi",-3.5,30,1],["CX","Christmas Island",-10.5,105.7,1],["CG","Congo - Brazzaville",-1,15,1],["CK","Cook Islands",-21.2,-159.8,1],["FK","Falkland Islands",-51.8,-59,1],["PF","French Polynesia",-15,-140,1],["KI","Kiribati",1.4,173,1],["LI","Liechtenstein",47.3,9.5,1],["MC","Monaco",43.7,7.4,1],["NR","Nauru",-0.5,166.9,1],["NC","New Caledonia",-21.5,165.5,1],["RE","Réunion",-21.1,55.5,1],["TG","Togo",8,1.2,1],["EH","Western Sahara",24.5,-13,1]];
  const downloads = {"IN":27.6,"US":25.4,"BD":10.0,"PK":4.1,"BR":3.6,"ID":1.9,"IQ":1.9,"SA":1.9,"MX":1.7,"MY":1.4,"RO":1.4,"DE":0.9,"VN":0.9,"NP":0.8,"IT":0.7,"MN":0.7,"PH":0.7,"TH":0.7};
  const alias = { usa: 'US', america: 'US', uk: 'GB', britain: 'GB', england: 'GB', scotland: 'GB', wales: 'GB', uae: 'AE', dubai: 'AE', burma: 'MM', 'ivory coast': 'CI', swaziland: 'SZ', macedonia: 'MK', 'czech republic': 'CZ', turkiye: 'TR', 'dr congo': 'CD', korea: 'KR', holland: 'NL', bangla: 'BD', '\u09ac\u09be\u0982\u09b2\u09be\u09a6\u09c7\u09b6': 'BD', '\u09ad\u09be\u09b0\u09a4': 'IN', '\u092d\u093e\u0930\u0924': 'IN' };
  const by = new Map(places.map((p) => [p[0], p]));
  const plain = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[\u2019']/g, '').toLowerCase().trim();
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const stage = $('[data-globe-stage]'), glc = $('[data-globe-gl]'), ovc = $('[data-globe-dots]'), ctx = ovc.getContext('2d');
  const pill = $('[data-globe-pill]'), tip = $('[data-globe-tip]');
  const title = $('[data-globe-title]'), text = $('[data-globe-text]'), flag = $('[data-globe-flag]'), input = $('input'), list = $('datalist');
  const rad = Math.PI / 180, clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const view = { lat: 18, lon: 20, zoom: 1 };
  let W = 0, H = 0, dpr = 1, chosen = null, before = null, flight = null, drag = null, spin = 0, hover = null, seen = false, asked = false, touched = false, last = 0, frame = 0, ready = false;
  const weight = (n) => Math.log10(n + 1) / Math.log10(37663);

  // ---- drawing: one shaded disc whose pixels look up the earth picture
  const gl = glc.getContext('webgl2', { antialias: false, alpha: true, premultipliedAlpha: true });
  let U = null;
  if (gl) {
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, '#version 300 es\nvoid main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}'));
    gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, `#version 300 es
precision highp float;
uniform vec2 c;uniform float r;uniform vec2 o;uniform sampler2D t;uniform float on;out vec4 f;
void main(){
  vec2 p=(gl_FragCoord.xy-c)/r;float d=length(p),e=1.2/r;
  float glow=pow(clamp(1.-(d-1.)/.13,0.,1.),2.6)*.62*step(1.-e,d);
  vec3 sky=vec3(.34,.62,1.)*glow;
  float q=min(d,.99999);vec2 m=p*(q/max(d,1e-5));float z=sqrt(1.-q*q);
  float s=sin(o.x),k=cos(o.x);vec3 w=vec3(m.x,m.y*k+z*s,-m.y*s+z*k);
  float lon=(o.y+atan(w.x,w.z))/6.2831853,v=.5-asin(clamp(w.y,-1.,1.))/3.14159265;
  float a=fract(lon+.5),b=fract(lon+1.)-.5;float u=fwidth(a)<=fwidth(b)+1e-6?a:b;
  vec3 g=mix(vec3(.05,.2,.5),texture(t,vec2(u,v)).rgb,on);
  float rim=pow(1.-z,3.);g=mix(g,vec3(.45,.7,1.),rim*.55);g*=.8+.26*dot(normalize(vec3(-.45,.5,.75)),vec3(m,z));
  float in_=1.-smoothstep(1.-e,1.+e,d);
  f=vec4(mix(sky,g,in_),max(in_,glow));
}`));
    gl.linkProgram(pr);
    if (gl.getProgramParameter(pr, gl.LINK_STATUS)) {
      gl.useProgram(pr); gl.bindVertexArray(gl.createVertexArray());
      U = Object.fromEntries(['c', 'r', 'o', 't', 'on'].map((n) => [n, gl.getUniformLocation(pr, n)]));
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([20, 60, 130, 255]));
    }
  }
  // Without WebGL 2, the same picture is drawn pixel by pixel at a lower resolution.
  let soft = null;
  const paint = () => {
    const { px, tw, th, n, cv, cx, im } = soft, R = n / 2, out = im.data, s = Math.sin(view.lat * rad), k = Math.cos(view.lat * rad), turn = view.lon / 360 + .5;
    for (let j = 0, o = 0; j < n; j++) for (let i = 0; i < n; i++, o += 4) {
      const x = (i + .5 - R) / R, y = (R - j - .5) / R, q = x * x + y * y;
      if (q > 1) { out[o + 3] = 0; continue; }
      const z = Math.sqrt(1 - q), wy = y * k + z * s, wz = z * k - y * s;
      let u = turn + Math.atan2(x, wz) / 6.2831853; u -= Math.floor(u);
      const t = (Math.min(th - 1, (.5 - Math.asin(clamp(wy, -1, 1)) / Math.PI) * th | 0) * tw + Math.min(tw - 1, u * tw | 0)) * 4, e = (1 - z) ** 3 * .55, l = .8 + .26 * z;
      out[o] = (px[t] * (1 - e) + 115 * e) * l; out[o + 1] = (px[t + 1] * (1 - e) + 178 * e) * l; out[o + 2] = (px[t + 2] * (1 - e) + 255 * e) * l; out[o + 3] = 255;
    }
    cx.putImageData(im, 0, 0);
    const r = radius(); ctx.drawImage(cv, W / 2 - r, H / 2 - r, r * 2, r * 2);
  };
  const loadEarth = () => {
    if (!U) {
      const img = new Image();
      img.onload = () => {
        const tw = 1024, th = 512, n = 420, a = Object.assign(document.createElement('canvas'), { width: tw, height: th }), ax = a.getContext('2d'), cv = Object.assign(document.createElement('canvas'), { width: n, height: n }), cx = cv.getContext('2d');
        ax.drawImage(img, 0, 0, tw, th); soft = { px: ax.getImageData(0, 0, tw, th).data, tw, th, n, cv, cx, im: cx.createImageData(n, n) };
        seen && draw(performance.now());
      };
      img.src = '/assets/media/globe/earth-2048.webp';
      return;
    }
    const small = stage.clientWidth * Math.min(devicePixelRatio || 1, 2) < 900 || (navigator.connection && navigator.connection.saveData) || gl.getParameter(gl.MAX_TEXTURE_SIZE) < 4096;
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      const x = gl.getExtension('EXT_texture_filter_anisotropic'); if (x) gl.texParameterf(gl.TEXTURE_2D, x.TEXTURE_MAX_ANISOTROPY_EXT, 4);
      ready = true; wake();
    };
    img.src = '/assets/media/globe/earth-' + (small ? 2048 : 4096) + '.webp';
  };
  const radius = () => Math.min(W, H) * .4 * view.zoom;
  const project = (lat, lon, lift = 1) => {
    const d = (lon - view.lon) * rad, a = lat * rad, c = view.lat * rad, r = radius() * lift;
    const x = Math.cos(a) * Math.sin(d), y = Math.sin(a) * Math.cos(c) - Math.cos(a) * Math.cos(d) * Math.sin(c), z = Math.sin(a) * Math.sin(c) + Math.cos(a) * Math.cos(d) * Math.cos(c);
    return [W / 2 + x * r, H / 2 - y * r, z];
  };
  const vec = (lat, lon) => [Math.cos(lat * rad) * Math.cos(lon * rad), Math.sin(lat * rad), Math.cos(lat * rad) * Math.sin(lon * rad)];
  const along = (a, b, t) => {
    const p = vec(a[2], a[3]), q = vec(b[2], b[3]), w = Math.acos(clamp(p[0] * q[0] + p[1] * q[1] + p[2] * q[2], -1, 1));
    if (w < 1e-4) return [a[2], a[3], 0];
    const i = Math.sin((1 - t) * w) / Math.sin(w), j = Math.sin(t * w) / Math.sin(w), v = [0, 1, 2].map((k) => p[k] * i + q[k] * j);
    return [Math.asin(clamp(v[1], -1, 1)) / rad, Math.atan2(v[2], v[0]) / rad, w];
  };
  const trail = (a, b, t) => {
    let pen = false, head = null, tail = null;
    const lift = (s, w) => 1 + Math.min(.16, w * .1) * Math.sin(Math.PI * s);
    ctx.beginPath();
    for (let i = 0; i <= 60; i++) {
      const s = t * i / 60, [la, lo, w] = along(a, b, s), [x, y, z] = project(la, lo, lift(s, w));
      if (z > 0) { pen ? ctx.lineTo(x, y) : ctx.moveTo(x, y); pen = true; tail = head; head = [x, y]; } else { pen = false; head = tail = null; }
    }
    ctx.lineWidth = 2.5; ctx.strokeStyle = '#ffcf4d'; ctx.setLineDash([1, 7]); ctx.lineCap = 'round'; ctx.stroke(); ctx.setLineDash([]);
    if (head && tail && t < 1) {
      ctx.save(); ctx.translate(head[0], head[1]); ctx.rotate(Math.atan2(head[1] - tail[1], head[0] - tail[0]));
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(20, 0); ctx.lineTo(-14, -13); ctx.lineTo(-8, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#c3d3f2'; ctx.beginPath(); ctx.moveTo(20, 0); ctx.lineTo(-14, 13); ctx.lineTo(-8, 0); ctx.closePath(); ctx.fill(); ctx.restore();
    }
  };
  const draw = (now) => {
    if (U) {
      gl.viewport(0, 0, glc.width, glc.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(U.c, glc.width / 2, glc.height / 2); gl.uniform1f(U.r, radius() * dpr); gl.uniform2f(U.o, view.lat * rad, view.lon * rad); gl.uniform1f(U.on, ready ? 1 : 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    if (!U) { ctx.fillStyle = '#1c4f9c'; ctx.beginPath(); ctx.arc(W / 2, H / 2, radius(), 0, 7); ctx.fill(); if (soft) paint(); }
    const grow = Math.sqrt(view.zoom) * clamp(W / 560, .62, 1);
    for (let i = places.length - 1; i >= 0; i--) {
      const p = places[i], [x, y, z] = project(p[2], p[3]);
      if (z < .04 || x < -20 || y < -20 || x > W + 20 || y > H + 20) continue;
      const r = (1.5 + 4.6 * weight(p[4]) ** 1.5) * grow * (p === hover ? 1.5 : 1), a = clamp(z * 4, 0, 1);
      ctx.globalAlpha = a * .32; ctx.fillStyle = '#ffcf4d'; ctx.beginPath(); ctx.arc(x, y, r * 2.1, 0, 7); ctx.fill();
      ctx.globalAlpha = a; ctx.fillStyle = p === chosen ? '#fff' : '#ffd968'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    }
    ctx.globalAlpha = 1;
    if (before && chosen && before !== chosen) trail(before, chosen, flight ? flight.t : 1);
    pill.hidden = true;
    if (chosen && (!flight || flight.t > .82)) {
      const [x, y, z] = project(chosen[2], chosen[3]);
      if (z > .1) {
        const s = still.matches ? .4 : (now / 1500) % 1;
        ctx.strokeStyle = 'rgba(255,255,255,' + (.9 * (1 - s)) + ')'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(x, y, 8 + 30 * s, 0, 7); ctx.stroke();
        pill.hidden = false; pill.style.transform = 'translate(' + clamp(x, 70, W - 70) + 'px,' + (y - 20) + 'px) translate(-50%,-100%)';
      }
    }
    tip.hidden = !hover || hover === chosen;
    if (!tip.hidden) { const [x, y] = project(hover[2], hover[3]); tip.textContent = hover[1]; tip.style.transform = 'translate(' + clamp(x, 60, W - 60) + 'px,' + (y - 14) + 'px) translate(-50%,-100%)'; }
  };
  const ease = (t) => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const tick = (now) => {
    frame = 0;
    const dt = Math.min(.05, (now - last) / 1000 || 0); last = now;
    if (flight) {
      flight.t = clamp((now - flight.at) / flight.ms, 0, 1); const e = ease(flight.t);
      view.lat = flight.a.lat + (flight.b.lat - flight.a.lat) * e; view.lon = flight.a.lon + flight.turn * e;
      view.zoom = flight.a.zoom + (flight.b.zoom - flight.a.zoom) * e - Math.sin(Math.PI * e) * flight.dip;
      if (flight.t === 1) flight = null;
    } else if (!drag) {
      if (Math.abs(spin) > 2) { view.lon -= spin * dt; spin *= Math.pow(.04, dt); } else if (!chosen && !touched && !still.matches) view.lon += 5 * dt;
    }
    draw(now);
    const busy = flight || drag || Math.abs(spin) > 2 || (!still.matches && (chosen || !touched));
    if (seen && busy) frame = requestAnimationFrame(tick);
  };
  const wake = () => { if (!frame && seen) { last = performance.now(); frame = requestAnimationFrame(tick); } };
  const size = () => {
    W = stage.clientWidth; H = stage.clientHeight; dpr = Math.min(devicePixelRatio || 1, 2);
    [glc, ovc].forEach((c) => { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); }); wake();
  };
  new ResizeObserver(size).observe(stage);

  // ---- choosing a place
  const say = (parts) => text.replaceChildren(...parts.map((p) => Array.isArray(p) ? Object.assign(document.createElement('b'), { textContent: p[0] }) : p));
  const fly = (to) => {
    const turn = ((to.lon - view.lon) % 360 + 540) % 360 - 180; spin = 0;
    if (still.matches) { Object.assign(view, to); flight = null; seen && draw(performance.now()); return; }
    flight = { a: { ...view }, b: to, turn, t: 0, at: performance.now(), ms: clamp(900 + Math.abs(turn) * 8, 1100, 2100), dip: clamp(Math.abs(turn) / 180, 0, 1) * .45 }; wake();
  };
  const choose = (code, home) => {
    const p = by.get(code); if (!p) return false;
    touched = true; before = chosen; chosen = p; hover = null;
    flag.src = '/assets/media/flags/' + code.toLowerCase() + '.webp'; flag.hidden = false;
    pill.querySelector('img').src = flag.src; pill.querySelector('span').textContent = p[1];
    title.textContent = home ? 'Hello, ' + p[1] + '!' : p[1];
    const parts = p[4] === 1 ? ['Google showed us here ', ['exactly once'], '. Maybe that was you.'] : ['Google showed us here ', [p[4].toLocaleString('en-US') + ' times'], '.'];
    if (downloads[code]) parts.push(' ', [downloads[code] + '%'], ' of our app downloads come from here.');
    say(parts); root.dataset.state = 'found';
    fly({ lat: clamp(p[2], -62, 62), lon: p[3], zoom: 1.13 });
    return true;
  };
  list.append(...places.map((p) => p[1]).sort((a, b) => a.localeCompare(b)).map((n) => Object.assign(document.createElement('option'), { value: n })));
  const search = (commit) => {
    const q = plain(input.value); if (!q) return;
    const exact = (Object.hasOwn(alias, q) && by.get(alias[q])) || places.find((p) => plain(p[1]) === q);
    const starts = places.filter((p) => plain(p[1]).startsWith(q));
    const hit = exact || (starts.length === 1 && q.length > 2 && starts[0]) || (commit && starts[0]);
    if (hit) { if (hit !== chosen) choose(hit[0]); }
    else if (commit) { title.textContent = 'Not on the globe yet'; flag.hidden = true; say(['Check the spelling. If your country is missing, you could be our first.']); }
  };
  input.addEventListener('input', () => search(false));
  $('form').addEventListener('submit', (e) => { e.preventDefault(); search(true); });
  $('[data-globe-random]').addEventListener('click', () => { let p; do p = places[Math.floor(Math.random() * places.length)]; while (p === chosen); input.value = ''; choose(p[0]); });
  const zoom = (k) => { touched = true; fly({ lat: view.lat, lon: view.lon, zoom: clamp(view.zoom * k, 1, 3.4) }); };
  $('[data-globe-in]').addEventListener('click', () => zoom(1.5));
  $('[data-globe-out]').addEventListener('click', () => zoom(1 / 1.5));

  // ---- dragging, tapping and arrow keys
  const near = (e, far) => {
    const b = ovc.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top; let best = null, d = far;
    for (const p of places) { const [px, py, z] = project(p[2], p[3]); if (z < .08) continue; const k = Math.hypot(px - x, py - y); if (k < d) { d = k; best = p; } }
    return best;
  };
  ovc.addEventListener('pointerdown', (e) => { if (e.button) return; drag = { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, at: performance.now(), v: 0, moved: false }; flight = null; spin = 0; wake(); });
  addEventListener('pointermove', (e) => {
    if (drag) {
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y, now = performance.now(), k = 57.3 / radius();
      if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 6 && !drag.moved) { drag.moved = touched = true; try { ovc.setPointerCapture(e.pointerId); } catch (_) {} }
      if (drag.moved) { view.lon -= dx * k; view.lat = clamp(view.lat + dy * k, -75, 75); drag.v = .7 * drag.v + .3 * (dx * k) / Math.max(.008, (now - drag.at) / 1000); }
      drag.x = e.clientX; drag.y = e.clientY; drag.at = now;
    } else if (e.target === ovc && e.pointerType === 'mouse') { const h = near(e, 14); ovc.style.cursor = h ? 'pointer' : 'grab'; if (h !== hover) { hover = h; seen && !frame && draw(performance.now()); } }
  });
  const drop = (e) => {
    if (!drag) return; const d = drag; drag = null;
    if (!d.moved && e.type === 'pointerup') { const p = near(e, e.pointerType === 'mouse' ? 16 : 26); if (p) { input.value = ''; choose(p[0]); } }
    else if (!still.matches && performance.now() - d.at < 80) spin = clamp(d.v, -220, 220);
    wake();
  };
  addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
  ovc.addEventListener('pointerleave', () => { if (hover) { hover = null; seen && !frame && draw(performance.now()); } });
  ovc.addEventListener('keydown', (e) => {
    const m = { ArrowLeft: [0, -15], ArrowRight: [0, 15], ArrowUp: [12, 0], ArrowDown: [-12, 0] }[e.key]; if (!m) return;
    e.preventDefault(); touched = true; fly({ lat: clamp(view.lat + m[0], -75, 75), lon: view.lon + m[1], zoom: view.zoom });
  });

  // ---- the visitor's own country, asked once when the globe comes near the screen
  const home = async () => {
    try {
      const r = await fetch('/cdn-cgi/trace', { cache: 'no-store', credentials: 'omit' }); if (!r.ok) return;
      const code = (/^loc=([A-Z]{2})$/m.exec(await r.text()) || [])[1];
      if (!code || touched) return;
      const go = () => {
        if (touched || choose(code, true)) return;
        let name = ''; try { name = new Intl.DisplayNames(['en'], { type: 'region' }).of(code); } catch (_) {}
        if (name && name !== code && !/^(T1|XX)$/.test(code)) { title.textContent = 'Hello, ' + name + '!'; say(['Google has not shown us here yet. You found us anyway.']); }
      };
      seen ? setTimeout(go, 900) : (pending = go);
    } catch (_) {}
  };
  let pending = null;
  new IntersectionObserver((es) => {
    const e = es[es.length - 1]; if (e.isIntersecting && !asked) { asked = true; loadEarth(); home(); }
  }, { rootMargin: '900px 0px' }).observe(stage);
  new IntersectionObserver((es) => {
    seen = es[es.length - 1].isIntersecting; if (seen) { wake(); if (pending) { const go = pending; pending = null; setTimeout(go, 900); } } else if (frame) { cancelAnimationFrame(frame); frame = 0; }
  }, { threshold: .25 }).observe(stage);
  root.hidden = false;
  // The panel is hidden until now, so a shared /#globe link needs this jump.
  if (location.hash === '#globe') { const jump = () => root.scrollIntoView({ block: 'start' }); jump(); addEventListener('load', jump, { once: true }); }
})();
