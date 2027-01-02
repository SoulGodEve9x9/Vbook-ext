load('config.js');

function execute(query, page) {
    query = clean(query);
    if (!query) return Response.success([], "");
    var pageNo = parseInt(page || "1", 10);
    if (!pageNo || pageNo < 1) pageNo = 1;
    if (query.charAt(0) === "/") {
        try {
            var lurl;
            if (pageNo <= 1 && typeof PAGE1_ROUTE === "string" && PAGE1_ROUTE && query === LATEST_ROUTE) lurl = BASE_URL + PAGE1_ROUTE;
            else lurl = BASE_URL + query.replace("{page}", String(pageNo));
            var ldoc = getDoc(lurl), litems = parseListing(ldoc, lurl);
            return Response.success(litems, (query.indexOf("{page}") >= 0 && listingNext(ldoc, pageNo, litems)) ? String(pageNo + 1) : "");
        } catch (error) {
            return Response.error("Lỗi " + SITE_NAME + ": " + String(error));
        }
    }
    try {
        var q = encodeURIComponent(query);
        var url = BASE_URL + "/search/?q=" + q + (pageNo > 1 ? "&page=" + pageNo : "");
        var doc = getDoc(url), nodes = doc.select("a[data-video-id][href^='/video/']"), items = [], seen = {};
        for (var i = 0; i < nodes.size(); i++) {
            var a = nodes.get(i), link = a.attr("href");
            if (/^\/video\//.test(link)) link = BASE_URL + link;
            if (!/^https?:\/\/www\.porn300\.com\/video\/[a-z0-9-]+\/$/.test(link) || seen[link]) continue;
            var img = a.select("img").first();
            var titleNode = a.select("h3").first();
            var name = img ? clean(img.attr("alt")) : "";
            if (!name && titleNode) name = clean(titleNode.text());
            if (!name) continue;
            var cover = img ? (img.attr("data-src") || img.attr("data-original") || img.attr("data-lazy-src") || img.attr("src") || "") : "";
            if (cover.indexOf("//") === 0) cover = "https:" + cover;
            var duration = clean(a.select(".duration-video").first().text());
            var meta = a.select(".grid__item__data li"), views = meta.size() > 0 ? clean(meta.get(0).text()) : "";
            seen[link] = true;
            items.push({name: name, link: link, cover: cover, description: [views, duration].filter(function (x) { return !!x; }).join(" · "), tag: duration});
        }
        var hasNext = false, links = doc.select(".pagination a.btn-pagination[href]");
        for (var n = 0; n < links.size(); n++) {
            if (/^next$/i.test(clean(links.get(n).text())) || links.get(n).attr("href").indexOf("page=" + (pageNo + 1)) >= 0) { hasNext = true; break; }
        }
        return Response.success(items, hasNext ? String(pageNo + 1) : "");
    } catch (error) {
        return Response.error("Lỗi Porn300: " + String(error));
    }
}
