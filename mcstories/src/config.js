
let BASE_URL = "https://mcstories.com";
try { if (DOMAIN) BASE_URL = DOMAIN.replace(/\/+$/, ""); } catch (error) {}
let DETAIL_RE = new RegExp("^/[^/]+/index\\.html$");
let CHAP_RE = new RegExp("^$");
let EXCLUDE_RE = new RegExp("^/(Titles|Authors|Tags|ReadersPicks)/");
let SEARCH_TPL = "__home_filter__";
let LIST_PATH = "/Titles/A.html";
let GENRE_PATH = "/Tags/index.html";
let PAGE_MODE = "none";
let TOC_MODE = "mc";
let TRACK_MODE = "direct";
let FILTER_UNDERAGE = false;
function normalizeUrl(url) {
    if (!url) return BASE_URL;
    if (url.indexOf("//") === 0) url = "https:" + url;
    if (url.charAt(0) === "/") return BASE_URL + url;
    if (url.indexOf("http") === 0) {
        let host = url.replace(/^https?:\/\//i, "").split("/")[0].split(":")[0].toLowerCase();
        let baseHost = BASE_URL.replace(/^https?:\/\//i, "").split("/")[0].toLowerCase();
        if (host === baseHost || host.slice(-(baseHost.length + 1)) === "." + baseHost || baseHost.slice(-(host.length + 1)) === "." + host) return url;
        return url;
    }
    return BASE_URL + "/" + url;
}
function absUrl(href, pageUrl) {
    if (href) { href = String(href).replace(/^(\.\.\/)+/, "/").replace(/^\.\//, "/"); }
    if (!href) return "";
    href = href.replace(/&amp;/g, "&");
    if (href.indexOf("//") === 0) return "https:" + href;
    if (href.indexOf("http") === 0) return href;
    if (href.charAt(0) === "/") return BASE_URL + href;
    let base = pageUrl || (BASE_URL + "/");
    if (href.indexOf("../") === 0 || href.indexOf("./") === 0) {
        let dir = base.replace(/[^\/]*$/, "");
        let h = href;
        while (h.indexOf("../") === 0) { h = h.substring(3); dir = dir.replace(/[^\/]+\/$/, ""); }
        if (h.indexOf("./") === 0) h = h.substring(2);
        return dir + h;
    }
    if (href.indexOf("?") === 0) return base.split("?")[0] + href;
    return base.replace(/[^\/]*$/, "") + href;
}
function pathOf(url) {
    let p = url.replace(/^https?:\/\/[^\/]+/i, "");
    let q = p.indexOf("?");
    if (q !== -1) p = p.substring(0, q);
    let h = p.indexOf("#");
    if (h !== -1) p = p.substring(0, h);
    return p;
}
function cleanText(s) { return (s || "").replace(/\s+/g, " ").trim(); }
function imgSrcOf(img) {
    if (!img) return "";
    let attrs = ["data-src", "data-original", "data-lazy-src", "data-url", "src"];
    for (let i = 0; i < attrs.length; i++) {
        let v = img.attr(attrs[i]);
        if (v && v.indexOf("data:image") !== 0 && !/pixel|logo|icon|avatar|loading|blank|nothumb/i.test(v)) return v.split(",")[0].split(" ")[0];
    }
    return "";
}
function badTitle(t) { return !t || /^(read now|read first|watch now|home|next|prev|login|search|chapter \d+|episode \d+)$/i.test(t); }
function parseListing(doc, pageUrl) {
    let items = []; let byLink = {};
    doc.select("a[href]").forEach(function (a) {
        let href = absUrl(a.attr("href"), pageUrl).split("#")[0];
        let path = pathOf(href);
        let testStr = DETAIL_RE.source.indexOf("\\\\?") !== -1 || DETAIL_RE.source.indexOf("\\?") !== -1 ? href : path;
        if (!DETAIL_RE.test(testStr) && !DETAIL_RE.test(path) && !DETAIL_RE.test(href)) return;
        if (EXCLUDE_RE && (EXCLUDE_RE.test(path) || EXCLUDE_RE.test(href))) return;
        if (FILTER_UNDERAGE) {
            try {
                let node = a; let ctx = "";
                for (let i = 0; i < 5; i++) { node = node.parent(); if (!node) break; ctx = node.text(); if (ctx.length > 200) break; }
                if (/Underage/i.test(ctx)) return;
            } catch (e) {}
        }
        let img = a.select("img").first();
        let cover = imgSrcOf(img);
        let title = cleanText(a.attr("title") || img.attr("alt") || a.text());
        if (badTitle(title)) { // audit: cover-missing parent scan is O(n^2) on huge index pages (Titles/A ~2000 links, no covers)
            try {
                let node = a;
                for (let i = 0; i < 4; i++) {
                    node = node.parent(); if (!node) break;
                    if (!cover) cover = imgSrcOf(node.select("img").first());
                    if (badTitle(title)) {
                        let h = cleanText(node.select("h1,h2,h3,h4").first().text());
                        if (h && !badTitle(h)) title = h;
                    }
                    if (cover && !badTitle(title)) break;
                }
            } catch (e) {}
        }
        if (badTitle(title)) title = "";
        let cur = byLink[href];
        if (!cur) { cur = { name: "", cover: "", link: href }; byLink[href] = cur; items.push(cur); }
        if (title.length > cur.name.length && title.length < 220) cur.name = title;
        if (cover && !cur.cover) cur.cover = absUrl(cover, pageUrl);
    });
    let out = [];
    for (let i = 0; i < items.length; i++) {
        if (!items[i].name) {
            let seg = pathOf(items[i].link).replace(/\/+$/, "").split("/").pop() || "";
            seg = seg.replace(/\.html$/, "");
            if (seg && !/^\d+$/.test(seg)) items[i].name = decodeURIComponent(seg).replace(/[-_+]+/g, " ");
        }
        if (items[i].name) out.push({ name: items[i].name.substring(0, 180), cover: items[i].cover, link: items[i].link });
    }
    return auditCoverEnrich(doc, out);
}
function seriesKey(detailUrl) {
    let seg = pathOf(detailUrl).replace(/\/+$/, "").split("/").pop() || "";
    seg = seg.replace(/\.html$/, "").replace(/\.\d+$/, "");
    seg = seg.replace(/-episode-\d+.*$/i, "").replace(/-chapter-\d+.*$/i, "");
    return seg;
}
function parseTocLinks(doc, detailUrl) {
    let items = []; let seen = {};
    let key = seriesKey(detailUrl);
    doc.select("a[href]").forEach(function (a) {
        let raw = a.attr("href");
        if (!raw || /^(javascript:|#|mailto:)/i.test(raw)) return;
        let href = absUrl(raw, detailUrl).split("#")[0];
        let path = pathOf(href);
        if (!CHAP_RE.test(path) && !CHAP_RE.test(href)) return;
        if (TOC_MODE === "episode_links" && key && path.indexOf(key) === -1) return;
        if (TOC_MODE === "chapter_links" && key && href.indexOf(key) === -1 && path.indexOf(key) === -1) return;
        let name = cleanText(a.attr("title") || a.text());
        if (!seen[href]) { seen[href] = { name: name, url: href, description: "", lock: false, pay: false }; items.push(seen[href]); }
        else if (name.length > seen[href].name.length && name.length < 160) seen[href].name = name;
    });
    for (let i = 0; i < items.length; i++) {
        if (!items[i].name || items[i].name.length > 160) {
            let seg = pathOf(items[i].url).replace(/\/+$/, "").split("/").pop() || ("Chapter " + (i + 1));
            items[i].name = decodeURIComponent(seg).replace(/[-_+]+/g, " ");
        }
    }
    items.sort(function (a, b) {
        let na = (a.name + " " + a.url).match(/(?:chapter|episode|ep)[-_ ]?(\d+(?:\.\d+)?)/i);
        let nb = (b.name + " " + b.url).match(/(?:chapter|episode|ep)[-_ ]?(\d+(?:\.\d+)?)/i);
        if (na && nb) return parseFloat(na[1]) - parseFloat(nb[1]);
        return 0;
    });
    return items;
}
function findStreams(text) {
    let clean = text.replace(/\\\//g, "/").replace(/&amp;/g, "&");
    let urls = clean.match(/https?:\/\/[^"'\\ <>]+\.(?:m3u8|mp4)(?:\?[^"'\\ <>]*)?/gi) || [];
    let out = []; let seen = {};
    for (let i = 0; i < urls.length; i++) {
        let u = urls[i];
        if (/preview|snapshot|trailer|thumb|\.webp|\.jpg|\.png/i.test(u)) continue;
        if (!seen[u]) { seen[u] = true; out.push(u); }
    }
    return out;
}
function b64decode(s) {
    let chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
    s = s.replace(/[^A-Za-z0-9+\/]/g, "");
    let out = "";
    for (let i = 0; i < s.length; i += 4) {
        let a = chars.indexOf(s.charAt(i)), b = chars.indexOf(s.charAt(i + 1));
        let c = chars.indexOf(s.charAt(i + 2)), d = chars.indexOf(s.charAt(i + 3));
        if (a < 0 || b < 0) break;
        out += String.fromCharCode((a << 2) | (b >> 4));
        if (c >= 0) out += String.fromCharCode(((b & 15) << 4) | (c >> 2));
        if (d >= 0) out += String.fromCharCode(((c & 3) << 6) | d);
    }
    return out;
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
