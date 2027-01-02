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
        var url = BASE_URL + "/search/videos/" + encodeURIComponent(query) + (pageNo > 1 ? "/" + pageNo : "");
        var response = fetch(url, {headers: {"User-Agent": UA, "Accept-Language": "en-US,en;q=0.9"}, timeout: 30000});
        if (!response.ok) return Response.error("WinPorn trả HTTP " + response.status);
        var doc = response.html(), nodes = doc.select("a.thumb-link-rounded[href]"), items = [], seen = {};
        for (var i = 0; i < nodes.size(); i++) {
            var a = nodes.get(i), href = a.attr("href");
            if (href.indexOf("//") === 0) href = "https:" + href;
            else if (href.charAt(0) === "/") href = BASE_URL + href;
            if (!/^https?:\/\/www\.winporn\.com\/video\/[0-9]+\//.test(href) || seen[href]) continue;
            var img = a.select("img").first();
            var name = img ? clean(img.attr("alt")) : "";
            if (!name) continue;
            var cover = img ? clean(img.attr("src") || img.attr("data-src") || "") : "";
            if (cover.indexOf("//") === 0) cover = "https:" + cover;
            var durationNode = a.select(".duration-label").first();
            var duration = durationNode ? clean(durationNode.text()) : "";
            if (!duration) {
                var durationMatch = clean(a.text()).match(/([0-9]{1,2}:[0-9]{2}(?::[0-9]{2})?)/);
                duration = durationMatch ? durationMatch[1] : "";
            }
            seen[href] = true;
            items.push({name: name, link: href, cover: cover, description: duration ? "Thời lượng: " + duration : "", tag: duration});
        }
        var hasNext = false, links = doc.select(".pagination a[href]");
        for (var n = 0; n < links.size(); n++) {
            if (/^next$/i.test(clean(links.get(n).text())) || links.get(n).attr("href") === "/search/videos/" + encodeURIComponent(query) + "/" + (pageNo + 1)) {
                hasNext = true;
                break;
            }
        }
        return Response.success(items, hasNext ? String(pageNo + 1) : "");
    } catch (error) {
        return Response.error("Lỗi WinPorn: " + String(error));
    }
}
