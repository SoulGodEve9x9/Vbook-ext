load('config.js');

function execute(query, page) {
    query = clean(query);
    if (!query) return Response.success([], "");
    var pageNo = parseInt(page || "1", 10);
    if (!pageNo || pageNo < 1) pageNo = 1;
    if (query.charAt(0) === "/") {
        try {
            var lurl = BASE_URL + query.replace("{page}", String(pageNo));
            var ldoc = getDoc(lurl), litems = parseListing(ldoc, lurl);
            return Response.success(litems, listingNext(ldoc, pageNo, litems) ? String(pageNo + 1) : "");
        } catch (error) {
            return Response.error("Lỗi " + SITE_NAME + ": " + String(error));
        }
    }
    try {
        var q = encodeURIComponent(query);
        var url = pageNo > 1 ? BASE_URL + "/search/page/" + pageNo + "?q=" + q : BASE_URL + "/search?q=" + q;
        var doc = getDoc(url), nodes = doc.select("a.SingleVideoItemLink[href^='/video/']"), items = [], seen = {};
        for (var i = 0; i < nodes.size(); i++) {
            var a = nodes.get(i), link = absolute(a.attr("href"), url);
            if (!/^https:\/\/pornmansion\.com\/video\/[^/?#]+\/?$/.test(link) || seen[link]) continue;
            var img = a.select("img").first();
            var name = img ? clean(img.attr("alt")) : "";
            name = name.replace(/\s*\(\+18\)\s*$/i, "");
            if (!name) name = clean(a.attr("title")).replace(/\s*\(\+18\)\s*$/i, "");
            if (!name) continue;
            var cover = img ? absolute(img.attr("data-original") || img.attr("data-src") || img.attr("src"), url) : "";
            var duration = durationOf(a.text());
            seen[link] = true;
            items.push({name: name, link: link, cover: cover, description: duration ? "Thời lượng: " + duration : "Video", tag: duration});
        }
        var hasNext = false, links = doc.select(".pagination a[href]");
        for (var n = 0; n < links.size(); n++) {
            var href = String(links.get(n).attr("href") || ""), label = clean(links.get(n).text());
            if (href.indexOf("/search/page/" + (pageNo + 1) + "?") >= 0 || (/^[0-9]+$/.test(label) && parseInt(label, 10) === pageNo + 1)) { hasNext = true; break; }
        }
        return Response.success(items, hasNext ? String(pageNo + 1) : "");
    } catch (error) {
        return Response.error("Lỗi " + SITE_NAME + ": " + String(error));
    }
}
