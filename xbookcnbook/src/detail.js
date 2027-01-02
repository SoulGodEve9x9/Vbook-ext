load('config.js');

function execute(url) {
    try {
        var doc = getPage(url);
        var title = doc.select(".post-title").first();
        var name = title ? clean(title.text()) : "";
        if (!name) return Response.error("Không tìm thấy chương Xbookcn");
        var body = doc.select(".post-body").first();
        var text = body ? clean(body.text()) : "";
        var labels = doc.select(".post-labels a"), genres = [], genreObjs = [];
        for (var i = 0; i < labels.size(); i++) {
            var label = clean(labels.get(i).text());
            if (label && genres.indexOf(label) < 0) {
                genres.push(label);
                var m = String(labels.get(i).attr("href") || "").match(/\/search\/label\/([^?#]+)/);
                genreObjs.push({ title: label, input: m ? "/search/label/" + m[1] + "?max-results=20" : label, script: "search.js" });
            }
        }
        var excerpt = text.length > 220 ? text.substring(0, 220) + "…" : text;
        return Response.success({
            name: name,
            author: "",
            cover: "",
            description: excerpt,
            detail: excerpt + (genres.length ? "<br>Tác phẩm: " + genres.join(", ") : ""),
            genres: genreObjs,
            url: url,
            type: "novel",
            format: "text",
            ongoing: false
        });
    } catch (error) {
        return Response.error("Lỗi Xbookcn truyện dài: " + String(error));
    }
}
