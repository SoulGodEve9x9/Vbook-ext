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
        var url = BASE_URL + "/search?q=" + encodeURIComponent(query) + (pageNo > 1 ? "&page=" + pageNo : "");
        var doc = getDoc(url), nodes = doc.select("article.video-card a.video-card-link[href]"), items = [], seen = {};
        for (var i = 0; i < nodes.size(); i++) {
            var a = nodes.get(i), link = absolute(a.attr("href"), url);
            if (!/^https:\/\/pornia\.com\/video\/[^/?#]+\/?$/.test(link) || seen[link]) continue;
            var img = a.select("img").first();
            var name = img ? clean(img.attr("alt")) : "";
            if (!name) name = clean(a.attr("title"));
            if (!name) continue;
            var cover = img ? absolute(img.attr("data-original") || img.attr("data-src") || img.attr("src"), url) : "";
            var duration = durationOf(a.text());
            seen[link] = true;
            items.push({name: name, link: link, cover: cover, description: duration ? "Thời lượng: " + duration : "Video", tag: duration});
        }
        return Response.success(items, items.length >= 30 ? String(pageNo + 1) : "");
    } catch (error) {
        return Response.error("Lỗi " + SITE_NAME + ": " + String(error));
    }
}
