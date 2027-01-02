var BASE_URL = "https://tangxinvlog.app";
var MEDIA_FALLBACK = "https://t.5gcdn.xyz/videos";
var UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

function clean(text) {
    return String(text || "").replace(/\s+/g, " ").replace(/^\s+|\s+$/g, "");
}

function videoId(url) {
    var match = String(url || "").match(/\/v\/([a-f0-9]{3,32})(?:[/?#]|$)/i);
    return match ? match[1].toLowerCase() : "";
}

function pageHeaders(referer) {
    return {"User-Agent": UA, "Accept-Language": "zh-CN,zh;q=0.9", "Referer": referer || BASE_URL + "/"};
}

function getPage(url) {
    var response = fetch(url, {headers: pageHeaders(), timeout: 30000});
    if (!response.ok) throw new Error("HTTP " + response.status);
    return response;
}

function jsonLdVideo(doc) {
    var scripts = doc.select('script[type="application/ld+json"]');
    for (var i = 0; i < scripts.size(); i++) {
        try {
            var row = JSON.parse(scripts.get(i).html());
            if (row && row["@type"] === "VideoObject") return row;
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
    var nodes = doc.select("article.card");
    var items = [], seen = {};
    for (var i = 0; i < nodes.size(); i++) {
        var card = nodes.get(i);
        var a = card.select("h3.title a").first();
        if (!a || !a.attr("href")) a = card.select("a.cover-link").first();
        if (!a || !a.attr("href")) continue;
        var href = String(a.attr("href") || "");
        var idm = href.match(/\/v\/([a-f0-9]{3,32})\//i);
        if (!idm || seen[idm[1]]) continue;
        seen[idm[1]] = true;
        var img = card.select("img").first();
        var name = clean(a.text()) || (img ? clean(img.attr("alt")) : "");
        if (!name) continue;
        var cover = img ? String(img.attr("src") || "") : "";
        var duration = clean(card.select(".duration").first().text());
        var author = clean(card.select(".byline a.nickname").first().text()).replace(/^@+\s*/, "");
        items.push({ name: name, cover: cover, link: BASE_URL + "/v/" + idm[1] + "/",
            description: [author, duration].filter(function (v) { return !!v; }).join(" · "),
            tag: duration });
    }
    return { items: items, hasNext: items.length >= 20 };
}
function fetchListing(input, page) {
    var r = parseListing(getPage(listingUrl(input, page)).html());
    var p = parseInt(page || "1", 10); if (!p || p < 1) p = 1;
    r.next = (r.hasNext && input.indexOf("{page1}") >= 0) ? String(p + 1) : "";
    return r;
}
