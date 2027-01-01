let BASE_URL = "https://www.piaotia.com";
try { if (DOMAIN) BASE_URL = DOMAIN.replace(/\/+$/, ""); } catch (error) {}
let CHARSET = "gbk";
let DETAIL_RE = new RegExp("^/bookinfo/\\d+/\\d+\\.html$");
let CHAP_RE = new RegExp("^/html/\\d+/\\d+/\\d+\\.html$");
let CHAP_SEL = "body";
let PAGE_MODE = "lastnum";
let SEARCH = {"method": "POST", "url": "/modules/article/search.php", "field": "searchkey", "extra": {"searchtype": "articlename"}};
let TOC_MODE = "piaotia";
function normalizeUrl(url) {
    if (!url) return BASE_URL;
    if (url.indexOf("//") === 0) url = "https:" + url;
    if (url.charAt(0) === "/") return BASE_URL + url;
    return url.replace(/^https?:\/\/(?:www\.)?[^\/?#]+/i, BASE_URL);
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
    if (PAGE_MODE === "appendpage") return url.replace(/\/$/, "") + "/" + page + ".html";
    if (PAGE_MODE === "append1") return url + "1_" + page + ".html";
    if (PAGE_MODE === "underscore") return url.replace(/\.html$/, "_" + page + ".html");
    if (PAGE_MODE === "underscore_replace") return url.replace(/_\d+\.html$/, "_" + page + ".html");
    if (PAGE_MODE === "underscore_slash") return url.replace(/_\d+\/$/, "_" + page + "/");
    if (PAGE_MODE === "indexpage") return url + "index_" + page + ".html";
    if (PAGE_MODE === "lastnum") return url.replace(/\/\d+\.html$/, "/" + page + ".html");
    if (PAGE_MODE === "lastseg") return url.replace(/\/\d+\/$/, "/" + page + "/");
    return url;
}
function parseItems(doc, pageUrl) {
    let map = {}; let order = [];
    doc.select("a[href]").forEach(function (el) {
        let href = absUrl(el.attr("href"), pageUrl);
        if (!DETAIL_RE.test(pathOf(href))) return;
        let name = el.text().replace(/\s+/g, " ").trim();
        let img = el.select("img").first();
        let cover = img ? absUrl(img.attr("lazysrc") || img.attr("src") || img.attr("data-src"), pageUrl) : "";
        if (!cover) {
            let node = el.parent();
            for (let depth = 0; depth < 4 && node && node.size() > 0 && !cover; depth++) {
                let imgs = node.select("img");
                if (imgs.size() > 0) {
                    let im = imgs.first();
                    let v = im.attr("lazysrc") || im.attr("data-src") || im.attr("src") || "";
                    if (v && v.indexOf("pixel") === -1 && v.toLowerCase().indexOf("logo") === -1) cover = absUrl(v, pageUrl);
                }
                node = node.parent();
            }
        }
        if (!name && img) name = (img.attr("alt") || "").trim();
        if (name.length < 2) {
            if (cover && map[href] && !map[href].cover) map[href].cover = cover;
            return;
        }
        if (/^\u7b2c.{0,15}[\u7ae0\u8282\u56de]/.test(name)) return;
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
        if (t === "\u4e0b\u4e00\u9875" || t === "\u4e0b\u4e00\u9801" || t === String(parseInt(page) + 1)) found = true;
    });
    return found;
}

let GENRES = [{"title": "玄幻魔法", "input": "/booksort1/0/1.html", "script": "search.js"}, {"title": "武侠修真", "input": "/booksort2/0/1.html", "script": "search.js"}, {"title": "都市言情", "input": "/booksort3/0/1.html", "script": "search.js"}, {"title": "历史军事", "input": "/booksort4/0/1.html", "script": "search.js"}, {"title": "网游竞技", "input": "/booksort5/0/1.html", "script": "search.js"}, {"title": "科幻", "input": "/booksort6/0/1.html", "script": "search.js"}, {"title": "恐怖灵异", "input": "/booksort7/0/1.html", "script": "search.js"}, {"title": "同人漫画", "input": "/booksort8/0/1.html", "script": "search.js"}];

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
