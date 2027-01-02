load('config.js');

function execute(url) {
    try {
        var doc = getDoc(url);
        var heading = doc.select("h1").first();
        var name = heading ? clean(heading.text()) : "";
        if (!name) return Response.error("Không tìm thấy video TNAFlix");
        var author = clean(doc.select('.video-detail-badges a[href*="/profile/"]').first().text());
        var cover = "";
        var player = doc.select("#video-player").first();
        if (player) cover = player.attr("poster") || "";
        if (!cover) cover = doc.select('meta[property="og:image"]').first().attr("content") || "";
        var descNode = doc.select(".video-detail-description").first();
        var description = descNode ? clean(descNode.text()).replace(/^Description\s*:\s*/i, "") : "";
        var genres = [], genreObjs = [], links = doc.select(".video-detail-badges a.badge-video:not(.badge-video-info)");
        for (var i = 0; i < links.size(); i++) {
            var g = clean(links.get(i).text());
            if (g && genres.indexOf(g) < 0) {
                genres.push(g);
                var href = String(links.get(i).attr("href") || "");
                var m = href.match(/\/([a-z0-9-]+-porn)(?:\/|$)/);
                genreObjs.push({ title: g, input: m ? "/" + m[1] + "/{page1}" : g, script: "search.js" });
            }
        }
        return Response.success({
            name: name,
            author: author,
            cover: cover,
            description: description,
            detail: (author ? "Uploader: " + author + "<br>" : "") + (genres.length ? "Tags: " + genres.join(", ") + "<br>" : "") + description,
            url: url,
            type: "video",
            format: "series",
            ongoing: false,
            genres: genreObjs
        });
    } catch (error) {
        return Response.error("Lỗi TNAFlix: " + String(error));
    }
}
