var BASE_URL = "https://www.drtuber.com";
var API_BASE = "https://www.drtuber.club";
var UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

function clean(text) {
    return String(text || "").replace(/\u00a0/g, " ").replace(/\s+/g, " ").replace(/^\s+|\s+$/g, "");
}

function videoId(url) {
    var match = String(url || "").match(/\/video\/([0-9]+)/);
    return match ? match[1] : "";
}

function playerConfig(id) {
    var params = "vid=" + id + "&aid=0&domain_id=0&embed=0&ref=&check_speed=0";
    var response = fetch(API_BASE + "/player_config_json/?" + params, {
        headers: {
            "User-Agent": UA,
            "Accept": "application/json, text/javascript, */*; q=0.01",
            "X-Requested-With": "XMLHttpRequest",
            "Referer": BASE_URL + "/video/" + id + "/"
        },
        timeout: 30000
    });
    if (!response.ok) throw new Error("HTTP " + response.status);
    var data = JSON.parse(response.text());
    if (!data || !data.title) throw new Error("player_config_json rỗng");
    return data;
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
function fetchListingDoc(url) {
    var response = fetch(url, {headers: {"User-Agent": UA, "Accept-Language": "en-US,en;q=0.9"}, timeout: 30000});
    if (!response.ok) throw new Error("HTTP " + response.status);
    return response.html();
}
function parseListing(doc) {
    var nodes = doc.select("a.th.ch-video[href]");
    var items = [], seen = {};
    for (var i = 0; i < nodes.size(); i++) {
        var a = nodes.get(i);
        var href = a.attr("href");
        if (/^\/video\//.test(href)) href = BASE_URL + href;
        if (!/^https?:\/\/(www\.)?drtuber\.(com|club)\/video\/[0-9]+\//.test(href) || seen[href]) continue;
        var img = a.select("img").first();
        var name = img ? clean(img.attr("alt")) : "";
        if (!name) continue;
        var cover = img ? clean(img.attr("src") || img.attr("data-src") || "") : "";
        if (cover.indexOf("//") === 0) cover = "https:" + cover;
        var duration = clean(a.select(".time_thumb").first().text());
        var rate = clean(a.select(".rate_thumb").first().text());
        seen[href] = true;
        items.push({ name: name, link: href, cover: cover,
            description: [rate, duration].filter(function (x) { return !!x; }).join(" · "),
            tag: duration });
    }
    var next = doc.select(".pagination li.next a[href]").size() > 0;
    return { items: items, hasNext: next || items.length >= 40 };
}
function fetchListing(input, page) {
    var r = parseListing(fetchListingDoc(listingUrl(input, page)));
    var p = parseInt(page || "1", 10); if (!p || p < 1) p = 1;
    r.next = (r.hasNext && input.indexOf("{page1}") >= 0) ? String(p + 1) : "";
    return r;
}
