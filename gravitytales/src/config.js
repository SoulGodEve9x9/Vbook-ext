let BASE_URL = "https://gravitytales.com";
try { if (DOMAIN) BASE_URL = DOMAIN.replace(/\/+$/, ""); } catch (error) {}
let DETAIL_RE = new RegExp("gravitytales\\.com/story/[^/]+/$");
let SKIP_RE = null;
let PAGE_STYLE = "pathpage";
let SEARCH_URL = "/?s={q}&post_type=fcn_story";
function normalizeUrl(url) {
    if (!url) return BASE_URL;
    if (url.indexOf("//") === 0) url = "https:" + url;
    if (url.charAt(0) === "/") return BASE_URL + url;
    if (url.indexOf("http") === 0) {
        let host = url.replace(/^https?:\/\//i, "").split("/")[0].split(":")[0];
        if (host === "gravitytales.com" || host.slice(-(17)) === ".gravitytales.com") return url;
        return url.replace(/^https?:\/\/[^\/?#]+/i, BASE_URL);
    }
    return BASE_URL + "/" + url;
}
function absUrl(url) {
    if (!url) return "";
    if (url.indexOf("//") === 0) return "https:" + url;
    if (url.indexOf("http") === 0) return url;
    if (url.charAt(0) === "/") return BASE_URL + url;
    return BASE_URL + "/" + url;
}
function cleanText(t) { return (t || "").replace(/\s+/g, " ").replace(/^\s+|\s+$/g, ""); }
function pageUrl(base, page) {
    if (base.indexOf("{page}") !== -1) return base.split("{page}").join(String(page));
    if (PAGE_STYLE === "none") return base;
    if (PAGE_STYLE === "pathpage") { if (page <= 1) return base; return base.replace(/\/+$/, "") + "/page/" + page + "/"; }
    if (PAGE_STYLE === "qp") return base + (base.indexOf("?") === -1 ? "?" : "&") + "p=" + page;
    if (PAGE_STYLE === "startindex") return base + (base.indexOf("?") === -1 ? "?" : "&") + "start_index=" + ((page - 1) * 25 + 1);
    return base + (base.indexOf("?") === -1 ? "?" : "&") + "page=" + page;
}
function parseItems(doc) {
    let scope = doc;
    
    let items = []; let seen = {};
    let anchors = [];
    scope.select("a[href]").forEach(function (a) { anchors.push({ a: a, cover: "" }); });
    anchors.forEach(function (pair) { let a = pair.a; let containerCover = pair.cover;
        let href = absUrl(a.attr("href")).split("#")[0].split("?")[0];
        if (!DETAIL_RE.test(href)) return;
        if (SKIP_RE && SKIP_RE.test(href)) return;
        let name = cleanText(a.text()) || cleanText(a.attr("title"));
        let img = a.select("img").first();
        let cover = img.attr("src") || img.attr("data-src") || img.attr("data-lazy-src") || "";
        if (!name) name = cleanText(img.attr("alt"));
        if (!cover) { let m = (a.attr("style") || "").match(/url\(['"]?([^'")]+)/); if (m) cover = m[1]; }
        if (!cover) {
            let node = a.parent();
            for (let depth = 0; depth < 4 && node && node.size() > 0 && !cover; depth++) {
                let imgs = node.select("img");
                if (imgs.size() > 0) {
                    let im = imgs.first();
                    let v = im.attr("lazysrc") || im.attr("data-src") || im.attr("data-lazy-src") || im.attr("src") || "";
                    if (v && v.indexOf("pixel") === -1 && v.toLowerCase().indexOf("logo") === -1) cover = v;
                }
                node = node.parent();
            }
        }
        if (!cover) cover = containerCover;
        cover = absUrl(cover);
        
        
        name = cleanText(name);
        let low = name.toLowerCase();
        if (low === "start reading" || low === "read now" || low === "continue reading" || low === "read" || low === "ler") name = "";
        if (!seen[href]) { seen[href] = { name: name, link: href, cover: cover, description: fanqieRowDesc(a, name) }; items.push(seen[href]); }
        else { if (name.length > seen[href].name.length) seen[href].name = name; if (cover && !seen[href].cover) seen[href].cover = cover;
        if (!seen[href].description) seen[href].description = fanqieRowDesc(a, name); }
    });
    let out = [];
    for (let i = 0; i < items.length; i++) if (items[i].name) out.push(items[i]);
    return out;
}

let FANQIE_HOME_INPUT = "/genre/fantasy/";
let FANQIE_TABS = [{"title": "Fantasy", "input": "/genre/fantasy/", "script": "search.js"}, {"title": "Action", "input": "/genre/action/", "script": "search.js"}, {"title": "Adventure", "input": "/genre/adventure/", "script": "search.js"}];
let FANQIE_GENRE_TABS = [{"title": "Fantasy", "input": "/genre/fantasy/", "script": "search.js"}, {"title": "Action", "input": "/genre/action/", "script": "search.js"}, {"title": "Romance", "input": "/genre/romance/", "script": "search.js"}];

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
