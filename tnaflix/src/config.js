var BASE_URL = "https://www.tnaflix.com";
var UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

function clean(text) {
    return String(text || "").replace(/\u00a0/g, " ").replace(/\s+/g, " ").replace(/^\s+|\s+$/g, "");
}

function getDoc(url, referer) {
    var response = fetch(url, {headers: {"User-Agent": UA, "Accept-Language": "en-US,en;q=0.9", "Referer": referer || BASE_URL + "/"}, timeout: 30000});
    if (!response.ok) throw new Error("HTTP " + response.status);
    return response.html();
}

function absolute(href, base) {
    href = String(href || "");
    if (/^https?:\/\//i.test(href)) return href;
    if (href.charAt(0) === "/") return BASE_URL + href;
    return base.replace(/\/[^/]*$/, "/") + href;
}

// === Fanqie listing (v2) ===

function listingUrl(input, page) {
    var p = parseInt(page || "1", 10); if (!p || p < 1) p = 1;
    if (input.indexOf("{page1}") >= 0) {
        if (p === 1) { var base = input.replace("/{page1}", ""); return BASE_URL + (base || "/"); }
        return BASE_URL + input.replace("{page1}", String(p));
    }
    return BASE_URL + input;
}
function parseListing(doc, url) {
    var nodes = doc.select(".video-list a.thumb.video-thumb[href], a.thumb.video-thumb[href]");
    var items = [], seen = {};
    for (var i = 0; i < nodes.size(); i++) {
        var a = nodes.get(i);
        var link = absolute(a.attr("href"), url || BASE_URL + "/");
        if (!/^https:\/\/www\.tnaflix\.com\/.+\/video[0-9]+/.test(link) || seen[link]) continue;
        var img = a.select("img").first();
        var title = img ? clean(img.attr("alt")) : "";
        if (!title) title = clean(a.attr("title"));
        if (!title) continue;
        var cover = img ? (img.attr("data-src") || img.attr("src") || "") : "";
        if (cover && !/^https?:\/\//i.test(cover)) cover = absolute(cover, url || BASE_URL + "/");
        if (cover.indexOf("/assets/img/") >= 0) cover = "";
        var duration = clean(a.select(".video-duration").first().text());
        var quality = clean(a.select(".max-quality").first().text());
        seen[link] = true;
        items.push({ name: title, link: link, cover: cover,
            description: [quality, duration].filter(function (x) { return !!x; }).join(" · "),
            tag: quality || duration });
    }
    var hasNext = false, next = doc.select(".pagination a.page-link");
    for (var n = 0; n < next.size(); n++) if (/^Next$/i.test(clean(next.get(n).text()))) { hasNext = true; break; }
    return { items: items, hasNext: hasNext };
}
function fetchListing(input, page) {
    var url = listingUrl(input, page);
    var r = parseListing(getDoc(url), url);
    var p = parseInt(page || "1", 10); if (!p || p < 1) p = 1;
    r.next = (r.hasNext && input.indexOf("{page1}") >= 0) ? String(p + 1) : "";
    return r;
}
