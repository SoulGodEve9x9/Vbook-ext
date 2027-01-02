load('config.js');

function execute(url) {
    try {
        var doc = getResponse(url).html();
        var heading = doc.select("h1").first();
        var name = heading ? clean(heading.text()) : clean(doc.select('meta[property="og:title"]').first().attr("content") || "");
        if (!name) return Response.error("Không tìm thấy video xHamster");
        var cover = doc.select('meta[property="og:image"]').first().attr("content") || "";
        var description = clean(doc.select('meta[property="og:description"]').first().attr("content") || "");
        var author = "", people = doc.select('a[href^="https://xhamster.com/pornstars/"]');
        for (var i = 0; i < people.size(); i++) {
            var href = people.get(i).attr("href");
            if (/\/pornstars\/(all|new|top|featured)\//i.test(href)) continue;
            var person = clean(people.get(i).text());
            if (person) { author = person; break; }
        }
        var genres = [], seenGenre = {}, catLinks = doc.select('a[href*="/categories/"]');
        for (var j = 0; j < catLinks.size() && genres.length < 12; j++) {
            var g = clean(catLinks.get(j).text());
            if (g && g.length <= 40 && !seenGenre[g]) {
                seenGenre[g] = true;
                genres.push({ title: g, input: g, script: "search.js" });
            }
        }
        return Response.success({
            name: name,
            author: author,
            cover: cover,
            description: description,
            detail: (author ? "Diễn viên: " + author + "<br>" : "") + description,
            url: url,
            type: "video",
            format: "series",
            ongoing: false,
            genres: genres
        });
    } catch (error) {
        return Response.error("Lỗi xHamster: " + String(error));
    }
}
