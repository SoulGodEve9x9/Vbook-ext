var BASE="https://www.dreame.com"; var API="https://wap-api.dreame.com";
function cleanText(t){return (t||"").replace(/\s+/g," ").replace(/^\s+|\s+$/g,"");}
function escHtml(t){return (t||"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");}
function b64decodeUtf8(s){
  var chars="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  s=(s||"").replace(/[^A-Za-z0-9+\/]/g,"");
  var bytes=[],i,v;
  for(i=0;i<s.length;i+=4){
    v=(chars.indexOf(s.charAt(i))<<18)|(chars.indexOf(s.charAt(i+1))<<12)|((i+2<s.length?chars.indexOf(s.charAt(i+2)):0)<<6)|(i+3<s.length?chars.indexOf(s.charAt(i+3)):0);
    bytes.push((v>>16)&255); if(i+2<s.length)bytes.push((v>>8)&255); if(i+3<s.length)bytes.push(v&255);
  }
  var out="";
  for(i=0;i<bytes.length;){
    var b=bytes[i];
    if(b<128){out+=String.fromCharCode(b);i++;}
    else if(b>=194&&b<224&&i+1<bytes.length){out+=String.fromCharCode(((b&31)<<6)|(bytes[i+1]&63));i+=2;}
    else if(b>=224&&b<240&&i+2<bytes.length){out+=String.fromCharCode(((b&15)<<12)|((bytes[i+1]&63)<<6)|(bytes[i+2]&63));i+=3;}
    else if(b>=240&&i+3<bytes.length){var cp=((b&7)<<18)|((bytes[i+1]&63)<<12)|((bytes[i+2]&63)<<6)|(bytes[i+3]&63);cp-=65536;out+=String.fromCharCode(55296+(cp>>10))+String.fromCharCode(56320+(cp&1023));i+=4;}
    else i++;
  }
  return out;
}
function nextData(html){
  var m=html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
  if(!m)return null;
  try{return JSON.parse(m[1]);}catch(e){return null;}
}

function storyId(url){var m=(url||"").match(/\/story\/(\d+)/);return m?m[1]:"";}
function parseGenre(html){
  var j=nextData(html); var items=[];
  if(j&&j.props&&j.props.pageProps&&j.props.pageProps.genreData&&j.props.pageProps.genreData.list){
    var list=j.props.pageProps.genreData.list;
    for(var i=0;i<list.length;i++){var b=list[i]; if(!b.id||!b.name)continue;
      items.push({name:cleanText(b.name),link:BASE+"/story/"+b.id,cover:b.cover_url||b.s_cover_url||"",description:cleanText(b.author_name||"")});}
  }
  return items;
}
function parseRanking(doc){
  var items=[];var seen={};
  doc.select("a[href]").forEach(function(a){
    var href=a.attr("href")||"";
    var m=href.match(/^\/story\/(\d+)-([^\/]+)$/); if(!m)return;
    var link=BASE+"/story/"+m[1];
    var name=cleanText(a.text()); var img=a.select("img").first();
    var cover=img.attr("src")||img.attr("data-src")||"";
    if(cover.indexOf("default")!==-1)cover="";
    if(!name)name=cleanText(img.attr("alt"));
    if(!name||name.length<3)return;
    if(seen[link]!==undefined){
      var old=items[seen[link]];
      if(name.length>old.name.length)old.name=name;
      if(!old.cover&&cover)old.cover=cover;
      return;
    }
    seen[link]=items.length;
    items.push({name:name,link:link,cover:cover,description:""});
  });
  return items;
}

// ---- Đăng nhập chính chủ (tuỳ chọn) ----
// Dreame web login tại dreame.com/login (email/Google/Facebook/Apple); phiên là cookie u + s (.dreame.com).
// API wap-api nhận auth qua tham số u/s (interceptor web tự gắn) và cookie. Email/mật khẩu:
// POST wap-api/Login/loginWithEmail với mật khẩu mã hoá RSA như web.
// Ưu tiên Cookie người dùng dán (chứa u=...; s=...), sau đó phiên đã lưu,
// cuối cùng email/mật khẩu tự đăng nhập và lưu u/s ở localStorage (private).
// Guest (để trống hết) vẫn đọc chương free như cũ; chương coin/VIP chỉ mở
// khi tài khoản của người dùng đã mua/mở khoá trên site.
function authCookie() { try { return String(COOKIE || "").trim(); } catch (e) { return ""; } }
function authEmail() { try { return String(EMAIL || "").trim(); } catch (e) { return ""; } }
function authPassword() { try { return String(PASSWORD || ""); } catch (e) { return ""; } }
function cookieVal(name) {
    var m = authCookie().match(new RegExp("(?:^|;\\s*)" + name + "=([^;]+)"));
    return m ? m[1] : "";
}
function storedUS() {
    try {
        var u = localStorage.getItem("dreame_auth_u") || "", s = localStorage.getItem("dreame_auth_s") || "";
        if (u && s) return { u: u, s: s };
    } catch (e) {}
    return null;
}
function hasAuth() { return !!(authCookie() || storedUS() || (authEmail() && authPassword())); }
var _loginFailed = false;
function doLogin() {
    if (!authEmail() || !authPassword() || _loginFailed) return null;
    var enc = rsaEncryptPassword(authPassword());
    if (!enc) { _loginFailed = true; return null; }
    var r = fetch("https://wap-api.dreame.com/Login/loginWithEmail", {
        method: "POST",
        headers: { "User-Agent": UserAgent.chrome(), "Content-Type": "application/x-www-form-urlencoded", "Referer": BASE + "/login" },
        body: "user=" + encodeURIComponent(authEmail()) + "&password=" + encodeURIComponent(enc)
    });
    if (!r.ok) { _loginFailed = true; return null; }
    var j = null;
    try { j = r.json(); } catch (e) {}
    var d = j ? (j.dataJson || j.data || {}) : {};
    if (!d.u || !d.s) { _loginFailed = true; return null; }
    try { localStorage.setItem("dreame_auth_u", d.u, true); localStorage.setItem("dreame_auth_s", d.s, true); } catch (e) {}
    return { u: d.u, s: d.s };
}
function authUS() {
    var u = cookieVal("u"), s = cookieVal("s");
    if (u && s) return { u: u, s: s };
    var st = storedUS();
    if (st) return st;
    return doLogin();
}
function forceRelogin() {
    try { localStorage.removeItem("dreame_auth_u"); localStorage.removeItem("dreame_auth_s"); } catch (e) {}
    _loginFailed = false;
    return doLogin();
}
function authHeaders() {
    var h = { "User-Agent": UserAgent.chrome(), "Referer": BASE + "/" };
    if (authCookie()) h["Cookie"] = authCookie();
    else { var us = authUS(); if (us) h["Cookie"] = "u=" + us.u + "; s=" + us.s; }
    return h;
}
function authFetch(url) { return fetch(url, { headers: authHeaders() }); }

// RSA PKCS#1 v1.5 encrypt (1024-bit, e=65537) thuần JS cho Rhino:
// web Dreame/Ringdom mã hoá mật khẩu bằng JSEncrypt trước khi POST
// /Login/loginWithEmail (public key lấy từ JS đăng nhập của site).
var RSA_MODULUS_HEX = "b76014b77439a04bbc06c28f013846d2881484c41506aa385cdbc4e5284ba148ca409008445112799565366b9b209d8c3fa4a0f1de006e1afda59089165aa77c99d7eea4f0a02e84a9f584ed29dfc77790893afb6eb90786aaf23f4d43464e783447e2a7e3b1332592f9ad1628200e42bb08c39ce1caeb4fb812dc17e28b9103";
function rsaHexBytes(hex) { var out = []; for (var i = 0; i + 1 < hex.length; i += 2) out.push(parseInt(hex.substr(i, 2), 16)); return out; }
function rsaCmp(a, b) { for (var i = 0; i < a.length; i++) { if (a[i] !== b[i]) return a[i] < b[i] ? -1 : 1; } return 0; }
function rsaSub(a, b) { var out = new Array(a.length), borrow = 0; for (var i = a.length - 1; i >= 0; i--) { var v = a[i] - b[i] - borrow; if (v < 0) { v += 256; borrow = 1; } else borrow = 0; out[i] = v; } return out; }
function rsaAddMod(a, b, mod) { var out = new Array(mod.length), carry = 0; for (var i = mod.length - 1; i >= 0; i--) { var v = a[i] + b[i] + carry; out[i] = v & 255; carry = v >> 8; } if (carry || rsaCmp(out, mod) >= 0) out = rsaSub(out, mod); return out; }
function rsaMulMod(a, b, mod) {
    var result = new Array(mod.length), i, bit;
    for (i = 0; i < mod.length; i++) result[i] = 0;
    var cur = a.slice();
    for (i = mod.length - 1; i >= 0; i--) for (bit = 0; bit < 8; bit++) {
        if ((b[i] >> bit) & 1) result = rsaAddMod(result, cur, mod);
        cur = rsaAddMod(cur, cur, mod);
    }
    return result;
}
function rsaPowMod(base, mod) { var result = base.slice(); for (var i = 0; i < 16; i++) result = rsaMulMod(result, result, mod); return rsaMulMod(result, base, mod); }
function utf8Bytes(s) {
    var out = [];
    for (var i = 0; i < s.length; i++) {
        var c = s.charCodeAt(i);
        if (c < 128) out.push(c);
        else if (c < 2048) { out.push(192 | (c >> 6)); out.push(128 | (c & 63)); }
        else if (c >= 55296 && c <= 56319 && i + 1 < s.length) {
            var cp = 65536 + ((c & 1023) << 10) + (s.charCodeAt(++i) & 1023);
            out.push(240 | (cp >> 18)); out.push(128 | ((cp >> 12) & 63)); out.push(128 | ((cp >> 6) & 63)); out.push(128 | (cp & 63));
        } else { out.push(224 | (c >> 12)); out.push(128 | ((c >> 6) & 63)); out.push(128 | (c & 63)); }
    }
    return out;
}
function b64encodeBytes(bytes) {
    var chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
    var out = "";
    for (var i = 0; i < bytes.length; i += 3) {
        var a = bytes[i], b = i + 1 < bytes.length ? bytes[i + 1] : 0, c = i + 2 < bytes.length ? bytes[i + 2] : 0;
        out += chars.charAt(a >> 2) + chars.charAt(((a & 3) << 4) | (b >> 4));
        out += i + 1 < bytes.length ? chars.charAt(((b & 15) << 2) | (c >> 6)) : "=";
        out += i + 2 < bytes.length ? chars.charAt(c & 63) : "=";
    }
    return out;
}
function rsaEncryptPassword(password) {
    var mod = rsaHexBytes(RSA_MODULUS_HEX);
    var msg = utf8Bytes(String(password || ""));
    if (msg.length > mod.length - 11) return "";
    var block = [0, 2], i;
    for (i = 0; i < mod.length - msg.length - 3; i++) { var r = 0; while (r === 0) r = Math.floor(Math.random() * 256); block.push(r); }
    block.push(0);
    for (i = 0; i < msg.length; i++) block.push(msg[i]);
    return b64encodeBytes(rsaPowMod(block, mod));
}

function apiFetch(path) {
    var us = authUS();
    var url = API + path;
    if (us) url += (path.indexOf("?") === -1 ? "?" : "&") + "u=" + encodeURIComponent(us.u) + "&s=" + encodeURIComponent(us.s);
    return fetch(url, { headers: authHeaders() });
}
