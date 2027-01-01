
let BASE_URL = "https://hentaiplay.net";
try { if (DOMAIN) BASE_URL = DOMAIN.replace(/\/+$/, ""); } catch (error) {}
let DETAIL_RE = new RegExp("^/[^/]+-episode-\\d+[^/]*/$");
let CHAP_RE = new RegExp("^/[^/]+-episode-\\d+[^/]*/$");
let EXCLUDE_RE = new RegExp("^/(genre|hentai|author|advanced-search-form|hentai-list|upcoming-hentai-releases)/");
let SEARCH_TPL = "/?s={q}";
let LIST_PATH = "/";
let GENRE_PATH = "/genre/harem/";
let PAGE_MODE = "slash_page";
let TOC_MODE = "episode_links";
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
        if (!cover || badTitle(title)) {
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
    return out;
}
function seriesKey(detailUrl) {
    let seg = pathOf(detailUrl).replace(/\/+$/, "").split("/").pop() || "";
    seg = seg.replace(/\.html$/, "").replace(/\.\d+$/, "");
    seg = seg.replace(/-episode-\d+.*$/i, "").replace(/-chapter-\d+.*$/i, "").replace(/-\d+$/, "");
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
