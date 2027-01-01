let BASE_URL = "https://book.qq.com";
try { if (DOMAIN) BASE_URL = DOMAIN.replace(/\/+$/, ""); } catch (error) {}
let UA = "Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 Chrome/120 Mobile Safari/537.36";
function normalizeUrl(url) {
    if (!url) return BASE_URL;
    if (url.indexOf("//") === 0) url = "https:" + url;
    if (url.charAt(0) === "/") return BASE_URL + url;
    return url.replace(/^https?:\/\/[^\/?#]+/i, BASE_URL);
}
function cleanText(s) { return (s || "").replace(/\s+/g, " ").trim(); }
function fetchDoc(url) {
    let headers = { "User-Agent": UA };
    let c = authCookie();
    if (c) headers["Cookie"] = c;
    let response = fetch(url, { headers: headers });
    if (!response.ok) return null;
    return response.html();
}
function parseItems(doc) {
    let map = {}; let order = [];
    doc.select("a[href]").forEach(function (el) {
        let href = el.attr("href") || "";
        let m = href.match(/\/book-detail\/(\d+)/);
        if (!m) return;
        let img = el.select("img").first();
        let cover = img ? (img.attr("src") || img.attr("data-src") || "") : "";
        if (cover.indexOf("//") === 0) cover = "https:" + cover;
        let titleEl = el.select(".title").first();
        let name = cleanText(titleEl ? titleEl.text() : "");
        if (!name) name = cleanText(el.attr("title") || (img ? img.attr("alt") : ""));
        if (!name || name.length > 80) return;
        if (!cover) cover = "https://wfqqreader-1252317822.image.myqcloud.com/cover/" + m[1].slice(-3) + "/" + m[1] + "/t5_" + m[1] + ".jpg";
        if (!map[m[1]]) { map[m[1]] = { name: name, link: BASE_URL + "/book-detail/" + m[1], cover: cover, description: "" }; order.push(m[1]); }
        else if (cover && !map[m[1]].cover) map[m[1]].cover = cover;
    });
    let items = [];
    for (let i = 0; i < order.length; i++) items.push(map[order[i]]);
    return items;
}
let GENRES = [
    { title: "首页推荐", input: "/", script: "search.js" },
    { title: "分类排行", input: "/book-cate", script: "search.js" }
];

// ---- Đăng nhập chính chủ (tuỳ chọn) ----
// QQ阅读 (book.qq.com) đăng nhập QQ/WeChat/tài khoản qua ptlogin.yuewen.com
// (quét QR/xác nhận trên điện thoại) nên không có API tài khoản/mật khẩu để
// tự đăng nhập — dùng phiên cookie của book.qq.com: uid + ywguid + ywkey
// (đăng nhập QQ còn có uin/skey của .qq.com). Chương hội viên/đã mua trả
// nội dung đầy đủ khi kèm cookie; guest chỉ nhận preview + nút đăng nhập.
// Cách 1: mở trang hỗ trợ (support_url) và đăng nhập trong trình duyệt
// vBook — extension tự lấy phiên WebView qua localCookie (chỉ lọc cookie đăng nhập của site này).
// Cách 2: dán Cookie phiên của bạn vào cấu hình COOKIE (ưu tiên hơn WebView).
// Để trống = guest, vẫn đọc nội dung free như cũ. Nội dung khoá chỉ mở khi
// tài khoản đã mua/có VIP trên site; không bypass, không lưu mật khẩu.
let AUTH_COOKIE_NAMES = ["uid", "ywguid", "ywkey", "_csrfToken", "uin", "skey", "p_skey", "lskey", "pt2gguin", "RK", "ptcz"];
let AUTH_KEY_NAMES = ["ywkey", "skey", "p_skey"];
function parseCookiePairs(s) {
    let out = [];
    s = String(s || "").replace(/^\s*cookie\s*:/i, "").replace(/[\r\n]+/g, ";");
    let parts = s.split(";");
    for (let i = 0; i < parts.length; i++) {
        let p = parts[i].trim();
        let eq = p.indexOf("=");
        if (eq <= 0) continue;
        let name = p.substring(0, eq).trim();
        let value = p.substring(eq + 1).trim();
        if (!name || !value) continue;
        let low = name.toLowerCase();
        if (low === "path" || low === "domain" || low === "expires" || low === "max-age" ||
            low === "secure" || low === "httponly" || low === "samesite") continue;
        out.push({ name: name, value: value });
    }
    return out;
}
function cookieNameAllowed(name) {
    if (!AUTH_COOKIE_NAMES.length) return true;
    for (let i = 0; i < AUTH_COOKIE_NAMES.length; i++)
        if (AUTH_COOKIE_NAMES[i] === name) return true;
    return false;
}
function configCookieRaw() {
    let s = "";
    try { s = String(COOKIE || "").trim(); } catch (error) {}
    
    return s;
}
function webviewCookieRaw() {
    try {
        if (typeof localCookie !== "undefined" && localCookie && localCookie.getCookie)
            return String(localCookie.getCookie() || "");
    } catch (error) {}
    return "";
}
// Trả {cookie, source, names}: cookie đã gộp (config thắng WebView khi trùng
// tên), source = "config" | "webview" | "none", names = tên cookie có mặt
// (chỉ tên, dùng cho debug — không bao giờ in giá trị).
function authState() {
    let map = {}; let order = [];
    let web = parseCookiePairs(webviewCookieRaw());
    let i, pair;
    for (i = 0; i < web.length; i++) {
        pair = web[i];
        if (!cookieNameAllowed(pair.name)) continue;
        if (!map[pair.name]) order.push(pair.name);
        map[pair.name] = pair.value;
    }
    let cfg = parseCookiePairs(configCookieRaw());
    for (i = 0; i < cfg.length; i++) {
        pair = cfg[i];
        if (!map[pair.name]) order.push(pair.name);
        map[pair.name] = pair.value;
    }
    let pairs = [];
    for (i = 0; i < order.length; i++) pairs.push(order[i] + "=" + map[order[i]]);
    return {
        cookie: pairs.join("; "),
        source: cfg.length ? "config" : (pairs.length ? "webview" : "none"),
        names: order
    };
}
function authCookie() { return authState().cookie; }
function hasAuth() {
    let st = authState();
    if (st.source === "config") return true;
    for (let i = 0; i < AUTH_KEY_NAMES.length; i++)
        if (st.names.indexOf(AUTH_KEY_NAMES[i]) !== -1) return true;
    return false;
}
function lockedError(what) {
    if (!hasAuth())
        return what + ": chưa đăng nhập. Mở trang hỗ trợ của extension để đăng nhập tài khoản chính chủ trong trình duyệt vBook, hoặc dán Cookie phiên vào cấu hình, rồi mua/mở khoá trên site trước.";
    return what + ": tài khoản chưa mua/mở khoá nội dung này, hoặc phiên đăng nhập đã hết hạn. Hãy mua bằng tài khoản chính chủ trên site, hoặc đăng nhập lại / dán Cookie mới.";
}
