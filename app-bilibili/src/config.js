let BASE_URL = "https://www.bilibili.com";
try { if (DOMAIN) BASE_URL = DOMAIN.replace(/\/+$/, ""); } catch (error) {}
function normalizeUrl(url) {
    if (!url) return BASE_URL;
    url = String(url).trim();
    if (url.indexOf("//") === 0) url = "https:" + url;
    if (url.charAt(0) === "/") return BASE_URL + url;
    return url;
}
function httpsUrl(u) { return u ? String(u).replace(/^http:\/\//, "https://") : ""; }
function stripTags(s) { return String(s || "").replace(/<[^>]+>/g, ""); }
function buvidCookie() {
    let c = "";
    try { c = localStorage.getItem("buvid") || ""; } catch (error) {}
    if (c) return c;
    let r = fetch("https://api.bilibili.com/x/frontend/finger/spi", { headers: { "User-Agent": UserAgent.chrome(), "Referer": BASE_URL + "/" } });
    if (r.ok) {
        let j = r.json();
        if (j && j.data && j.data.b_3) {
            c = "buvid3=" + j.data.b_3 + "; buvid4=" + (j.data.b_4 || "");
            try { localStorage.setItem("buvid", c, true); } catch (error) {}
        }
    }
    return c;
}
function apiGet(path) {
    let headers = { "User-Agent": UserAgent.chrome(), "Referer": BASE_URL + "/" };
    // Cookie đăng nhập (nếu có) + buvid chống bot; buvid trong phiên đăng
    // nhập thắng buvid guest tự sinh.
    let auth = authCookie();
    let buvid = buvidCookie();
    let names = authState().names;
    let parts = [];
    if (buvid && names.indexOf("buvid3") === -1) parts.push(buvid);
    if (auth) parts.push(auth);
    if (parts.length) headers["Cookie"] = parts.join("; ");
    let r = fetch("https://api.bilibili.com" + path, { headers: headers });
    if (!r.ok) return null;
    try { return r.json(); } catch (error) { return null; }
}
function ugcItem(v) {
    return { name: stripTags(v.title), cover: httpsUrl(v.pic), link: BASE_URL + "/video/" + v.bvid,
        description: v.owner ? v.owner.name : (v.author || ""), tag: v.tname || "" };
}
function pgcItem(v) {
    let sid = v.season_id || v.media_id;
    return { name: stripTags(v.title), cover: httpsUrl(v.cover), link: BASE_URL + "/bangumi/play/ss" + sid,
        description: v.index_show || "", tag: v.badge || "" };
}

// ---- Đăng nhập chính chủ (tuỳ chọn) ----
// Bilibili đăng nhập tại passport.bilibili.com/login (quét QR/SMS/captcha)
// nên không có API tài khoản/mật khẩu để tự đăng nhập — dùng phiên cookie
// .bilibili.com: SESSDATA là chính, kèm bili_jct + DedeUserID. Tập Đại hội
// viên: playurl kèm SESSDATA của tài khoản VIP trả stream đầy đủ, guest
// chỉ nhận bản preview (is_preview). Kiểm tra đăng nhập/VIP bằng
// /x/web-interface/nav (isLogin, vipStatus).
// Cách 1: mở trang hỗ trợ (support_url) và đăng nhập trong trình duyệt
// vBook — extension tự lấy phiên WebView qua localCookie (chỉ lọc cookie đăng nhập của site này).
// Cách 2: dán Cookie phiên của bạn vào cấu hình COOKIE (ưu tiên hơn WebView).
// Để trống = guest, vẫn đọc nội dung free như cũ. Nội dung khoá chỉ mở khi
// tài khoản đã mua/có VIP trên site; không bypass, không lưu mật khẩu.
let AUTH_COOKIE_NAMES = ["SESSDATA", "bili_jct", "DedeUserID", "DedeUserID__ckMd5", "sid", "buvid3", "buvid4", "b_nut", "_uuid"];
let AUTH_KEY_NAMES = ["SESSDATA"];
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
        // Dán riêng giá trị SESSDATA (không có dấu =) cũng nhận.
    if (s && s.indexOf("=") === -1 && s.indexOf(";") === -1 && s.indexOf(" ") === -1)
        s = "SESSDATA=" + s;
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

// Trạng thái đăng nhập/VIP từ nav API (chỉ gọi khi có SESSDATA).
// Trả {isLogin, vip, uname} hoặc null nếu không kiểm tra được.
function loginState() {
    if (!hasAuth()) return { isLogin: false, vip: false, uname: "" };
    let j = apiGet("/x/web-interface/nav");
    if (!j || !j.data) return null;
    return {
        isLogin: !!j.data.isLogin,
        vip: j.data.vipStatus === 1,
        uname: j.data.uname || ""
    };
}
