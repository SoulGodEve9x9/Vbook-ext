var BASE="https://www.buenovela.com";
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

function abs(u){if(!u)return "";if(u.indexOf("//")===0)return "https:"+u;if(u.indexOf("http")===0)return u;if(u.charAt(0)==="/")return BASE+u;return BASE+"/"+u;}
function parseBooks(doc){
  var items=[];var seen={};
  doc.select("a[href]").forEach(function(a){
    var href=a.attr("href")||"";
    if(!/^\/libro\/[^\/]+_\d+$/.test(href))return;
    var link=abs(href); if(seen[link])return;
    var name=cleanText(a.text()); var img=a.select("img").first();
    var cover=img.attr("src")||img.attr("data-src")||"";
    if(!name)name=cleanText(img.attr("alt"));
    if(!name)return; seen[link]=1;
    items.push({name:name,link:link,cover:abs(cover),description:""});
  });
  return items;
}

// --- Đăng nhập tài khoản chính chủ Buenovela (cơ chế web thật, reverse từ
// dist/app.*.js của buenovela.com, kiểm chứng guest 2027-01-01):
// - Login email: POST /hwyc/user/login JSON
//   {accessToken:<email>, loginType:"email", oauthVerifier:"", password}
//   -> status 0 + Set-Cookie TOKEN=... (web kiểm tra cookie TOKEN, axios
//   withCredentials; status 6 = chưa đăng nhập).
// - API: POST /hwyc/book/detail, /hwyc/chapter/list/preview (records có
//   unlock/charge/chapterResourceUrl), /hwyc/chapter/detail (chương khoá chỉ
//   có previewContent + price, không có content), /hwyc/user/info.
// - Extension KHÔNG gọi endpoint unlock, không tự trừ coin: chương chưa mở
//   báo rõ để người dùng tự mở trên web/app bằng tài khoản của họ.
function cfgText(name) {
    try {
        if (name === "EMAIL") return EMAIL || "";
        if (name === "PASSWORD") return PASSWORD || "";
        if (name === "COOKIE") return COOKIE || "";
    } catch (e) {}
    return "";
}
function normalizeCookie(raw, cookieName) {
    var s = cleanText(raw || "");
    if (!s) return "";
    if (s.toLowerCase().indexOf("cookie:") === 0) s = cleanText(s.substring(7));
    if (s.indexOf(cookieName + "=") >= 0 || s.indexOf(";") >= 0) return s;
    return cookieName + "=" + s;
}
function storedCookie() {
    try {
        var t = localStorage.getItem("buenovela_token");
        if (t) return "TOKEN=" + t;
    } catch (e) {}
    return "";
}
function loginBuenovela() {
    var email = cfgText("EMAIL"), password = cfgText("PASSWORD");
    if (!email || !password) return "";
    var r = fetch(BASE + "/hwyc/user/login", {
        method: "POST",
        headers: { "User-Agent": UserAgent.chrome(), "Content-Type": "application/json", "currentLanguage": "es", "Referer": BASE + "/login" },
        body: JSON.stringify({ accessToken: email, loginType: "email", oauthVerifier: "", password: password })
    });
    if (!r.ok) return "";
    var j = null;
    try { j = r.json(); } catch (e) {}
    if (!j || j.status !== 0) return "";
    var setCookie = "";
    try { if (r.header) setCookie = r.header("set-cookie") || ""; } catch (e) {}
    var m = String(setCookie).match(/TOKEN=([^;]+)/);
    if (m) {
        try { localStorage.setItem("buenovela_token", m[1], true); } catch (e) {}
        return "TOKEN=" + m[1];
    }
    // Cookie jar của vBook đã lưu Set-Cookie; không đọc được header thì coi
    // như đã login (request sau vẫn mang cookie jar), nhưng không có chuỗi
    // cookie để gắn tay.
    return "JAR";
}
function authCookie(forceLogin) {
    var pasted = normalizeCookie(cfgText("COOKIE"), "TOKEN");
    if (pasted && !forceLogin) return pasted;
    if (!forceLogin) {
        var cached = storedCookie();
        if (cached) return cached;
    }
    var fresh = loginBuenovela();
    if (fresh) return fresh;
    return pasted || storedCookie();
}
function hasAuth() {
    return !!(cfgText("COOKIE") || (cfgText("EMAIL") && cfgText("PASSWORD")) || storedCookie());
}
var AUTH_BROKEN = false;
function authHeaders(guestOnly) {
    var h = { "User-Agent": UserAgent.chrome(), "currentLanguage": "es" };
    if (!guestOnly && !AUTH_BROKEN) {
        var c = authCookie(false);
        if (c && c !== "JAR") h["Cookie"] = c;
    }
    return h;
}
function apiPost(path, obj) {
    var retried = false, guestRetry = false;
    while (true) {
        var h = authHeaders(guestRetry);
        h["Content-Type"] = "application/json";
        h["Referer"] = BASE + "/";
        var r = fetch(BASE + path, { method: "POST", headers: h, body: JSON.stringify(obj || {}) });
        if (!r.ok) return null;
        var j = null;
        try { j = r.json(); } catch (e) { return null; }
        // status 6 = chưa login, status 1 = cookie TOKEN sai/hết hạn:
        // login lại bằng email/mật khẩu một lần; không được thì thử lại
        // guest để chương free vẫn đọc được và đánh dấu AUTH_BROKEN.
        if (j && (j.status === 6 || j.status === 1) && !guestRetry && hasAuth()) {
            if (!retried && cfgText("EMAIL") && cfgText("PASSWORD")) {
                retried = true;
                try { localStorage.removeItem("buenovela_token"); } catch (e) {}
                if (loginBuenovela()) continue;
            }
            AUTH_BROKEN = true;
            guestRetry = true;
            continue;
        }
        return j;
    }
}
function bookSlugOf(url) {
    var m = String(url || "").match(/\/libro\/([^\/]+)/);
    return m ? m[1] : "";
}
function idsOf(url) {
    var out = [], re = /_(\d+)(?:\/|$)/g, m;
    while ((m = re.exec(String(url || ""))) !== null) out.push(m[1]);
    return out;
}
