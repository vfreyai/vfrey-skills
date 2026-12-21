// Text Story: the illustrated places (three sets, drawn top-down as SVG in 720x1280 design units) and the hands.
// Every function is pure: seeded rng only, no Date.now, no Math.random.
(function (g) {
  "use strict";
  var TAU = Math.PI * 2;
  function rng(seed) { var a = seed >>> 0; return function () { a = (a + 0x6d2b79f5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  var f1 = function (v) { return Math.round(v * 10) / 10; };

  // world box every set covers (the camera never leaves it)
  var BOX = { x: -300, y: -340, w: 1320, h: 1980 };
  function open(id) { return '<svg id="' + id + '" class="set" xmlns="http://www.w3.org/2000/svg" width="' + BOX.w + '" height="' + BOX.h + '" viewBox="' + BOX.x + " " + BOX.y + " " + BOX.w + " " + BOX.h + '" style="position:absolute;left:' + BOX.x + "px;top:" + BOX.y + 'px;overflow:visible">'; }

  function defs() {
    return '<defs>' +
      '<filter id="dA" x="-30%" y="-30%" width="170%" height="170%"><feDropShadow dx="-7" dy="11" stdDeviation="10" flood-color="#0a0604" flood-opacity="0.5"/></filter>' +
      '<filter id="dS" x="-40%" y="-40%" width="190%" height="190%"><feDropShadow dx="-3" dy="5" stdDeviation="4" flood-color="#0a0604" flood-opacity="0.45"/></filter>' +
      '<filter id="dK" x="-30%" y="-30%" width="170%" height="170%"><feDropShadow dx="-2" dy="7" stdDeviation="9" flood-color="#1a0c04" flood-opacity="0.42"/></filter>' +
      '<filter id="soft6"><feGaussianBlur stdDeviation="6"/></filter>' +
      '<filter id="soft14" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="14"/></filter>' +
      '<radialGradient id="steamG"><stop offset="0" stop-color="#fff" stop-opacity="0.34"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="skinL" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#A9704B"/><stop offset="0.45" stop-color="#C98B63"/><stop offset="1" stop-color="#B27852"/></linearGradient>' +
      '<linearGradient id="skinG" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#C58E69"/><stop offset="0.5" stop-color="#E5B38F"/><stop offset="1" stop-color="#CB9672"/></linearGradient>' +
      '</defs>';
  }

  // ids must be unique per set (a filter defined inside a display:none svg is not applied to elements of another svg)
  var IDS = "dA|dS|dK|soft6|soft14|steamG|skinL|skinG|deskG|spine|spine2|ging|clothSh|trainT|skyC";
  function uniq(str, p) { return str.replace(new RegExp('id="(' + IDS + ')"', "g"), 'id="$1' + p + '"').replace(new RegExp("url\\(#(" + IDS + ")\\)", "g"), "url(#$1" + p + ")"); }

  // ----------------------------------------------------------------------------- SET A: Lena's desk
  function setA() {
    var r = rng(11), s = open("setA") + defs();
    // desk surface, dark walnut veneer, with long grain
    s += '<defs><linearGradient id="deskG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8A674C"/><stop offset="0.55" stop-color="#6A4C39"/><stop offset="1" stop-color="#4C362B"/></linearGradient></defs>';
    s += '<rect x="' + BOX.x + '" y="' + BOX.y + '" width="' + BOX.w + '" height="' + BOX.h + '" fill="url(#deskG)"/>';
    var gr = "";
    for (var i = 0; i < 220; i++) { var x = BOX.x + r() * BOX.w, y = BOX.y + r() * BOX.h, len = 120 + r() * 520, dy = (r() - 0.5) * 6; gr += '<path d="M' + f1(x) + " " + f1(y) + " q " + f1(len / 2) + " " + f1(dy) + " " + f1(len) + " " + f1(dy * 0.4) + '" stroke="' + (r() < 0.55 ? "rgba(30,14,6,0.16)" : "rgba(255,220,180,0.07)") + '" stroke-width="' + f1(1 + r() * 3.5) + '" fill="none"/>'; }
    s += gr;
    // a plank seam
    s += '<rect x="' + BOX.x + '" y="1240" width="' + BOX.w + '" height="4" fill="rgba(20,8,2,0.35)"/>';
    // open textbook under the phone
    s += '<g transform="translate(360 640) rotate(-5)" filter="url(#dA)">';
    s += '<rect x="-338" y="-336" width="676" height="672" rx="10" fill="#2f4a52"/>'; // cover peeking out
    s += '<rect x="-330" y="-330" width="330" height="660" fill="#F1ECDD"/><rect x="0" y="-330" width="330" height="660" fill="#F7F2E4"/>';
    s += '<linearGradient id="spine" x1="0" x2="1"><stop offset="0" stop-color="rgba(60,40,20,0)"/><stop offset="1" stop-color="rgba(60,40,20,0.35)"/></linearGradient><rect x="-70" y="-330" width="70" height="660" fill="url(#spine)"/>';
    s += '<linearGradient id="spine2" x1="1" x2="0"><stop offset="0" stop-color="rgba(60,40,20,0)"/><stop offset="1" stop-color="rgba(60,40,20,0.32)"/></linearGradient><rect x="0" y="-330" width="70" height="660" fill="url(#spine2)"/>';
    for (i = 0; i < 24; i++) { var yy = -300 + i * 25; var ww = 120 + r() * 170; s += '<rect x="-306" y="' + yy + '" width="' + f1(ww) + '" height="7" rx="3" fill="rgba(70,60,50,0.55)"/>'; if (r() < 0.5) s += '<rect x="' + f1(-306 + ww + 8) + '" y="' + yy + '" width="' + f1(40 + r() * 50) + '" height="7" rx="3" fill="rgba(70,60,50,0.4)"/>'; }
    s += '<rect x="-306" y="-176" width="210" height="16" fill="rgba(245,226,75,0.6)"/><rect x="-306" y="49" width="150" height="16" fill="rgba(245,226,75,0.55)"/>';
    // right page: a diagram of a cell, ink blue
    s += '<g transform="translate(150 -170)" fill="none" stroke="#3b5f8a" stroke-width="3.5" stroke-linecap="round"><circle r="82"/><circle cx="14" cy="-8" r="26" stroke-width="3"/><path d="M-82 0 L-150 -40 M82 10 L160 50 M0 -82 L0 -130"/><path d="M-40 40 q20 18 52 4" stroke-width="3"/></g>';
    for (i = 0; i < 16; i++) { var y2 = -10 + i * 20 + (i > 8 ? 12 : 0); s += '<rect x="30" y="' + y2 + '" width="' + f1(160 + r() * 110) + '" height="7" rx="3" fill="rgba(70,60,50,0.5)"/>'; }
    s += '</g>';
    // headphones lying on the desk (left margin, partly cropped)
    s += '<g transform="translate(-6 250) rotate(-8)" filter="url(#dA)"><path d="M70 -150 C-70 -120 -70 150 70 180" fill="none" stroke="#1e1f24" stroke-width="26" stroke-linecap="round"/><path d="M62 -150 C-62 -120 -62 148 62 176" fill="none" stroke="#3a3c46" stroke-width="7" stroke-linecap="round"/>' +
      '<ellipse cx="86" cy="-160" rx="42" ry="62" fill="#26272d"/><ellipse cx="78" cy="-166" rx="26" ry="42" fill="#34363f"/><ellipse cx="86" cy="190" rx="42" ry="62" fill="#26272d"/><ellipse cx="78" cy="184" rx="26" ry="42" fill="#34363f"/></g>';
    // sticky notes, top left
    s += '<g transform="translate(-20 20) rotate(-10)" filter="url(#dS)"><rect width="150" height="150" fill="#F2D869"/><path d="M20 40 h100 M20 70 h84 M20 100 h92" stroke="rgba(90,60,20,0.55)" stroke-width="7" stroke-linecap="round"/></g>';
    s += '<g transform="translate(40 -90) rotate(7)" filter="url(#dS)"><rect width="130" height="130" fill="#E9A5B4"/><path d="M18 36 h86 M18 64 h66" stroke="rgba(90,30,40,0.5)" stroke-width="7" stroke-linecap="round"/></g>';
    // pencil + highlighter in the right margin
    s += '<g transform="translate(662 370) rotate(86)" filter="url(#dS)"><rect x="0" y="-9" width="300" height="18" fill="#E7B53E"/><rect x="0" y="-9" width="300" height="6" fill="#F3CB63"/><rect x="-26" y="-9" width="26" height="18" rx="4" fill="#E58A93"/><rect x="296" y="-9" width="14" height="18" fill="#C9A87C"/><path d="M310 -9 L342 0 L310 9Z" fill="#E5C79B"/><path d="M334 -3 L342 0 L334 3Z" fill="#2a2a2a"/></g>';
    s += '<g transform="translate(690 520) rotate(76)" filter="url(#dS)"><rect x="0" y="-15" width="190" height="30" rx="10" fill="#F2E24B"/><rect x="150" y="-13" width="40" height="26" rx="8" fill="#d9c72f"/><rect x="190" y="-9" width="22" height="18" rx="4" fill="#f6ec86"/></g>';
    // mug (left margin, bottom)
    s += '<g transform="translate(34 1000)" filter="url(#dA)"><circle r="68" fill="#F1EBDF"/><circle r="56" fill="#E4DCCD"/><circle r="49" fill="#3B2216"/><path d="M-30 -22 q22 -26 60 -10" stroke="rgba(255,225,180,0.35)" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M62 -26 a36 36 0 1 1 0 52" fill="none" stroke="#F1EBDF" stroke-width="18" stroke-linecap="round"/><ellipse cx="-24" cy="-40" rx="14" ry="6" fill="rgba(255,255,255,0.55)" transform="rotate(-25 -24 -40)"/></g>';
    s += '<g id="steamA"></g>';
    // alarm clock (right, bottom)
    s += '<g transform="translate(664 880)" filter="url(#dA)"><circle cx="-46" cy="-78" r="22" fill="#B7ADA0"/><circle cx="46" cy="-78" r="22" fill="#B7ADA0"/><circle r="74" fill="#7B8F8A"/><circle r="66" fill="#A9BCB6"/><circle r="55" fill="#F6F0E2"/>';
    for (i = 0; i < 12; i++) { var a = i * TAU / 12; s += '<line x1="' + f1(Math.sin(a) * 44) + '" y1="' + f1(-Math.cos(a) * 44) + '" x2="' + f1(Math.sin(a) * 51) + '" y2="' + f1(-Math.cos(a) * 51) + '" stroke="#4b4038" stroke-width="' + (i % 3 === 0 ? 5 : 2.5) + '" stroke-linecap="round"/>'; }
    s += '<g id="clkH"><line x1="0" y1="6" x2="0" y2="-26" stroke="#2c2520" stroke-width="7" stroke-linecap="round"/></g><g id="clkM"><line x1="0" y1="8" x2="0" y2="-40" stroke="#2c2520" stroke-width="4.5" stroke-linecap="round"/></g><g id="clkS"><line x1="0" y1="10" x2="0" y2="-44" stroke="#C8472F" stroke-width="2"/></g><circle r="5" fill="#2c2520"/></g>';
    // lamp head, top right (dome seen from above) and its arm
    s += '<g filter="url(#dA)"><path d="M820 250 L760 130 L640 70" stroke="#8D9890" stroke-width="16" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="820" cy="270" r="46" fill="#3a4742"/><circle cx="820" cy="270" r="34" fill="#4b5a54"/></g>';
    s += '<g filter="url(#dA)"><circle cx="628" cy="52" r="96" fill="#2f5a4c"/><circle cx="628" cy="52" r="88" fill="#3d7060"/><circle cx="628" cy="52" r="62" fill="#4a8672"/><ellipse cx="596" cy="22" rx="46" ry="26" fill="rgba(255,255,255,0.22)" transform="rotate(-28 596 22)"/><circle cx="628" cy="52" r="14" fill="#2b4a3f"/></g>';
    // laptop (closed) along the bottom edge
    s += '<g transform="translate(360 1340)" filter="url(#dA)"><rect x="-320" y="-110" width="640" height="420" rx="26" fill="#9EA3AB"/><rect x="-312" y="-102" width="624" height="404" rx="20" fill="#C1C5CB"/><path d="M-300 -60 L300 10" stroke="rgba(255,255,255,0.28)" stroke-width="70"/><circle cx="0" cy="40" r="26" fill="#B0B4BB"/></g>';
    s += '</svg>';
    return s;
  }

  // ----------------------------------------------------------------------------- SET B: Grandpa's kitchen table
  function setB() {
    var r = rng(23), s = open("setB") + defs();
    s += '<defs><pattern id="ging" width="96" height="96" patternUnits="userSpaceOnUse"><rect width="96" height="96" fill="#F0E4C8"/><rect width="96" height="48" fill="rgba(186,70,54,0.55)"/><rect width="48" height="96" fill="rgba(186,70,54,0.55)"/></pattern>' +
      '<radialGradient id="clothSh"><stop offset="0" stop-color="rgba(60,20,8,0)"/><stop offset="1" stop-color="rgba(60,20,8,0.22)"/></radialGradient></defs>';
    s += '<rect x="' + BOX.x + '" y="' + BOX.y + '" width="' + BOX.w + '" height="' + BOX.h + '" fill="url(#ging)"/>';
    // cloth creases and a wash of fabric grain
    for (var i = 0; i < 90; i++) { var x = BOX.x + r() * BOX.w, y = BOX.y + r() * BOX.h, l = 80 + r() * 260, a = r() * Math.PI; s += '<line x1="' + f1(x) + '" y1="' + f1(y) + '" x2="' + f1(x + Math.cos(a) * l) + '" y2="' + f1(y + Math.sin(a) * l) + '" stroke="' + (r() < 0.5 ? "rgba(70,30,10,0.07)" : "rgba(255,250,235,0.09)") + '" stroke-width="' + f1(2 + r() * 5) + '"/>'; }
    s += '<path d="M-300 1180 C100 1210 500 1150 1020 1196" stroke="rgba(60,25,8,0.30)" stroke-width="16" fill="none"/>';
    // newspaper under the phone
    s += '<g transform="translate(360 650) rotate(7)" filter="url(#dK)"><rect x="-300" y="-350" width="600" height="700" fill="#E7E0CE"/><rect x="-300" y="-350" width="300" height="700" fill="#DDD6C3"/><rect x="-270" y="-310" width="240" height="46" fill="rgba(40,36,30,0.78)"/>';
    for (i = 0; i < 30; i++) { s += '<rect x="' + (i % 2 ? 10 : -270) + '" y="' + (-240 + Math.floor(i / 2) * 36) + '" width="' + f1(200 + r() * 70) + '" height="8" rx="3" fill="rgba(50,44,38,0.42)"/>'; }
    s += '<rect x="30" y="-300" width="240" height="180" fill="rgba(90,80,70,0.35)"/></g>';
    // BAKE group (night): bowl of flour, whisk, eggs, recipe card, flour dust
    s += '<g id="bBake">';
    s += '<g transform="translate(40 330)" filter="url(#dA)"><circle r="108" fill="#3F6C86"/><circle r="98" fill="#4F819E"/><circle r="84" fill="#E9E3D2"/><circle r="84" fill="url(#clothSh)"/><path d="M-50 -20 q40 -40 90 -6 q-10 40 -60 46 q-40 -4 -30 -40" fill="rgba(255,255,255,0.7)"/><path d="M20 90 l150 70" stroke="#C99A62" stroke-width="22" stroke-linecap="round"/><ellipse cx="-4" cy="40" rx="22" ry="30" fill="#C99A62" transform="rotate(-24 -4 40)"/></g>';
    s += '<g transform="translate(36 640)" filter="url(#dS)"><ellipse rx="34" ry="44" fill="#F1E4CC" transform="rotate(20)"/><ellipse cx="70" cy="46" rx="34" ry="44" fill="#E7D3B3" transform="rotate(-30 70 46)"/><ellipse cx="14" cy="104" rx="34" ry="44" fill="#F3E9D6" transform="rotate(8 14 104)"/></g>';
    s += '<g transform="translate(676 250) rotate(-6)" filter="url(#dS)"><rect x="-90" y="-120" width="190" height="260" fill="#FBF4DF"/><rect x="-90" y="-120" width="190" height="34" fill="#C2503B"/>';
    for (i = 0; i < 9; i++) s += '<rect x="-70" y="' + (-62 + i * 22) + '" width="' + f1(100 + r() * 50) + '" height="7" rx="3" fill="rgba(60,50,40,0.5)"/>';
    s += '</g>';
    s += '<g transform="translate(690 780)" filter="url(#dA)"><circle r="64" fill="#EDE6D6"/><circle r="52" fill="#4A2D1E"/><path d="M60 -22 a32 32 0 1 1 0 44" fill="none" stroke="#EDE6D6" stroke-width="16" stroke-linecap="round"/><circle cx="0" cy="0" r="66" fill="none" stroke="#B9AE98" stroke-width="3"/></g>';
    s += '<g id="steamB"></g>';
    s += '<g transform="translate(340 1260) rotate(-9)" filter="url(#dS)"><circle cx="-62" cy="0" r="48" fill="rgba(180,215,230,0.35)" stroke="#3b3028" stroke-width="9"/><circle cx="62" cy="0" r="48" fill="rgba(180,215,230,0.35)" stroke="#3b3028" stroke-width="9"/><path d="M-16 -8 q16 -14 32 0" stroke="#3b3028" stroke-width="8" fill="none"/><path d="M-108 -4 L-170 -26 M108 -4 L170 -22" stroke="#3b3028" stroke-width="8" stroke-linecap="round"/></g>';
    var fl = ""; for (i = 0; i < 160; i++) { var fx = BOX.x + r() * BOX.w, fy = BOX.y + r() * BOX.h; if (r() < 0.55) fl += '<circle cx="' + f1(fx) + '" cy="' + f1(fy) + '" r="' + f1(1.5 + r() * 4) + '" fill="rgba(255,252,242,' + f1(0.35 + r() * 0.4) + ')"/>'; }
    s += fl + '</g>';
    // CAKE group (morning): the flat cake with one candle, a second place laid for the visitor
    s += '<g id="bCake">';
    s += '<g transform="translate(-40 560)" filter="url(#dA)"><circle r="190" fill="#9DB7C4"/><circle r="176" fill="#C4D6DD"/><circle r="158" fill="#EDF2F2"/>' +
      '<circle r="118" fill="#D9AE6E"/><path d="M-112 14 q-8 -72 62 -104 q66 -30 114 16 q48 50 -8 112 q-62 54 -120 16 q-28 -20 -48 -40Z" fill="#F5E6CC"/><path d="M-78 4 q30 -46 74 -40 q40 6 80 -2" stroke="rgba(190,140,80,0.5)" stroke-width="7" fill="none" stroke-linecap="round"/>' +
      '<g fill="#F3C94E"><circle cx="-38" cy="-40" r="10"/><circle cx="52" cy="-6" r="10" fill="#E87D6C"/><circle cx="-8" cy="58" r="10" fill="#8DBF7A"/><circle cx="-70" cy="24" r="10" fill="#E87D6C"/><circle cx="78" cy="46" r="10" fill="#F3C94E"/></g>' +
      '<rect x="32" y="-52" width="18" height="56" rx="6" fill="#EFE1C6"/><rect x="32" y="-52" width="18" height="16" fill="#C2503B"/></g>';
    s += '<g id="flame" transform="translate(-6 502)"></g>';
    s += '<g transform="translate(-30 1010) rotate(8)" filter="url(#dS)"><circle r="120" fill="#C4D6DD"/><circle r="106" fill="#F4F7F6"/></g>';
    s += '<g transform="translate(-170 1020) rotate(14)" filter="url(#dS)"><rect x="-14" y="-110" width="26" height="170" rx="8" fill="#D2D6D8"/><rect x="170" y="-110" width="30" height="170" rx="10" fill="#D2D6D8"/></g>';
    s += '</g>';
    // a spoon and the sugar bowl, both scenes
    s += '</svg>';
    return s;
  }

  // ----------------------------------------------------------------------------- SET C: the train table, sunrise through the window
  function setC() {
    var r = rng(31), s = open("setC") + defs();
    s += '<defs><linearGradient id="trainT" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7A8EA2"/><stop offset="1" stop-color="#586B7E"/></linearGradient>' +
      '<linearGradient id="skyC" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F6C98D"/><stop offset="0.55" stop-color="#F7A98A"/><stop offset="1" stop-color="#8E8CB6"/></linearGradient></defs>';
    s += '<rect x="' + BOX.x + '" y="' + BOX.y + '" width="' + BOX.w + '" height="' + BOX.h + '" fill="url(#trainT)"/>';
    for (var i = 0; i < 300; i++) { var x = BOX.x + r() * BOX.w, y = BOX.y + r() * BOX.h; s += '<circle cx="' + f1(x) + '" cy="' + f1(y) + '" r="' + f1(1.2 + r() * 2.2) + '" fill="' + (r() < 0.5 ? "rgba(255,255,255,0.12)" : "rgba(10,20,40,0.14)") + '"/>'; }
    // window strip above the table: sky, sun, two layers of moving hills (moved by script)
    s += '<g id="winC"><rect x="-300" y="-340" width="1320" height="430" fill="url(#skyC)"/><circle id="sunC" cx="520" cy="-40" r="64" fill="#FFF0C4"/><circle cx="520" cy="-40" r="110" fill="rgba(255,236,180,0.22)"/><g id="hillsFar"></g><g id="hillsNear"></g><g id="polesC"></g></g>';
    s += '<rect x="-300" y="84" width="1320" height="38" fill="#46546A"/><rect x="-300" y="84" width="1320" height="8" fill="rgba(255,255,255,0.18)"/><rect x="-300" y="122" width="1320" height="26" fill="rgba(10,16,28,0.28)"/>';
    // paper cup, ticket, backpack strap, earbud case
    s += '<g transform="translate(60 330)" filter="url(#dA)"><circle r="86" fill="#F3EEE4"/><circle r="72" fill="#E7DFD0"/><circle r="62" fill="#3A2418"/><ellipse cx="-20" cy="-26" rx="26" ry="9" fill="rgba(255,255,255,0.4)" transform="rotate(-25 -20 -26)"/></g>';
    s += '<g id="steamC"></g>';
    s += '<g transform="translate(676 400) rotate(12)" filter="url(#dS)"><rect x="-70" y="-150" width="150" height="300" rx="8" fill="#F5F1E4"/><rect x="-70" y="-150" width="150" height="54" fill="#C8472F"/>';
    for (i = 0; i < 14; i++) s += '<rect x="' + (-50 + i * 9) + '" y="70" width="' + (i % 3 ? 4 : 7) + '" height="54" fill="rgba(30,30,30,0.7)"/>';
    s += '<path d="M-70 -50 h150" stroke="rgba(90,90,90,0.5)" stroke-dasharray="6 7" stroke-width="3"/><rect x="-46" y="-70" width="100" height="9" rx="4" fill="rgba(70,60,50,0.55)"/><rect x="-46" y="-40" width="72" height="9" rx="4" fill="rgba(70,60,50,0.45)"/><rect x="-46" y="-6" width="88" height="9" rx="4" fill="rgba(70,60,50,0.45)"/></g>';
    s += '<g transform="translate(20 900) rotate(-14)" filter="url(#dA)"><rect x="-40" y="-260" width="150" height="620" rx="30" fill="#5E6B3F"/><rect x="-24" y="-260" width="14" height="620" fill="rgba(0,0,0,0.18)"/><rect x="60" y="-260" width="14" height="620" fill="rgba(255,255,255,0.1)"/><rect x="-40" y="40" width="150" height="40" fill="#4a5532"/></g>';
    s += '<g transform="translate(690 1050) rotate(-8)" filter="url(#dS)"><rect x="-70" y="-48" width="140" height="96" rx="40" fill="#EDEAE2"/><path d="M-70 0 h140" stroke="rgba(0,0,0,0.15)" stroke-width="3"/><circle cx="0" cy="-12" r="9" fill="#bdb8ad"/></g>';
    s += '<rect x="-300" y="1290" width="1320" height="350" fill="#3d4a5c"/><rect x="-300" y="1290" width="1320" height="6" fill="rgba(255,255,255,0.14)"/>';
    s += '</svg>';
    return s;
  }

  // ----------------------------------------------------------------------------- hands (top-down, drawn as skin-coloured round-capped strokes)
  // a finger/thumb from base (bx,by) to tip (x,y), width w; bend pushes the middle sideways
  function limb(bx, by, x, y, w, bend, o) {
    var mx = (bx + x) / 2 + (-(y - by)) * bend, my = (by + y) / 2 + (x - bx) * bend;
    var d = "M" + f1(bx) + " " + f1(by) + " Q" + f1(mx) + " " + f1(my) + " " + f1(x) + " " + f1(y);
    var ang = Math.atan2(y - my, x - mx) * 180 / Math.PI; // direction at the tip
    var out = '<path d="' + d + '" stroke="' + o.shade + '" stroke-width="' + f1(w + 4) + '" stroke-linecap="round" fill="none"/>';
    out += '<path d="' + d + '" stroke="' + o.skin + '" stroke-width="' + f1(w) + '" stroke-linecap="round" fill="none"/>';
    out += '<path d="' + d + '" stroke="' + o.hi + '" stroke-width="' + f1(w * 0.3) + '" stroke-linecap="round" fill="none" opacity="0.5" transform="translate(' + f1(-w * 0.12) + ' 0)"/>';
    if (o.nonail) return out;
    var nw = w * 0.62, nh = w * 0.78;
    out += '<g transform="translate(' + f1(x) + " " + f1(y) + ") rotate(" + f1(ang + 90) + ')"><rect x="' + f1(-nw / 2) + '" y="' + f1(-nh * 0.84) + '" width="' + f1(nw) + '" height="' + f1(nh) + '" rx="' + f1(nw * 0.42) + '" fill="' + o.nail + '" stroke="rgba(120,70,40,0.35)" stroke-width="2.5"/><rect x="' + f1(-nw / 2 + 3) + '" y="' + f1(-nh * 0.8) + '" width="' + f1(nw * 0.36) + '" height="' + f1(nh * 0.4) + '" rx="3" fill="rgba(255,255,255,0.35)"/></g>';
    return out;
  }
  var SKIN_L = { skin: "#C98B63", shade: "#A5694A", hi: "#E5AB86", nail: "#E9B79A" };
  var SKIN_G = { skin: "#E3B08C", shade: "#BD8664", hi: "#F3D2B5", nail: "#F0CDB3" };

  g.TSA = { BOX: BOX, setA: function () { return uniq(setA(), 'A'); }, setB: function () { return uniq(setB(), 'B'); }, setC: function () { return uniq(setC(), 'C'); }, limb: limb, SKIN_L: SKIN_L, SKIN_G: SKIN_G, rng: rng };
})(window);
