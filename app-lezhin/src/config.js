
// Lezhin Comics app (com.lezhin.comics) guest mechanism, verified 2027-01-01:
// - Listing/search API: GET https://api.lezhin.com/v2/content-list/ranking
//   and /v2/advanced-search?q=&t=all&order=popular&offset=&limit= (no auth)
// - Detail page RSC embeds episodes {id,name,seq,coin,freedAt}; only episodes
//   with coin==0 or freedAt<=now are free for guests. Coin episodes are locked
//   and are NOT listed.
// - Free episode viewer RSC embeds scroll image paths; images are served from
//   rcdn.lezhin.com with a CloudFront signature from the public guest endpoint
//   /v2/cloudfront/signed-url/generate?contentId=&episodeId=&firstCheckType=F&q=40&purchased=false
let BASE = "https://www.lezhinus.com";
let API = "https://api.lezhin.com";
function headers(guestOnly) {
    var h = { "User-Agent": UserAgent.chrome(), "Referer": BASE + "/", "x-lz-country": "us", "x-lz-locale": "en-US", "x-lz-adult": "0" };
    if (!guestOnly && !AUTH_BROKEN && hasAuth()) {
        var t = authToken(false);
        if (t) h["Authorization"] = "Bearer " + t;
    }
    return h;
}
function coverOf(id) { return "https://ccdn.lezhin.com/v2/comics/" + id + "/images/tall.jpg"; }
function mapItems(list) {
    let out = [], seen = {};
    (list || []).forEach(function (it) {
        if (!it || !it.alias || seen[it.alias]) return;
        seen[it.alias] = 1;
        let desc = "";
        if (it.genres && it.genres.length) desc = it.genres.join(", ");
        if (it.freedEpisodeSize) desc += (desc ? " · " : "") + it.freedEpisodeSize + " tập free";
        out.push({ name: it.title || it.alias, link: BASE + "/en/comic/" + it.alias, cover: it.id ? coverOf(it.id) : "", description: desc, host: BASE });
    });
    return out;
}
function apiList(path) {
    let retried = false, guestRetry = false;
    while (true) {
        let r = fetch(API + path, { headers: headers(guestRetry) });
        let j = null;
        if (r.ok) { try { j = r.json(); } catch (error) {} }
        if (j && j.code === 0) return j.data;
        if (hasAuth() && !guestRetry && (r.status === 401 || r.status === 403 || (j && j.code !== 0))) {
            if (!retried && (cfgText("EMAIL") && cfgText("PASSWORD") || cookieString())) {
                retried = true;
                AUTH_TOKEN_CACHE = null;
                try { localStorage.removeItem("lezhin_access_token"); } catch (error) {}
                if (authToken(true)) continue;
            }
            AUTH_BROKEN = true;
            guestRetry = true;
            continue;
        }
        return null;
    }
}
function unescapeRsc(text) {
    return String(text || "").split('\\"').join('"').split("\\u0026").join("&")
        .split("&quot;").join('"').split("&amp;").join("&");
}
function aliasOf(url) {
    let m = String(url || "").match(/\/comic\/([^\/\?]+)/);
    return m ? m[1] : "";
}

// --- Đăng nhập tài khoản chính chủ Lezhin (cơ chế web thật, reverse từ
// chunk login + chunk auth của lezhinus.com, kiểm chứng guest 2027-01-01):
// - Login email: POST https://www.lezhinus.com/api/authentication/login
//   JSON {email,password,remember,language:"en",provider:"email"}
//   -> data.appConfig.accessToken + Set-Cookie phiên (refresh).
// - Refresh: POST /api/authentication/refresh-token (mang cookie phiên)
//   -> {tokens:{accessToken,refreshToken}}.
// - API api.lezhin.com: header Authorization: Bearer <accessToken>.
//   Trang www (detail/viewer SSR): mang cookie phiên để server biết
//   tài khoản/tập đã mua.
// - Extension không tự mua tập coin: tập chưa mua báo rõ, người dùng tự
//   mua trên web/app bằng tài khoản của họ.
function cfgText(name) {
    try {
        if (name === "EMAIL") return EMAIL || "";
        if (name === "PASSWORD") return PASSWORD || "";
        if (name === "COOKIE") return COOKIE || "";
        if (name === "TOKEN") return TOKEN || "";
    } catch (e) {}
    return "";
}
function storedVal(key) {
    try { return localStorage.getItem(key) || ""; } catch (e) { return ""; }
}
function storeVal(key, val) {
    try { localStorage.setItem(key, val, true); } catch (e) {}
}
function cookieString() {
    var s = String(cfgText("COOKIE") || "").replace(/^\s+|\s+$/g, "");
    if (s.toLowerCase().indexOf("cookie:") === 0) s = s.substring(7).replace(/^\s+/, "");
    if (s) return s;
    return storedVal("lezhin_cookie");
}
function jwtExp(token) {
    try {
        var parts = String(token || "").split(".");
        if (parts.length < 2) return 0;
        var b64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
        while (b64.length % 4) b64 += "=";
        var json = "";
        if (typeof atob === "function") json = atob(b64);
        else return 0;
        var payload = JSON.parse(json);
        return payload && payload.exp ? payload.exp * 1000 : 0;
    } catch (e) { return 0; }
}
function tokenAlive(token) {
    if (!token) return false;
    var exp = jwtExp(token);
    return !exp || exp > new Date().getTime() + 60000;
}
function pickAccessToken(j) {
    if (!j) return "";
    var d = j.data || j;
    if (d.appConfig && d.appConfig.accessToken) return d.appConfig.accessToken;
    if (d.tokens && d.tokens.accessToken) return d.tokens.accessToken;
    if (j.tokens && j.tokens.accessToken) return j.tokens.accessToken;
    if (d.accessToken) return d.accessToken;
    return "";
}
function captureCookie(r) {
    try {
        var sc = r.header ? (r.header("set-cookie") || "") : "";
        var pair = String(sc).split(";")[0];
        if (pair && pair.indexOf("=") > 0) storeVal("lezhin_cookie", pair);
    } catch (e) {}
}
function loginLezhin() {
    var email = cfgText("EMAIL"), password = cfgText("PASSWORD");
    if (!email || !password) return "";
    var r = fetch(BASE + "/api/authentication/login", {
        method: "POST",
        headers: { "User-Agent": UserAgent.chrome(), "Content-Type": "application/json", "Referer": BASE + "/en/login" },
        body: JSON.stringify({ email: email, password: password, remember: true, language: "en", provider: "email" })
    });
    captureCookie(r);
    if (!r.ok) return "";
    var j = null;
    try { j = r.json(); } catch (e) { return ""; }
    var token = pickAccessToken(j);
    if (token) storeVal("lezhin_access_token", token);
    return token;
}
function refreshLezhin() {
    var cookie = cookieString();
    if (!cookie) return "";
    var r = fetch(BASE + "/api/authentication/refresh-token", {
        method: "POST",
        headers: { "User-Agent": UserAgent.chrome(), "Cookie": cookie, "Referer": BASE + "/en" }
    });
    captureCookie(r);
    if (!r.ok) return "";
    var j = null;
    try { j = r.json(); } catch (e) { return ""; }
    var token = pickAccessToken(j);
    if (token) storeVal("lezhin_access_token", token);
    return token;
}
var AUTH_TOKEN_CACHE = null;
function authToken(force) {
    if (!force && AUTH_TOKEN_CACHE !== null) return AUTH_TOKEN_CACHE;
    var pasted = String(cfgText("TOKEN") || "").replace(/^\s+|\s+$/g, "");
    if (pasted.indexOf("Bearer ") === 0) pasted = pasted.substring(7);
    var token = "";
    if (!force && pasted && tokenAlive(pasted)) token = pasted;
    if (!token && !force) {
        var cached = storedVal("lezhin_access_token");
        if (cached && tokenAlive(cached)) token = cached;
    }
    if (!token) token = refreshLezhin();
    if (!token) token = loginLezhin();
    if (!token) token = pasted || storedVal("lezhin_access_token");
    AUTH_TOKEN_CACHE = token || "";
    return AUTH_TOKEN_CACHE;
}
function hasAuth() {
    return !!(cfgText("TOKEN") || cfgText("COOKIE") || (cfgText("EMAIL") && cfgText("PASSWORD")) || storedVal("lezhin_access_token") || storedVal("lezhin_cookie"));
}
var AUTH_BROKEN = false;
function pageHeaders() {
    var h = headers();
    var cookie = cookieString();
    if (cookie && !AUTH_BROKEN) h["Cookie"] = cookie;
    return h;
}
