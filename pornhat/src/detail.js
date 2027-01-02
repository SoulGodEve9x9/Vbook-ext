load('config.js');

function execute(url) {
    try {
        var doc = getDoc(url), og = doc.select('meta[property="og:title"]').first();
        var name = og ? clean(og.attr("content")) : "";
        if (!name) return Response.error("Không tìm thấy video PornHat");
        var image = doc.select('meta[property="og:image"]').first();
        var info = doc.select(".video-info").first();
        var description = info ? clean(info.text()) : "";
        var genres = [], links = doc.select(".video-info a[href^='/tags/'], .video-info a[href^='/categories/']");
        for (var i = 0; i < links.size(); i++) {
            var g = clean(links.get(i).text());
            if (g && genres.indexOf(g) < 0 && genres.length < 12) genres.push(g);
        }
        return Response.success({
            name: name,
            author: "",
            cover: image ? image.attr("content") : "",
            description: description,
            detail: description + (genres.length ? "<br>Thể loại: " + genres.join(", ") : ""),
            genres: genres,
            url: url,
            type: "video",
            format: "series",
            ongoing: false
        });
    } catch (error) {
        return Response.error("Lỗi PornHat: " + String(error));
    }
}
