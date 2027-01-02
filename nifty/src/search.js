load('config.js');

function execute(query, page) {
    query = clean(query);
    if (!query) return Response.success([], "");
    var pageNo = parseInt(page || "1", 10);
    if (!pageNo || pageNo < 1) pageNo = 1;
    if (query.charAt(0) === "/") {
        try {
            var lurl = BASE_URL + query;
            var ldoc = getDoc(lurl), litems = parseListing(ldoc, lurl);
            return Response.success(litems, "");
        } catch (error) {
            return Response.error("Lỗi Nifty: " + String(error));
        }
    }
    try {
        var url = SEARCH_URL + "?keywords=" + encodeURIComponent(query) + (pageNo > 1 ? "&page=" + pageNo : "");
        var doc = getDoc(url), rows = doc.select(".results tr"), items = [], seen = {};
        for (var i = 0; i < rows.size(); i++) {
            var tr = rows.get(i);
            if (tr.select("td").size() !== 2) continue;
            var a = tr.select("td a[href]").first();
            if (!a) continue;
            var link = absolute(a.attr("href"), url);
            if (!/^https?:\/\/(www\.)?nifty\.org\/nifty\/[^/]+\/[^/]+\/[^/]+\/?$/.test(link) || seen[link]) continue;
            var name = humanize(clean(a.text()));
            if (!name) continue;
            var labels = tr.select(".label"), tags = [];
            for (var k = 0; k < labels.size(); k++) {
                var label = clean(labels.get(k).text());
                if (label && tags.indexOf(label) < 0) tags.push(label);
            }
            var cells = tr.select("td"), added = cells.size() > 1 ? clean(cells.get(1).text()) : "";
            seen[link] = true;
            items.push({name: name, link: link, cover: "", description: tags.join(" · ") + (added ? " · " + added : ""), tag: tags[0] || ""});
        }
        var hasNext = false, links = doc.select(".pagination a[href]");
        for (var n = 0; n < links.size(); n++) {
            if (links.get(n).attr("href").indexOf("page=" + (pageNo + 1)) >= 0) { hasNext = true; break; }
        }
        return Response.success(items, hasNext ? String(pageNo + 1) : "");
    } catch (error) {
        return Response.error("Lỗi Nifty: " + String(error));
    }
}
