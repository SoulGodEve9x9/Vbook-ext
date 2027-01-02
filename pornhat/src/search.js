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
        var q = encodeURIComponent(query).replace(/%20/g, "-");
        var url = BASE_URL + "/search/" + q + "/" + (pageNo > 1 ? pageNo + "/" : "");
        var doc = getDoc(url), nodes = doc.select("div.item.thumb-bl-video"), items = [], seen = {};
        for (var i = 0; i < nodes.size(); i++) {
            var box = nodes.get(i), a = box.select("a[href^='/video/']").first();
            if (!a) continue;
            var link = a.attr("href");
            if (/^\/video\//.test(link)) link = BASE_URL + link;
            if (!/^https?:\/\/www\.pornhat\.com\/video\/[^/?#]+\/$/.test(link) || seen[link]) continue;
            var img = a.select("img").first();
            var name = clean(a.attr("title")) || (img ? clean(img.attr("alt")) : "");
            if (!name) continue;
            var cover = img ? (img.attr("data-original") || img.attr("src") || "") : "";
            if (cover.indexOf("//") === 0) cover = "https:" + cover;
            var info = box.select(".thumb-bl-info").first();
            var duration = "";
            if (info) {
                var match = clean(info.text()).match(/([0-9]{1,2}:[0-9]{2}(?::[0-9]{2})?)/);
                if (match) duration = match[1];
            }
            seen[link] = true;
            items.push({name: name, link: link, cover: cover, description: duration ? "Thời lượng: " + duration : "", tag: duration});
        }
        var hasNext = false, links = doc.select(".pagination a[href]");
        for (var n = 0; n < links.size(); n++) {
            if (/^next$/i.test(clean(links.get(n).text())) || links.get(n).attr("href") === "/search/" + q + "/" + (pageNo + 1) + "/") { hasNext = true; break; }
        }
        return Response.success(items, hasNext ? String(pageNo + 1) : "");
    } catch (error) {
        return Response.error("Lỗi PornHat: " + String(error));
    }
}
