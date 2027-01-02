var BASE_URL = "https://xhamster.com";
var UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

function clean(text) {
    return String(text || "").replace(/\u00a0/g, " ").replace(/\s+/g, " ").replace(/^\s+|\s+$/g, "");
}

function getResponse(url) {
    var response = fetch(url, {headers: {"User-Agent": UA, "Accept-Language": "en-US,en;q=0.9", "Referer": BASE_URL + "/"}, timeout: 30000});
    if (!response.ok) throw new Error("HTTP " + response.status);
    return response;
}

// === Fanqie listing (v2) ===

function listingUrl(input, page) {
    var p = parseInt(page || "1", 10); if (!p || p < 1) p = 1;
    if (input.indexOf("{page}") >= 0) return BASE_URL + input.replace("{page}", String(p));
    if (p > 1) return BASE_URL + input + (input.indexOf("?") >= 0 ? "&" : "?") + "page=" + p;
    return BASE_URL + input;
}
function parseListing(doc) {
    var nodes = doc.select("a.video-thumb__image-container[href]");
    var items = [], seen = {};
    for (var i = 0; i < nodes.size(); i++) {
        var a = nodes.get(i);
        var link = a.attr("href");
        if (link.indexOf("//") === 0) link = "https:" + link;
        if (!/^https:\/\/[^/]+\/videos\/[^/?#]+/.test(link) || seen[link]) continue;
        var img = a.select("img.thumb-image-container__image").first();
        if (!img) img = a.select("img").first();
        var name = img ? clean(img.attr("alt")) : "";
        if (!name) continue;
        var cover = img ? (img.attr("src") || img.attr("data-src") || "") : "";
        if (cover.indexOf("//") === 0) cover = "https:" + cover;
        var duration = clean(a.select(".thumb-image-container__duration").first().text());
        seen[link] = true;
        items.push({ name: name, link: link, cover: cover,
            description: duration ? "Thời lượng: " + duration : "",
            tag: duration });
    }
    var hasNext = false, anchors = doc.select("a[href]");
    for (var n = 0; n < anchors.size(); n++) {
        if (/^Next$/i.test(clean(anchors.get(n).text()))) { hasNext = true; break; }
    }
    return { items: items, hasNext: hasNext };
}
function fetchListing(input, page) {
    var r = parseListing(getResponse(listingUrl(input, page)).html());
    var p = parseInt(page || "1", 10); if (!p || p < 1) p = 1;
    r.next = r.hasNext ? String(p + 1) : "";
    return r;
}
