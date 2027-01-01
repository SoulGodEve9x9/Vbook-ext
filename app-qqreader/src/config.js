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
        if (!map[m[1]]) { map[m[1]] = { name: name, link: BASE_URL + "/book-detail/" + m[1], cover: cover, description: fanqieRowDesc(el, name) }; order.push(m[1]); }
        else if (cover && !map[m[1]].cover) map[m[1]].cover = cover;
    });
    let items = [];
    for (let i = 0; i < order.length; i++) items.push(map[order[i]]);
    return items;
}
// Real category/sort inputs from book.qq.com/book-cate (the bare /book-cate
// page has no book-detail links, so the old tab listed nothing).
let GENRES = [
    { title: "首页推荐", input: "/", script: "search.js" },
    { title: "人气排行", input: "/book-cate/0-0-0-0-0-0-0-1", script: "search.js" },
    { title: "更新", input: "/book-cate/0-0-0-0-0-0-3-1", script: "search.js" },
    { title: "玄幻", input: "/book-cate/20001-0-0-0-0-0-0-1", script: "search.js" },
    { title: "奇幻", input: "/book-cate/20005-0-0-0-0-0-0-1", script: "search.js" },
    { title: "武侠", input: "/book-cate/20010-0-0-0-0-0-0-1", script: "search.js" },
    { title: "仙侠", input: "/book-cate/20014-0-0-0-0-0-0-1", script: "search.js" },
    { title: "都市", input: "/book-cate/20019-0-0-0-0-0-0-1", script: "search.js" },
    { title: "历史", input: "/book-cate/20028-0-0-0-0-0-0-1", script: "search.js" },
    { title: "军事", input: "/book-cate/20032-0-0-0-0-0-0-1", script: "search.js" },
    { title: "游戏", input: "/book-cate/20050-0-0-0-0-0-0-1", script: "search.js" },
    { title: "科幻", input: "/book-cate/20042-0-0-0-0-0-0-1", script: "search.js" },
    { title: "悬疑", input: "/book-cate/20037-0-0-0-0-0-0-1", script: "search.js" },
    { title: "轻小说", input: "/book-cate/20059-0-0-0-0-0-0-1", script: "search.js" },
    { title: "诸天无限", input: "/book-cate/20109-0-0-0-0-0-0-1", script: "search.js" }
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

let FANQIE_HOME_INPUT = "/";
let FANQIE_TABS = GENRES;
let FANQIE_GENRE_TABS = GENRES;

// FANQIE_UPGRADE: helpers for the Fanqie-style explore page + richer items.
// Description comes only from real text around the detail link in the DOM
// (author / latest chapter / category / intro already on the page); detail
// meta comes only from og:novel:* tags the page itself declares.
function fanqieClean(s) { return String(s || "").replace(/\s+/g, " ").trim(); }
function fanqiePath(href) {
    let m = String(href || "").match(/^https?:\/\/[^\/?#]+([^?#]*)/i);
    return m ? m[1] : String(href || "");
}
function fanqieFetchDoc(url) {
    try {
        if (typeof fetchDoc === "function") return fetchDoc(url);
    } catch (error) {}
    let response = fetch(url);
    if (!response.ok) return null;
    return response.html();
}
function fanqieRowDesc(el, name) {
    try {
        if (!el || !name) return "";
        let node = el.parent();
        let best = "";
        for (let depth = 0; depth < 4 && node; depth++) {
            let tag = "";
            try { tag = String(node.tagName() || "").toLowerCase(); } catch (error) {}
            if (tag === "ul" || tag === "ol" || tag === "table" || tag === "tbody" ||
                tag === "body" || tag === "html" || tag === "main") break;
            let txt = fanqieClean(node.text());
            if (txt.length > 260) break;
            if (txt.length > name.length + 7) {
                let seen = {}, count = 0, anchors = 0;
                let hasDetailRe = false;
                try { hasDetailRe = typeof DETAIL_RE !== "undefined" && !!DETAIL_RE; } catch (error) {}
                node.select("a[href]").forEach(function (a) {
                    anchors++;
                    let h = a.attr("href") || "";
                    let hit = false;
                    if (hasDetailRe) {
                        try { hit = DETAIL_RE.test(h) || DETAIL_RE.test(fanqiePath(h)); } catch (error) {}
                    } else {
                        hit = !!h && h.charAt(0) !== "#";
                    }
                    if (hit && !seen[h]) { seen[h] = true; count++; }
                });
                if (count <= 2 && anchors <= 8) { best = txt; break; }
                if (count > 2) break;
            }
            node = node.parent();
        }
        if (!best) return "";
        let desc = best;
        let idx = desc.indexOf(name);
        if (idx !== -1) desc = desc.substring(0, idx) + " " + desc.substring(idx + name.length);
        desc = fanqieClean(desc)
            .replace(/^[\s|\-·:：,，、\[\]【】]+/, "")
            .replace(/[\s|\-·]+$/, "")
            .replace(/(开始阅读|立即阅读|阅读全文|Start Reading|Read Now|Continue Reading)/gi, "");
        desc = fanqieClean(desc);
        if (desc.length < 4 || desc === name) return "";
        if (desc.length > 140) desc = desc.substring(0, 140) + "…";
        return desc;
    } catch (error) { return ""; }
}
function fanqieMetaContent(doc, keys) {
    for (let i = 0; i < keys.length; i++) {
        let v = doc.select('meta[property="' + keys[i] + '"]').attr("content") ||
            doc.select('meta[name="' + keys[i] + '"]').attr("content") || "";
        v = fanqieClean(v);
        if (v) return v;
    }
    return "";
}
function fanqieDetailMeta(doc) {
    let meta = { genres: [], parts: [], ongoing: null };
    try {
        let category = fanqieMetaContent(doc, ["og:novel:category", "og:novel:genre", "article:section", "book:genre"]);
        let status = fanqieMetaContent(doc, ["og:novel:status", "book:status"]);
        let latest = fanqieMetaContent(doc, ["og:novel:latest_chapter_name", "og:novel:latest_chapter"]);
        let updated = fanqieMetaContent(doc, ["og:novel:update_time", "article:modified_time", "og:updated_time"]);
        let author = fanqieMetaContent(doc, ["og:novel:author"]);
        if (author && author.length <= 40) meta.parts.push("Tác giả: " + author);
        if (category && category.length <= 60) meta.parts.push(category);
        if (status && status.length <= 30) meta.parts.push(status);
        if (latest && latest.length <= 80) meta.parts.push("Chương mới: " + latest);
        if (updated) meta.parts.push("Cập nhật: " + updated.substring(0, 16));
        if (/完结|完本|已完|completed|complete|hoàn thành/i.test(status)) meta.ongoing = false;
        else if (/连载|更新中|ongoing|đang/i.test(status)) meta.ongoing = true;
        let tabs = [];
        try { tabs = (FANQIE_GENRE_TABS || []).concat(FANQIE_TABS || []); } catch (error) {}
        let hasSearch = false;
        try { if (typeof SEARCH !== "undefined" && SEARCH) hasSearch = true; } catch (error) {}
        try { if (typeof SEARCH_URL !== "undefined" && SEARCH_URL) hasSearch = true; } catch (error) {}
        let names = category ? category.split(/[,，、|\/]/) : [];
        for (let i = 0; i < names.length && meta.genres.length < 6; i++) {
            let gname = fanqieClean(names[i]);
            if (!gname || gname.length > 30) continue;
            let input = "";
            for (let j = 0; j < tabs.length; j++) {
                if (tabs[j].title === gname) { input = tabs[j].input; break; }
            }
            if (!input && hasSearch) input = gname;
            if (input) meta.genres.push({ title: gname, input: input, script: "search.js" });
        }
    } catch (error) {}
    return meta;
}
function fanqieJoinDetail(orig, meta) {
    let parts = [];
    if (orig) parts.push(orig);
    let extra = (meta && meta.parts) ? meta.parts : [];
    for (let i = 0; i < extra.length; i++) {
        let p = extra[i];
        let value = p.indexOf(": ") !== -1 ? p.substring(p.indexOf(": ") + 2) : p;
        if (orig && (orig.indexOf(p) !== -1 || orig.indexOf(value) !== -1)) continue;
        parts.push(p);
    }
    return parts.join(" · ");
}
