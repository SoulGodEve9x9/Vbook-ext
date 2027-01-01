let BASE_URL = "https://www.bxwxw.org";
try { if (DOMAIN) BASE_URL = DOMAIN.replace(/\/+$/, ""); } catch (error) {}
let CHARSET = "utf-8";
let DETAIL_RE = new RegExp("^\/book\/\\d+\.html$");
let CHAP_RE = new RegExp("^\/\\d+\/\\d+\/\\d+(_\\d+)?\.html$");
let CHAP_SEL = "#chaptercontent";
let PAGE_MODE = "lastseg";
let SEARCH = {"method": "GET", "url": "/search/?searchkey={q}"};
let TOC_MODE = "same";
let COVER_TPL = "";
let DETAIL_FULL = false;
let ENRICH_COVER = false;
let HOME_INPUT = "/";
function normalizeUrl(url) {
    if (!url) return BASE_URL;
    if (url.indexOf("//") === 0) url = "https:" + url;
    if (url.charAt(0) === "/") return BASE_URL + url;
    return url.replace(/^https?:\/\/(?:www\.)?[^\/\?#]+/i, BASE_URL);
}
function absUrl(href, pageUrl) {
    if (!href) return "";
    if (href.indexOf("//") === 0) return "https:" + href;
    if (href.indexOf("http") === 0) return href;
    if (href.charAt(0) === "/") return BASE_URL + href;
    let base = pageUrl || BASE_URL + "/";
    let dir = base.substring(0, base.lastIndexOf("/") + 1);
    let out = dir + href;
    while (out.indexOf("/./") !== -1) out = out.replace("/./", "/");
    return out;
}
function pathOf(url) {
    let m = String(url).match(/^https?:\/\/[^\/?#]+([^?#]*)/i);
    return m ? m[1] : String(url);
}
function fetchDoc(url) {
    let response = fetch(url);
    if (!response.ok) return null;
    return response.html(CHARSET);
}
function pageUrl(url, page) {
    page = parseInt(page) || 1;
    if (page <= 1) return url;
    if (PAGE_MODE === "appendseg") return url.replace(/\/$/, "") + "/" + page;
    if (PAGE_MODE === "dashpage") return url.replace(/\.html$/, "-" + page + ".html");
    if (PAGE_MODE === "underscore_slash") return url.replace(/_\d+\/$/, "_" + page + "/");
    if (PAGE_MODE === "underscore_html_replace") return url.replace(/_\d+\.html$/, "_" + page + ".html");
    if (PAGE_MODE === "tadu_p") return url.replace(/-p-\d+-/, "-p-" + page + "-");
    if (PAGE_MODE === "lastseg") return url.replace(/\/\d+\/$/, "/" + page + "/");
    if (PAGE_MODE === "underscore") return url.replace(/\.html$/, "_" + page + ".html");
    return url;
}
function coverFromTpl(href) {
    let bm = href.match(/\/book\/(\d+)\.html/); if (bm) { let bid = bm[1]; return BASE_URL + "/bookcover/" + Math.floor(parseInt(bid) / 1000) + "/" + bid + "/" + bid + "s.jpg"; }
    if (!COVER_TPL) return "";
    let m = href.match(/novelid=(\d+)/) || href.match(/\/(\d+)(?:\.html|\/|$)/);
    if (!m) return "";
    return COVER_TPL.replace("{id}", m[1]);
}
function parseItems(doc, pageUrl) {
    let titleCover = {};
    doc.select("img").forEach(function (img) {
        let t = (img.attr("title") || img.attr("alt") || "").trim();
        let s = img.attr("data-src") || img.attr("src") || "";
        if (t && s && s.indexOf("logo") === -1 && s.indexOf("nocover") === -1 && s.indexOf("loading") === -1) titleCover[t] = absUrl(s, pageUrl);
    });
    let linkCover = {};
    doc.select("a[href]").forEach(function (el) {
        let h = absUrl(el.attr("href"), pageUrl);
        let im = el.select("img").first();
        if (im && !linkCover[h]) {
            let s = im.attr("data-src") || im.attr("src") || "";
            if (s && s.indexOf("logo") === -1 && s.indexOf("nocover") === -1 && s.indexOf("loading") === -1) linkCover[h] = absUrl(s, pageUrl);
        }
    });
    let map = {}; let order = [];
    doc.select("a[href]").forEach(function (el) {
        let href = absUrl(el.attr("href"), pageUrl);
        let testStr = DETAIL_FULL ? href : pathOf(href);
        if (!DETAIL_RE.test(testStr)) return;
        let name = el.text().replace(/\s+/g, " ").trim();
        let titleAttr = (el.attr("title") || "").trim();
        if (titleAttr && (name.length > 60 || !name)) name = titleAttr;
        let img = el.select("img").first();
        let cover = "";
        if (img) {
            let src = img.attr("src") || "";
            let dsrc = img.attr("data-src") || img.attr("data-original") || "";
            if (dsrc && (src.indexOf("nocover") !== -1 || src.indexOf("loading") !== -1 || src.indexOf("placeholder") !== -1 || !src)) cover = absUrl(dsrc, pageUrl);
            else if (src && src.indexOf("nocover") === -1 && src.indexOf("logo") === -1) cover = absUrl(src, pageUrl);
            else if (dsrc) cover = absUrl(dsrc, pageUrl);
            if (!name) name = (img.attr("alt") || img.attr("title") || "").trim();
        }
        if (name.length < 2) return;
        if (/^\.+$/.test(name)) return;
        if (/^第.{0,15}[章节回]/.test(name)) return;
        if (name.length > 80) name = name.substring(0, 80);
        if (!cover && linkCover[href]) cover = linkCover[href];
        if (!cover && titleCover[name]) cover = titleCover[name];
        let derivedCover = coverFromTpl(href); if (derivedCover && (!cover || /bookcover\//.test(cover))) cover = derivedCover;
        if (!map[href]) { map[href] = { name: name, link: href, cover: cover, description: fanqieRowDesc(el, name) }; order.push(href); }
        else {
            if (cover && !map[href].cover) map[href].cover = cover;
            if (!map[href].description) map[href].description = fanqieRowDesc(el, name);
            if (name.length > map[href].name.length && name.length < 60) map[href].name = name;
        }
    });
    let items = [];
    for (let i = 0; i < order.length; i++) items.push(map[order[i]]);
    return items;
}
function hasNext(doc, page) {
    let found = false;
    doc.select("a[href]").forEach(function (el) {
        let t = el.text().trim();
        if (t === "下一页" || t === "下一頁" || t === String(parseInt(page) + 1)) found = true;
    });
    return found;
}
let GENRES = [{"title": "玄幻", "input": "/catalog/1/1/", "script": "search.js"}, {"title": "仙侠", "input": "/catalog/2/1/", "script": "search.js"}, {"title": "都市", "input": "/catalog/3/1/", "script": "search.js"}, {"title": "历史", "input": "/catalog/4/1/", "script": "search.js"}, {"title": "网游", "input": "/catalog/5/1/", "script": "search.js"}, {"title": "科幻", "input": "/catalog/6/1/", "script": "search.js"}, {"title": "灵异", "input": "/catalog/7/1/", "script": "search.js"}, {"title": "言情", "input": "/catalog/8/1/", "script": "search.js"}, {"title": "其他", "input": "/catalog/9/1/", "script": "search.js"}];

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
