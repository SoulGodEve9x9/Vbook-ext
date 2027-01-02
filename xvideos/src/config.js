var BASE_URL = "https://www.xvideos.com";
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
        .replace(/&comma;/gi, ",")
        .replace(/&amp;/gi, "&")
        .replace(/&quot;/gi, "\"")
        .replace(/&#0*39;|&apos;/gi, "'")
        .replace(/&lt;/gi, "<")
        .replace(/&gt;/gi, ">"));
}

function firstText(root, selector) {
    var el = root.select(selector).first();
    return el ? clean(el.text()) : "";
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
    if (input.indexOf("{page0}") >= 0) {
        if (p === 1) { var base = input.replace("/{page0}", ""); return BASE_URL + (base || "/"); }
        return BASE_URL + input.replace("{page0}", String(p - 1));
    }
    return BASE_URL + input;
}
function parseListing(doc) {
    var nodes = doc.select(".mozaique .thumb-block");
    var items = [], seen = {};
    for (var i = 0; i < nodes.length; i++) {
        var node = nodes.get(i);
        var a = node.select(".thumb-under .title a").first();
        if (!a) a = node.select(".thumb a").first();
        if (!a) continue;
        var name = decodeText(a.attr("title") || a.text());
        var link = absUrl(a.attr("href"), BASE_URL + "/");
        if (!name || !link || seen[link]) continue;
        seen[link] = true;
        var img = node.select(".thumb img").first();
        var cover = img ? absUrl(img.attr("data-src") || img.attr("data-mzl") || img.attr("src"), BASE_URL + "/") : "";
        var duration = firstText(node, ".duration");
        var author = firstText(node, ".metadata .name");
        var quality = firstText(node, ".video-hd-mark");
        items.push({ name: name, cover: cover, link: link,
            description: [author, duration, quality].filter(function (v) { return !!v; }).join(" · "),
            tag: duration });
    }
    var hasNext = false;
    var pagination = doc.select(".pagination a");
    for (var j = 0; j < pagination.length; j++) {
        var label = clean(pagination.get(j).text()).toLowerCase();
        if (label === "next" || label === "»" || label === ">") { hasNext = true; break; }
    }
    return { items: items, hasNext: hasNext };
}
function fetchListing(input, page) {
    var url = listingUrl(input, page);
    if (input === "/new/{page0}" && parseInt(page || "1", 10) <= 1) url = BASE_URL + "/";
    var doc = fetchDoc(url, BASE_URL + "/");
    if (!doc) return null;
    var r = parseListing(doc);
    var p = parseInt(page || "1", 10); if (!p || p < 1) p = 1;
    r.next = (r.hasNext && input.indexOf("{page0}") >= 0) ? String(p + 1) : "";
    return r;
}
