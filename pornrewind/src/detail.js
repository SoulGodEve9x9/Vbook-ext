load('config.js');
function execute(url) {
    try {
        var response = getResponse(url), doc = response.html(), html = response.text();
        var og = doc.select('meta[property="og:title"]').first();
        var name = og ? clean(og.attr("content")) : "";
        if (!name) name = clean(doc.select("h1").first().text());
        name = name.replace(/\s*[-|]\s*[^|\-]{0,30}\.(com|org|net)\s*$/i, "").replace(/\s*\(\+18\)\s*$/i, "");
        if (!name) return Response.error("Không tìm thấy video " + SITE_NAME);
        var image = doc.select('meta[property="og:image"]').first();
        var cover = image ? absolute(image.attr("content"), url) : "";
        var descNode = doc.select('meta[property="og:description"]').first();
        if (!descNode.attr("content")) descNode = doc.select('meta[name="description"]').first();
        var description = clean(descNode.attr("content"));
        var extras = detailExtras(doc);
        var author = extras.author, genres = extras.genres;
        if (SITE_ID === "pornjoy") {
            try {
                var el = doc.select("#kt_player").first(), encoded = el.attr("data-cfg");
                if (!encoded) { var m = html.match(/id=["']kt_player["'][^>]*data-cfg=["']([^"']+)["']/i); if (m) encoded = m[1]; }
                if (encoded) {
                    var cfg = decodePlayerConfig(encoded);
                    if (cfg.vm) author = clean(cfg.vm);
                    clean(cfg.vg || "").split(/\s*,\s*/).forEach(function (t) {
                        if (t && genres.indexOf(t) < 0) genres.push(t);
                    });
                }
            } catch (ignore) {}
        }
        var lines = [];
        if (description) lines.push(description);
        if (author) lines.push("Diễn viên/Kênh: " + author);
        if (genres.length) lines.push("Thể loại: " + genres.join(", "));
        var detail = lines.length ? lines.join("\n") : "Video từ " + SITE_NAME + ".";
        return Response.success({
            name: name, author: author, cover: cover,
            description: description || detail, detail: detail,
            genres: genres, url: url, type: "video", format: "series", ongoing: false
        });
    } catch (error) {
        return Response.error("Lỗi " + SITE_NAME + ": " + String(error));
    }
}
