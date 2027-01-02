var BASE_URL = "https://blog.xbookcn.net";
var UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

function clean(text) {
    return String(text || "").replace(/\u00a0/g, " ").replace(/\s+/g, " ").replace(/^\s+|\s+$/g, "");
}

function getPage(url) {
    var response = fetch(url, {headers: {"User-Agent": UA, "Accept-Language": "zh-CN,zh;q=0.9"}, timeout: 30000});
    if (!response.ok) throw new Error("HTTP " + response.status);
    return response.html();
}

function postUrl(href) {
    if (!href) return "";
    if (href.indexOf("//") === 0) return "https:" + href;
    if (href.charAt(0) === "/") return BASE_URL + href;
    return href.replace(/^http:/i, "https:");
}

// === Fanqie listing (v2) ===

function parseListing(doc) {
    var items = [], seen = {};
    var blocks = doc.select(".post-outer");
    function addItem(name, link, block) {
        if (!name || !link || seen[link]) return;
        if (/^(联系方式|情色小说目录索引|站内搜索)$/.test(name)) return;
        if (!/\/\d{4}\/\d{2}\/[^/?#]+\.html$/.test(link)) return;
        seen[link] = true;
        var description = "", cover = "", tag = "truyện ngắn";
        if (block) {
            var body = block.select(".post-body").first();
            if (body) {
                description = clean(body.text()).substring(0, 140);
                var img = body.select("img").first();
                if (img) cover = postUrl(img.attr("src") || "");
            }
            var labels = block.select(".post-labels a");
            if (labels.size()) tag = clean(labels.get(0).text()) || tag;
        }
        items.push({ name: name, link: link, cover: cover, description: description, tag: tag });
    }
    if (blocks.size()) {
        for (var i = 0; i < blocks.size(); i++) {
            var block = blocks.get(i);
            var a = block.select("h3.post-title a[href], h2.post-title a[href]").first();
            if (a) addItem(clean(a.text()), postUrl(a.attr("href")), block);
        }
    }
    if (!items.length) {
        var nodes = doc.select("h3.post-title a[href], h2.post-title a[href]");
        for (var j = 0; j < nodes.size(); j++) {
            var a2 = nodes.get(j);
            addItem(clean(a2.text()), postUrl(a2.attr("href")), null);
        }
    }
    var older = doc.select("a.blog-pager-older-link[href]").first();
    return { items: items, nextUrl: (older && older.attr("href")) ? postUrl(older.attr("href")) : "" };
}
function fetchListing(input, page) {
    var p = parseInt(page || "1", 10); if (!p || p < 1) p = 1;
    var url = BASE_URL + input;
    var r = null;
    for (var i = 1; i <= p; i++) {
        r = parseListing(getPage(url));
        if (i < p) {
            if (!r.nextUrl) return { items: [], next: "" };
            url = r.nextUrl;
        }
    }
    var lm = input.match(/\/search\/label\/([^?#]+)/);
    if (lm) {
        var label = lm[1];
        try { label = decodeURIComponent(lm[1]); } catch (e) {}
        for (var j = 0; j < r.items.length; j++) {
            r.items[j].tag = label;
            if (!r.items[j].description) r.items[j].description = label;
        }
    }
    return { items: r.items, next: r.nextUrl ? String(p + 1) : "" };
}
