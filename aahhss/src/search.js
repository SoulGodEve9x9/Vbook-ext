load("config.js");
function execute(key, page) {
    var response = fetch(BASE_URL + "/search.html", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: "s=" + encodeURIComponent(key)
    });
    if (response.ok) {
        var doc = response.html();
        var data = [];
        var seen = {};
        doc.select(".item").forEach(function (e) {
            var a = e.select("dt a").first();
            if (!a) a = e.select(".image a").first();
            if (!a) return;
            var href = a.attr("href");
            if (!href || seen[href]) return;
            seen[href] = 1;
            var img = e.select("img").first();
            var cover = img ? (img.attr("data-original") || "") : "";
            if (cover && cover.indexOf("http") !== 0) cover = BASE_URL + cover;
            data.push({ name: a.text() || a.attr("title"), link: BASE_URL + href, cover: cover, description: e.select("dd").text(), host: BASE_URL });
        });
        return Response.success(data);
    }
    return null;
}
