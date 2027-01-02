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
        var url = BASE_URL + "/search/?q=" + encodeURIComponent(query) + (pageNo > 1 ? "&from_videos=" + pageNo + "&from_albums=" + pageNo : "");
        var doc = getDoc(url), nodes = doc.select("#list_videos_videos_list_search_result_items div.item"), items = [], seen = {};
        for (var i = 0; i < nodes.size(); i++) {
            var box = nodes.get(i), a = box.select("a[href]").first();
            if (!a) continue;
            var link = absolute(a.attr("href"), url);
            if (!/^https:\/\/www\.pornjoy\.com\/[a-z0-9-]+\/?$/.test(link) || seen[link]) continue;
            var img = a.select("img").first();
            var name = clean(a.attr("title")) || (img ? clean(img.attr("alt")) : "");
            if (!name) continue;
            var cover = img ? absolute(img.attr("data-original") || img.attr("data-src") || img.attr("src"), url) : "";
            var duration = durationOf(a.text());
            seen[link] = true;
            items.push({name: name, link: link, cover: cover, description: duration ? "Thời lượng: " + duration : "Video", tag: duration});
        }
        var hasNext = false, links = doc.select(".pagination a[data-parameters]");
        for (var n = 0; n < links.size(); n++) {
            var label = clean(links.get(n).text());
            if (/^[0-9]+$/.test(label) && parseInt(label, 10) > pageNo) { hasNext = true; break; }
        }
        return Response.success(items, hasNext ? String(pageNo + 1) : "");
    } catch (error) {
        return Response.error("Lỗi " + SITE_NAME + ": " + String(error));
    }
}
