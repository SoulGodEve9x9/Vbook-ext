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
        var slug = encodeURIComponent(query).replace(/%20/g, "-");
        var url = BASE_URL + "/search/" + slug + "-" + pageNo + ".html?filter=";
        var doc = getDoc(url), nodes = doc.select("div.video-thumb[data-videoId]"), items = [], seen = {};
        for (var i = 0; i < nodes.size(); i++) {
            var box = nodes.get(i), a = box.select("a.frame.video[href]").first();
            if (!a) a = box.select(".video-title a[href]").first();
            if (!a) continue;
            var link = absolute(a.attr("href"), url);
            if (!/^https:\/\/www\.youjizz\.com\/videos\/[^/?#]+-[0-9]+\.html$/.test(link) || seen[link]) continue;
            var titleNode = box.select(".video-title").first();
            var name = titleNode ? clean(titleNode.text()) : clean(a.attr("title"));
            if (!name) continue;
            var img = box.select("img").first();
            var cover = img ? absolute(img.attr("data-original") || img.attr("data-src") || img.attr("src"), url) : "";
            var duration = clean(box.select(".time").first().text());
            var views = clean(box.select(".views").first().text());
            seen[link] = true;
            items.push({name: name, link: link, cover: cover, description: [duration ? "Thời lượng: " + duration : "", views ? views + " lượt xem" : ""].filter(function (x) { return !!x; }).join(" · "), tag: duration});
        }
        var next = doc.select("a.pagination-next[href]").first();
        return Response.success(items, next && items.length ? String(pageNo + 1) : "");
    } catch (error) {
        return Response.error("Lỗi " + SITE_NAME + ": " + String(error));
    }
}
