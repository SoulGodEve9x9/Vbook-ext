var BASE_URL = "https://www.eporner.com";
try {
    if (DOMAIN) BASE_URL = String(DOMAIN).replace(/\/+$/, "");
} catch (error) {}
var UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

function normalizeUrl(url) {
    url = String(url || "");
    if (!url) return BASE_URL;
    if (url.indexOf("//") === 0) return "https:" + url;
    if (url.charAt(0) === "/") return BASE_URL + url;
    return url.replace(/^https?:\/\/(?:www\.)?[^\/?#]+/i, BASE_URL);
}

function absUrl(href, base) {
    href = String(href || "").replace(/^\s+|\s+$/g, "");
    if (!href) return "";
    if (href.indexOf("//") === 0) return "https:" + href;
    if (/^https?:\/\//i.test(href)) return href;
    if (href.charAt(0) === "/") return BASE_URL + href;
    var cleanBase = String(base || BASE_URL + "/").split("#")[0].split("?")[0];
    return cleanBase.substring(0, cleanBase.lastIndexOf("/") + 1) + href;
}

function clean(text) {
    return String(text || "").replace(/\s+/g, " ").replace(/^\s+|\s+$/g, "");
}

function decodeText(text) {
    return clean(String(text || "")
        .replace(/&amp;/gi, "&")
        .replace(/&quot;/gi, "\"")
        .replace(/&#0*39;|&apos;/gi, "'")
        .replace(/&lt;/gi, "<")
        .replace(/&gt;/gi, ">"));
}

function metaContent(doc, property) {
    var metas = doc.select("meta");
    for (var i = 0; i < metas.length; i++) {
        var meta = metas.get(i);
        if (String(meta.attr("property") || meta.attr("name") || "") === property) {
            return decodeText(meta.attr("content"));
        }
    }
    return "";
}

function fetchDoc(url, referer) {
    var headers = {"User-Agent": UA, "Accept-Language": "en-US,en;q=0.9,vi;q=0.8"};
    if (referer) headers["Referer"] = referer;
    for (var attempt = 0; attempt < 3; attempt++) {
        try {
            var response = fetch(url, {headers: headers, timeout: 30000});
            if (response.ok) return response.html();
        } catch (error) {}
    }
    return null;
}

// === Fanqie listing (v2) ===

function listingUrl(input, page) {
    var p = parseInt(page || "1", 10); if (!p || p < 1) p = 1;
    if (input.indexOf("{page1}") >= 0) {
        if (p === 1) return BASE_URL + input.replace("{page1}/", "");
        return BASE_URL + input.replace("{page1}", String(p));
    }
    return BASE_URL + input;
}
function parseListing(doc) {
    var nodes = doc.select("#vidresults .mb, .mb");
    var items = [], seen = {};
    for (var i = 0; i < nodes.length; i++) {
        var node = nodes.get(i);
        var a = node.select(".mbtit a").first();
        if (!a) continue;
        var name = decodeText(a.text());
        var link = absUrl(a.attr("href"), BASE_URL + "/");
        if (!name || !link || link.indexOf("/video-") === -1 || seen[link]) continue;
        seen[link] = true;
        var img = node.select(".mbimg img").first();
        var cover = img ? absUrl(img.attr("data-src") || img.attr("src"), BASE_URL + "/") : "";
        var duration = clean(node.select(".mbtim").first().text());
        var uploader = clean(node.select(".mb-uploader a").first().text());
        var quality = clean(node.select(".mvhdico span").first().text());
        var views = clean(node.select(".mbvie").first().text());
        items.push({ name: name, cover: cover, link: link,
            description: [uploader, duration, views ? views + " lượt xem" : ""].filter(function (v) { return !!v; }).join(" · "),
            tag: quality || duration });
    }
    var next = doc.select(".numlist2 a.nmnext").first();
    return { items: items, hasNext: !!(next && next.attr("href")) };
}
function fetchListing(input, page) {
    var doc = fetchDoc(listingUrl(input, page), BASE_URL + "/");
    if (!doc) return null;
    var r = parseListing(doc);
    var p = parseInt(page || "1", 10); if (!p || p < 1) p = 1;
    r.next = (r.hasNext && input.indexOf("{page1}") >= 0) ? String(p + 1) : "";
    return r;
}
