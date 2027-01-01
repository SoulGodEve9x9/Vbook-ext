let BASE_URL = "https://readnovelfull.com";
try { if (DOMAIN) BASE_URL = DOMAIN.replace(/\/+$/, ""); } catch (error) {}
let DETAIL_RE = new RegExp("readnovelfull\\.com/[^/]+\\.html$");
let SKIP_RE = new RegExp("/(novel-list|genres|site)/");
let PAGE_STYLE = "qpage";
let SEARCH_URL = "/novel-list/search?keyword={q}";
function normalizeUrl(url) {
    if (!url) return BASE_URL;
    if (url.indexOf("//") === 0) url = "https:" + url;
    if (url.charAt(0) === "/") return BASE_URL + url;
    if (url.indexOf("http") === 0) {
        let host = url.replace(/^https?:\/\//i, "").split("/")[0].split(":")[0];
        if (host === "readnovelfull.com" || host.slice(-(18)) === ".readnovelfull.com") return url;
        return url.replace(/^https?:\/\/[^\/?#]+/i, BASE_URL);
    }
    return BASE_URL + "/" + url;
}
function absUrl(url) {
    if (url) { url = String(url).replace(/^(\.\.\/)+/, "/").replace(/^\.\//, "/"); }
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
    scope.select(".list-novel .row").forEach(function (el) { let cov = el.select("img").attr("src") || el.select("img").attr("data-src") || ""; el.select("a[href]").forEach(function (a) { let h = absUrl(a.attr("href")).split("#")[0].split("?")[0]; if (DETAIL_RE.test(h)) anchors.push({ a: a, cover: cov }); }); });
    anchors.forEach(function (pair) { let a = pair.a; let containerCover = pair.cover;
        let href = absUrl(a.attr("href")).split("#")[0].split("?")[0];
        if (!DETAIL_RE.test(href)) return;
        if (SKIP_RE && SKIP_RE.test(href)) return;
        let name = cleanText(a.text()) || cleanText(a.attr("title"));
        let img = a.select("img").first();
        let cover = auditImgUrl(img);
        if (!name) name = cleanText(img.attr("alt"));
        if (!cover) { let m = (a.attr("style") || "").match(/url\(['"]?([^'")]+)/); if (m) cover = m[1]; }
        if (!cover) cover = containerCover;
        cover = cover;
        
        
        name = cleanText(name);
        let low = name.toLowerCase();
        if (low === "start reading" || low === "read now" || low === "continue reading" || low === "read" || low === "ler") name = "";
        if (!seen[href]) { seen[href] = { name: name, link: href, cover: cover, description: fanqieRowDesc(a, name) }; items.push(seen[href]); }
        else { if (name && !auditBadName(name) && (auditBadName(seen[href].name) || name.length > seen[href].name.length)) seen[href].name = name; if (cover && !seen[href].cover) seen[href].cover = cover;
        if (!seen[href].description) seen[href].description = fanqieRowDesc(a, name); }
    });
    let out = [];
    for (let i = 0; i < items.length; i++) if (items[i].name && !auditBadName(items[i].name)) out.push(items[i]);
    return auditCoverEnrich(doc, out);
}

let FANQIE_HOME_INPUT = "/novel-list/latest-release-novel";
let FANQIE_TABS = [{"title": "Latest Release", "input": "/novel-list/latest-release-novel", "script": "search.js"}, {"title": "Hot Novel", "input": "/novel-list/hot-novel", "script": "search.js"}, {"title": "Completed", "input": "/novel-list/completed-novel", "script": "search.js"}, {"title": "Most Popular", "input": "/novel-list/most-popular-novel", "script": "search.js"}];
let FANQIE_GENRE_TABS = [{"title": "Action", "input": "/genres/action", "script": "search.js"}, {"title": "Fantasy", "input": "/genres/fantasy", "script": "search.js"}, {"title": "Romance", "input": "/genres/romance", "script": "search.js"}, {"title": "Martial Arts", "input": "/genres/martial+arts", "script": "search.js"}, {"title": "Sci-fi", "input": "/genres/sci-fi", "script": "search.js"}];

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

// AUDIT384: cover enrichment (cover img often sits outside the title anchor),
// honest keyword filtering for fallback search, lazy/nocover handling.
function auditClean(s) { return String(s || "").replace(/\s+/g, " ").trim(); }
function auditImgUrl(img) {
    if (!img || !img.size || img.size() === 0) return "";
    var attrs = ["data-original", "data-src", "data-lazy-src", "data-cfsrc", "data-url", "src"];
    var fallback = "";
    for (var i = 0; i < attrs.length; i++) {
        var v = img.attr(attrs[i]) || "";
        if (!v || v.indexOf("data:") === 0) continue;
        if (/logo|favicon|pixel|blank|loading|avatar|sprite|icon/i.test(v)) continue;
        if (/nocover|no-cover|default[-_]?cover|nothumb/i.test(v)) { if (!fallback) fallback = v; continue; }
        return absUrl(v);
    }
    var ss = img.attr("srcset") || "";
    if (ss) return absUrl(ss.split(",")[0].replace(/^\s+/, "").split(" ")[0]);
    return fallback ? absUrl(fallback) : "";
}
function auditCoverEnrich(doc, items) {
    try {
        var need = {}, byName = {}, any = false;
        for (var i = 0; i < items.length; i++) {
            if (!items[i].cover || /nocover|no-cover/i.test(items[i].cover)) { need[items[i].link] = items[i]; any = true; }
            if (items[i].name) byName[auditClean(items[i].name).toLowerCase()] = items[i];
        }
        if (!any) return items;
        var scanned = 0, assigned = 0;
        doc.select("img").forEach(function (img) {
            if (scanned++ > 250 || assigned > 80) return;
            var url = auditImgUrl(img);
            if (!url || /nocover|no-cover/i.test(url)) return;
            var alt = auditClean(img.attr("alt")).replace(/^(Hình ảnh truyện|Bìa truyện|Truyện)\s+/, "");
            var hit = alt ? byName[alt.toLowerCase()] : null;
            if (hit && (!hit.cover || /nocover|no-cover/i.test(hit.cover))) { hit.cover = url; assigned++; }
            var node = img;
            for (var d = 0; d < 5; d++) {
                node = node.parent();
                if (!node || !node.select) break;
                var tag = "";
                try { tag = String(node.tagName() || "").toLowerCase(); } catch (e) {}
                if (tag === "body" || tag === "html" || tag === "ul" || tag === "ol") break;
                var found = {}, foundCount = 0;
                node.select("a[href]").forEach(function (a) {
                    var href = absUrl(a.attr("href")).split("#")[0];
                    if (need[href] && !found[href]) { found[href] = true; foundCount++; }
                });
                if (foundCount === 1) {
                    for (var fh in found) if (!need[fh].cover || /nocover|no-cover/i.test(need[fh].cover)) { need[fh].cover = url; assigned++; }
                }
            }
        });
    } catch (e) {}
    return items;
}
function auditFilterSearch(items, query, fallback) {
    var q = auditClean(query).toLowerCase();
    if (!q) return items;
    var tokens = q.split(/[^a-z0-9\u00c0-\u024f\u1e00-\u1ef9\u4e00-\u9fff\u3040-\u30ff\uac00-\ud7af]+/);
    var toks = [];
    for (var i = 0; i < tokens.length; i++) if (tokens[i]) toks.push(tokens[i]);
    if (!toks.length) toks = [q];
    var needHits = Math.ceil(toks.length / 2);
    var out = [];
    for (var j = 0; j < items.length; j++) {
        var hay = auditClean((items[j].name || "") + " " + (items[j].description || "")).toLowerCase();
        if (hay.indexOf(q) !== -1) { out.push(items[j]); continue; }
        var hits = 0;
        for (var k = 0; k < toks.length; k++) if (hay.indexOf(toks[k]) !== -1) hits++;
        if (hits >= needHits) out.push(items[j]);
    }
    if (out.length) return out;
    return fallback ? [] : items;
}
function auditBadName(name) {
    return / \/ (连载|完结|完本|連載|完結)$/.test(name || "") || /^(首页|上一页|下一页|上一章|下一章)$/.test(name || "");
}

// Listing pages of some sites carry no cover imgs at all while detail pages
// do (og:image / cover img). Enrich at most 8 items, stop once 5 covers.
function auditEnrichDetailCovers(items) {
    try {
        var covers = 0, i;
        for (i = 0; i < items.length; i++) if (items[i].cover) covers++;
        if (covers >= 5) return items;
        var tried = 0;
        for (i = 0; i < items.length && covers < 5 && tried < 8; i++) {
            if (items[i].cover) continue;
            tried++;
            try {
                var r = fetch(items[i].link);
                if (!r.ok) continue;
                var doc = r.html();
                var cover = doc.select("meta[property='og:image']").attr("content") ||
                    auditImgUrl(doc.select("img[itemprop=image], img[src*=cover], .cover img, .book-cover img").first());
                if (cover && !/logo|favicon/i.test(cover)) { items[i].cover = absUrl(cover); covers++; }
            } catch (e) {}
        }
    } catch (e) {}
    return items;
}
