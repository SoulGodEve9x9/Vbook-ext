function execute(key, page) {
    if (!page) page = "1";
    var url = "https://metruyenchu.com.vn/search?q=" + encodeURIComponent(key);
    if (parseInt(page) > 1) url += "&page=" + page;
    var response = fetch(url);
    if (response.ok) {
        var doc = response.html();
        var data = [];
        var seen = {};
        doc.select(".item").forEach(function (e) {
            var a = e.select("a.cover").first();
            if (!a) a = e.select("h3 a").first();
            if (!a) return;
            var href = a.attr("href");
            if (!href || href.indexOf("/the-loai") === 0 || href.indexOf("/tac-gia") === 0) return;
            var link = href.indexOf("http") === 0 ? href : "https://metruyenchu.com.vn" + href;
            if (seen[link]) return;
            seen[link] = 1;
            var img = e.select("img").first();
            var cover = img ? img.attr("src") : "";
            if (cover && cover.indexOf("http") !== 0) cover = "https://metruyenchu.com.vn" + cover;
            var name = e.select("h3").text();
            if (!name && img) name = img.attr("alt");
            if (!name) return;
            data.push({ name: name, link: link, cover: cover, host: "https://metruyenchu.com.vn" });
        });
        return Response.success(data, (parseInt(page) + 1).toString());
    }
    return null;
}
