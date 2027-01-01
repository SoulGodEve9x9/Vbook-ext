
// Toomics app (com.toomics.global.google) guest mechanism, verified 2027-01-01:
// - Listing HTML: /en/webtoon/ranking, /en/webtoon/recent,
//   /en/webtoon/ranking/genre/<id> (anchors /en/webtoon/episode/toon/<id>)
// - Search JSON: GET /webtoon/get_search_data_v2?keyword=&page= (no auth)
// - Episode list: free guest episodes link straight to
//   /en/webtoon/detail/code/<code>/ep/<n>/toon/<id>; locked episodes open a
//   login/VIP popup instead and are NOT listed.
// - Free viewer images are signed URLs in img[data-src]; CDN needs Referer.
let BASE = "https://global.toomics.com";
function headers(guestOnly) {
    // no Referer: site redirects episode list to viewer when Referer present
    let h = { "User-Agent": UserAgent.chrome() };
    if (!guestOnly && hasAuth()) {
        let c = authCookie(false);
        if (c && c !== "JAR") h["Cookie"] = c;
    }
    return h;
}
function decodeEntities(s) {
    return String(s || "").replace(/&amp;/g, "&").replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").trim();
}
function parseListing(html) {
    let items = [], seen = {};
    let re = /href="\/en\/webtoon\/episode\/toon\/(\d+)"[\s\S]{0,600}?<img[^>]+src="(https:\/\/thumb[^"]+)"[\s\S]{0,600}?<h4 class="title">([^<]+)<\/h4>/g;
    let m;
    while ((m = re.exec(html)) !== null) {
        if (seen[m[1]]) continue;
        seen[m[1]] = 1;
        items.push({ name: decodeEntities(m[3]), link: BASE + "/en/webtoon/episode/toon/" + m[1], cover: decodeEntities(m[2]), description: "", host: BASE });
    }
    if (items.length === 0) {
        let re2 = /href="\/en\/webtoon\/episode\/toon\/(\d+)"[\s\S]{0,800}?<h4 class="title">([^<]+)<\/h4>/g;
        while ((m = re2.exec(html)) !== null) {
            if (seen[m[1]]) continue;
            seen[m[1]] = 1;
            items.push({ name: decodeEntities(m[2]), link: BASE + "/en/webtoon/episode/toon/" + m[1], cover: "", description: "", host: BASE });
        }
    }
    return items;
}
function listingPage(path) {
    let r = fetch(BASE + path, { headers: headers() });
    let items = r.ok ? parseListing(r.text()) : [];
    if (!items.length && hasAuth()) {
        r = fetch(BASE + path, { headers: headers(true) });
        if (r.ok) items = parseListing(r.text());
    }
    return items.length ? items : null;
}

// --- Đăng nhập tài khoản chính chủ Toomics (cơ chế web thật, reverse từ
// static-g.toomics.com/assets/web/js/base.js, kiểm chứng guest 2027-01-01):
// - Login email: POST /en/auth/layer_login form
//   {user_id:<email>, user_pw, save_user_id:1, keep_cookie:1, returnUrl,
//    direction, login_chk, vip_chk} -> JSON code 200 + Set-Cookie phiên
//   GTOOMICS* (cisession...). Mọi trang/API sau đó mang cookie phiên.
// - Danh sách tập: tập free có location.href='/en/webtoon/detail/...';
//   tập khoá guest mở popup modal-login kèm URL tập; khi đã đăng nhập
//   server render theo quyền VIP/coin của tài khoản.
// - Extension không tự mua tập VIP/coin: tập chưa có quyền báo rõ.
function cfgText(name) {
    try {
        if (name === "EMAIL") return EMAIL || "";
        if (name === "PASSWORD") return PASSWORD || "";
        if (name === "COOKIE") return COOKIE || "";
    } catch (e) {}
    return "";
}
function storedCookie() {
    try { return localStorage.getItem("toomics_cookie") || ""; } catch (e) { return ""; }
}
function formEncode(obj) {
    let parts = [];
    for (let k in obj) parts.push(encodeURIComponent(k) + "=" + encodeURIComponent(obj[k]));
    return parts.join("&");
}
function loginToomics() {
    let email = cfgText("EMAIL"), password = cfgText("PASSWORD");
    if (!email || !password) return "";
    let r = fetch(BASE + "/en/auth/layer_login", {
        method: "POST",
        headers: { "User-Agent": UserAgent.chrome(), "Content-Type": "application/x-www-form-urlencoded", "Referer": BASE + "/en", "X-Requested-With": "XMLHttpRequest" },
        body: formEncode({ user_id: email, user_pw: password, save_user_id: 1, keep_cookie: 1, returnUrl: "/en", direction: "", login_chk: "", vip_chk: "" })
    });
    if (!r.ok) return "";
    let j = null;
    try { j = r.json(); } catch (e) { return ""; }
    if (!j || j.code !== 200) return "";
    let pair = "";
    try {
        let sc = r.header ? (r.header("set-cookie") || "") : "";
        pair = String(sc).split(";")[0];
    } catch (e) {}
    if (pair && pair.indexOf("=") > 0) {
        try { localStorage.setItem("toomics_cookie", pair, true); } catch (e) {}
        return pair;
    }
    // Cookie jar của vBook đã lưu Set-Cookie phiên.
    return "JAR";
}
var AUTH_COOKIE_CACHE = null;
function authCookie(forceLogin) {
    if (!forceLogin && AUTH_COOKIE_CACHE !== null) return AUTH_COOKIE_CACHE;
    let pasted = String(cfgText("COOKIE") || "").replace(/^\s+|\s+$/g, "");
    if (pasted.toLowerCase().indexOf("cookie:") === 0) pasted = pasted.substring(7).replace(/^\s+/, "");
    let cookie = "";
    if (!forceLogin && pasted) cookie = pasted;
    if (!cookie && !forceLogin) cookie = storedCookie();
    if (!cookie) cookie = loginToomics();
    if (!cookie) cookie = pasted || storedCookie();
    AUTH_COOKIE_CACHE = cookie || "";
    return AUTH_COOKIE_CACHE;
}
function hasAuth() {
    return !!(cfgText("COOKIE") || (cfgText("EMAIL") && cfgText("PASSWORD")) || storedCookie());
}
