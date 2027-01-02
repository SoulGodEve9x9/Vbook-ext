var BASE_URL = "https://www.redtube.com";
try {
    if (DOMAIN) BASE_URL = String(DOMAIN).replace(/\/+$/, "");
} catch (error) {}
var UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

function normalizeUrl(url) {
    url = String(url || "").replace(/[?#].*$/, "");
    if (!url) return BASE_URL;
    if (url.indexOf("//") === 0) return "https:" + url;
    if (url.charAt(0) === "/") return BASE_URL + url;
    var id = url.match(/redtube\.com\/(?:video)?\/?(\d{5,})/i);
    if (id) return BASE_URL + "/" + id[1];
    return url;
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

function jsonLd(doc) {
    var scripts = doc.select('script[type="application/ld+json"]');
    for (var i = 0; i < scripts.length; i++) {
        try {
            var value = JSON.parse(scripts.get(i).html());
            if (value && value["@type"] === "VideoObject") return value;
        } catch (error) {}
    }
    return null;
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
    if (input.indexOf("{page}") >= 0) return BASE_URL + input.replace("{page}", String(p));
    if (p > 1) return BASE_URL + input + (input.indexOf("?") >= 0 ? "&" : "?") + "page=" + p;
    return BASE_URL + input;
}
function parseListing(doc) {
    var nodes = doc.select(".video_block_wrapper");
    var items = [], seen = {};
    for (var i = 0; i < nodes.length; i++) {
        var node = nodes.get(i);
        var a = node.select("a.tm_video_title").first();
        if (!a) continue;
        var name = decodeText(a.attr("title") || a.text());
        var link = absUrl(a.attr("href"), BASE_URL + "/");
        if (!name || !link || seen[link]) continue;
        seen[link] = true;
        var img = node.select("img.thumb").first();
        var cover = img ? absUrl(img.attr("data-o_thumb") || img.attr("data-src") || img.attr("src"), BASE_URL + "/") : "";
        var duration = clean(node.select(".duration").first().text());
        var author = clean(node.select(".author-title-text").first().text());
        var views = clean(node.select(".info-views").first().text());
        var rating = clean(node.select(".rating-percentage, .tm_video_rating").first().text());
        items.push({ name: name, cover: cover, link: link,
            description: [author, duration, views, rating].filter(function (v) { return !!v; }).join(" · "),
            tag: duration });
    }
    var hasNext = false;
    var pagination = doc.select(".tm_w_pagination a");
    for (var j = 0; j < pagination.length; j++) {
        var label = clean(pagination.get(j).text()).toUpperCase();
        if (label === "NEXT" || label === "»" || label === ">") { hasNext = true; break; }
    }
    return { items: items, hasNext: hasNext };
}
function fetchListing(input, page) {
    var doc = fetchDoc(listingUrl(input, page), BASE_URL + "/");
    if (!doc) return null;
    var r = parseListing(doc);
    var p = parseInt(page || "1", 10); if (!p || p < 1) p = 1;
    r.next = r.hasNext ? String(p + 1) : "";
    return r;
}
