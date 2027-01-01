let BASE_URL = "https://pluto.tv";
try { if (DOMAIN) BASE_URL = DOMAIN.replace(/\/+$/, ""); } catch (error) {}
function normalizeUrl(url) {
    if (!url) return BASE_URL;
    url = String(url).trim();
    if (url.indexOf("//") === 0) url = "https:" + url;
    if (url.charAt(0) === "/") return BASE_URL + url;
    return url;
}
let CLIENT_ID = "11111111-2222-4333-8444-555555555555";
// Pluto TV vốn free toàn bộ (AVOD), tài khoản chỉ để đồng bộ yêu thích/
// lịch sử, không có VIP trả phí. Đăng nhập tuỳ chọn: email/mật khẩu
// chính chủ gửi tới boot.pluto.tv khi khởi tạo phiên (cơ chế client
// Pluto dùng username/password ở /v4/start; chưa verify live với tài
// khoản thật) và/hoặc Cookie pluto.tv dán tay. Lỗi đăng nhập thì tự
// rơi về phiên guest, không chặn xem free.
function authCookie() { try { return String(COOKIE || "").trim(); } catch (error) { return ""; } }
function authEmail() { try { return String(EMAIL || "").trim(); } catch (error) { return ""; } }
function authPassword() { try { return String(PASSWORD || ""); } catch (error) { return ""; } }
function hasAuth() { return !!(authCookie() || (authEmail() && authPassword())); }
function authHeaders(extra) {
    let h = { "User-Agent": UserAgent.chrome() };
    if (authCookie()) h["Cookie"] = authCookie();
    if (extra) for (let k in extra) h[k] = extra[k];
    return h;
}
function bootCacheKey() {
    if (!hasAuth()) return "plutoBoot";
    let e = authEmail(), hash = 0;
    for (let i = 0; i < e.length; i++) hash = ((hash * 31) + e.charCodeAt(i)) % 1000000007;
    return "plutoBootAuth" + hash;
}
function bootOnce(withAuth) {
    let url = "https://boot.pluto.tv/v4/start?appName=web&appVersion=8.0.0&deviceVersion=120&deviceModel=web&deviceMake=chrome&deviceType=web&clientID=" + CLIENT_ID + "&clientModelNumber=1.0.0&serverSideAds=false&clientTime=" + Math.floor(new Date().getTime() / 1000);
    if (withAuth && authEmail() && authPassword())
        url += "&username=" + encodeURIComponent(authEmail()) + "&password=" + encodeURIComponent(authPassword());
    let r = fetch(url, { headers: withAuth ? authHeaders() : { "User-Agent": UserAgent.chrome() } });
    if (!r.ok) return null;
    let j = null;
    try { j = r.json(); } catch (error) { return null; }
    if (!j || !j.sessionToken) return null;
    let sess = j.session || {};
    return { t: new Date().getTime(), token: j.sessionToken || "", stitcher: j.stitcherParams || "",
        region: sess.activeRegion || sess.countryCode || "",
        loggedIn: !!(sess.userId || sess.user || j.user || j.userId), auth: !!withAuth };
}
function boot() {
    let key = bootCacheKey(), cached = "";
    try { cached = localStorage.getItem(key) || ""; } catch (error) {}
    if (cached) {
        try { let c = JSON.parse(cached); if (c && c.t && (new Date().getTime() - c.t) < 1800000) return c; } catch (error) {}
    }
    let out = hasAuth() ? bootOnce(true) : null;
    if (!out) out = bootOnce(false); // guest fallback, giữ nguyên free
    if (!out) return null;
    try { localStorage.setItem(key, JSON.stringify(out), true); } catch (error) {}
    return out;
}
function apiGet(host, path) {
    let b = boot();
    if (!b) return null;
    let r = fetch(host + path, { headers: authHeaders({ "Authorization": "Bearer " + b.token }) });
    if (!r.ok) return null;
    try { return r.json(); } catch (error) { return null; }
}
function coverOf(v) {
    if (v.poster16_9 && v.poster16_9.path) return v.poster16_9.path;
    if (v.featuredImage && v.featuredImage.path) return v.featuredImage.path;
    if (v.covers && v.covers.length && v.covers[0].url) return v.covers[0].url;
    return "";
}
function toItems(list) {
    let items = [];
    (list || []).forEach(function (v) {
        if (!v._id || !v.name || (v.type && v.type !== "movie")) return;
        items.push({ name: v.name, cover: coverOf(v), link: BASE_URL + "/on-demand/movies/" + v._id + "?type=" + (v.type || "movie"),
            description: v.genre || "", tag: v.rating || "" });
    });
    return items;
}
