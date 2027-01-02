var BASE_URL = "https://www.porntrex.com";
var UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

function clean(text) {
    return String(text || "").replace(/\u00a0/g, " ").replace(/\s+/g, " ").replace(/^\s+|\s+$/g, "");
}

function getDoc(url, referer) {
    var response = fetch(url, {headers: {"User-Agent": UA, "Accept-Language": "en-US,en;q=0.9", "Referer": referer || BASE_URL + "/"}, timeout: 30000});
    if (!response.ok) throw new Error("HTTP " + response.status);
    return response.html();
}

function absolute(url) {
    url = String(url || "");
    if (url.indexOf("//") === 0) return "https:" + url;
    if (url.charAt(0) === "/") return BASE_URL + url;
    return url;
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
    var nodes = doc.select(".video-preview-screen.video-item");
    var items = [], seen = {};
    for (var i = 0; i < nodes.size(); i++) {
        var card = nodes.get(i);
        var a = card.select("a.thumb[href]").first();
        if (!a) continue;
        var link = absolute(a.attr("href"));
        if (!/^https:\/\/www\.porntrex\.com\/video\/[0-9]+\//.test(link) || seen[link]) continue;
        var titleNode = card.select(".inf a").first();
        var name = titleNode ? clean(titleNode.attr("title") || titleNode.text()) : "";
        if (!name) {
            var img = card.select("img.cover").first();
            if (img) name = clean(img.attr("alt"));
        }
        if (!name) continue;
        var cover = "", imgNode = card.select("img.cover").first();
        if (imgNode) cover = absolute(imgNode.attr("data-src") || imgNode.attr("src") || "");
        var duration = clean(card.select(".durations").first().text());
        var quality = clean(card.select(".quality").first().text());
        var views = clean(card.select(".views, .info .views").first().text());
        seen[link] = true;
        items.push({ name: name, link: link, cover: cover,
            description: [quality, duration, views].filter(function (x) { return !!x; }).join(" · "),
            tag: quality || duration });
    }
    return { items: items, hasNext: items.length >= 20 };
}
function fetchListing(input, page) {
    var r = parseListing(getDoc(listingUrl(input, page)));
    var p = parseInt(page || "1", 10); if (!p || p < 1) p = 1;
    r.next = (r.hasNext && input.indexOf("{page1}") >= 0) ? String(p + 1) : "";
    return r;
}
