load('config.js');

function execute(url) {
    var id = videoId(url);
    if (!id) return Response.error("URL 糖心Vlog không hợp lệ");
    try {
        var response = getPage(BASE_URL + "/v/" + id + "/");
        var doc = response.html();
        var ld = jsonLdVideo(doc);
        var name = clean(doc.select("h1").first().text());
        if (!name && ld && ld.name) name = clean(ld.name);
        if (!name) return Response.error("Không tìm thấy video 糖心Vlog");
        var author = clean(doc.select(".byline a.nickname").first().text()).replace(/^@+\s*/, "");
        if (!author && ld && ld.creator && ld.creator.name) author = clean(ld.creator.name);
        var cover = "";
        var player = doc.select("#player").first();
        if (player) cover = player.attr("poster") || "";
        if (!cover) cover = doc.select('meta[property="og:image"]').first().attr("content") || "";
        if (!cover && ld && ld.thumbnailUrl) cover = String(ld.thumbnailUrl);
        var tags = [], seen = {}, genreObjs = [];
        var nodes = doc.select(".tags a.tag");
        for (var i = 0; i < nodes.size(); i++) {
            var tag = clean(nodes.get(i).text());
            if (tag && !seen[tag.toLowerCase()]) {
                seen[tag.toLowerCase()] = true;
                tags.push(tag);
                var href = String(nodes.get(i).attr("href") || "");
                var input = href.indexOf("/tag/") === 0 ? href + "{page1}/" : tag;
                genreObjs.push({ title: tag, input: input, script: "search.js" });
            }
        }
        if (!tags.length && ld && typeof ld.keywords === "string") {
            var parts = ld.keywords.split(/[,，]/);
            for (var k = 0; k < parts.length; k++) if (clean(parts[k])) tags.push(clean(parts[k]));
        }
        var duration = clean(doc.select(".byline .duration").first().text());
        var date = clean(doc.select(".byline time").first().text());
        var description = ld && typeof ld.description === "string" ? clean(ld.description) : "";
        var info = [];
        if (author) info.push("Diễn viên: " + author);
        if (duration) info.push("Thời lượng: " + duration);
        if (date) info.push("Ngày đăng: " + date);
        if (tags.length) info.push("Thẻ: " + tags.join(", "));
        if (description) info.push(description);
        return Response.success({
            name: name,
            author: author,
            cover: cover,
            description: info.join("\n"),
            detail: info.join("<br>"),
            url: BASE_URL + "/v/" + id + "/",
            type: "video",
            format: "series",
            ongoing: false,
            genres: genreObjs.length ? genreObjs : tags.map(function (t) { return { title: t, input: t, script: "search.js" }; })
        });
    } catch (error) {
        return Response.error("Lỗi 糖心Vlog: " + String(error));
    }
}
