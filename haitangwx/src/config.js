var SITE = "https://www.haitangwx.com";
var IMG = "https://img.haitangwx.com";
var UA = "Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36";

function normalizeUrl(url) {
    url = String(url || "").replace(/[?#].*$/, "");
    if (url.indexOf("//") === 0) url = "https:" + url;
    else if (url.charAt(0) === "/") url = SITE + url;
    return url;
}

function bookUrl(url) {
    url = normalizeUrl(url);
    if (url.charAt(url.length - 1) !== "/") url += "/";
    return url;
}

function absUrl(href, base) {
    href = String(href || "").replace(/^\s+|\s+$/g, "");
    if (!href) return "";
    if (href.indexOf("//") === 0) return "https:" + href;
    if (/^https?:\/\//i.test(href)) return href;
    if (href.charAt(0) === "/") return SITE + href;
    var cleanBase = String(base || SITE + "/").split("#")[0].split("?")[0];
    return cleanBase.substring(0, cleanBase.lastIndexOf("/") + 1) + href;
}

function clean(text) {
    return String(text || "").replace(/\s+/g, " ").replace(/^\s+|\s+$/g, "");
}

function fetchGbk(url, referer) {
    var headers = {"User-Agent": UA, "Accept-Language": "zh-CN,zh;q=0.9"};
    if (referer) headers["Referer"] = referer;
    for (var attempt = 0; attempt < 3; attempt++) {
        try {
            var response = fetch(url, {headers: headers, timeout: 30000});
            if (response.ok) return response.html("gbk");
        } catch (error) {}
    }
    return null;
}

function firstText(root, selector) {
    var el = root.select(selector).first();
    return el ? clean(el.text()) : "";
}

function coverForLink(link) {
    var match = String(link).match(/haitangwx\.com\/(\d+)\/(\d+)\/?$/);
    return match ? IMG + "/image/" + match[1] + "/" + match[2] + "/" + match[2] + "s.jpg" : "";
}

// === Fanqie listing (v2) ===

function listingUrl(input, page) {
    var p = parseInt(page || "1", 10); if (!p || p < 1) p = 1;
    return SITE + input.replace("{page}", String(p));
}
function parseListing(doc) {
    var items = [], seen = {};
    var nodes = doc.select("ul.searchresult > li, .listcon li, ul.lists > li");
    for (var i = 0; i < nodes.length; i++) {
        var node = nodes.get(i);
        var a = node.select("a.articlename").first();
        if (!a || !a.attr("href")) a = node.select("p.articlename a").first();
        if (!a || !a.attr("href")) continue;
        var name = clean(a.text());
        var link = absUrl(a.attr("href"), SITE + "/");
        if (!name || !/\/\d+\/\d+\/?$/.test(link) || seen[link]) continue;
        seen[link] = true;
        var author = firstText(node, "span.author a");
        if (!author) {
            var p2 = firstText(node, "p.p2");
            var am = p2.match(/作者[:：]\s*([^|]+)/);
            if (am) author = clean(am[1]);
        }
        var category = firstText(node, "span.sortname").replace(/^\[\s*|\s*\]$/g, "");
        var latest = firstText(node, "span.lastchapter a");
        var updated = firstText(node, "span.lastupdate").replace(/^更新时间[:：]\s*/, "");
        var status = firstText(node, "p.articlename span");
        var words = "";
        var wm = firstText(node, "p.p2").match(/字数[:：]\s*(\d+)/);
        if (wm) words = wm[1] + "字";
        var synopsis = firstText(node, "p.p3");
        var img = node.select("img.lazy").first();
        var cover = (img && (img.attr("data-original") || img.attr("src")))
            ? absUrl(img.attr("data-original") || img.attr("src"), SITE + "/") : coverForLink(link);
        var desc = [];
        if (author) desc.push("作者：" + author);
        if (latest) desc.push("最新：" + latest);
        if (words) desc.push(words);
        if (!latest && synopsis) desc.push(synopsis.substring(0, 80));
        items.push({ name: name, cover: cover, link: link,
            description: desc.join(" · "),
            tag: category || status || updated });
    }
    return { items: items, hasNext: items.length >= 20 };
}
function fetchListing(input, page) {
    var doc = fetchGbk(listingUrl(input, page), SITE + "/");
    if (!doc) return null;
    var r = parseListing(doc);
    var p = parseInt(page || "1", 10); if (!p || p < 1) p = 1;
    r.next = r.hasNext ? String(p + 1) : "";
    return r;
}
