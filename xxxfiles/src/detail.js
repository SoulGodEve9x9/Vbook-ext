load('config.js');

function execute(url) {
    try {
        var doc = getDoc(url), og = doc.select('meta[property="og:title"]').first();
        var name = og ? clean(og.attr("content")) : "";
        if (!name) {
            var h1 = doc.select("h1").first();
            name = h1 ? clean(h1.text()) : "";
        }
        if (!name) return Response.error("Không tìm thấy video " + SITE_ID);
        var image = doc.select('meta[property="og:image"]').first();
        var cover = image ? image.attr("content") : "";
        var descNode = doc.select('meta[property="og:description"]').first();
        if (!descNode) descNode = doc.select('meta[name="description"]').first();
        var description = descNode ? clean(descNode.attr("content")) : "";
        var author = "", genres = [], links, i, g;
        if (SITE_ID === "hellporno") {
            var models = doc.select(".models").first();
            if (models) author = clean(models.text()).replace(/^Models\s*/i, "").replace(/Add Model Name[\s\S]*$/i, "");
        }
        if (SITE_ID === "xcum") {
            var tagMeta = doc.select('meta[property="og:video:tag"]').first();
            if (tagMeta) {
                var tagList = clean(tagMeta.attr("content")).split(/\s*,\s*/);
                for (i = 0; i < tagList.length && i < 12; i++) {
                    if (tagList[i]) genres.push(tagList[i]);
                }
                if (genres.length) description = "Thẻ: " + genres.join(", ");
            }
        }
        if (SITE_ID === "xxxfiles" || SITE_ID === "pornid" || SITE_ID === "sexvid" || SITE_ID === "javbangers") {
            links = doc.select('a[href*="/categories/"]');
            for (i = 0; i < links.size(); i++) {
                var href = links.get(i).attr("href") || "";
                if (/\/categories\/?$/.test(href)) continue;
                g = clean(links.get(i).text());
                if (g && genres.indexOf(g) < 0 && genres.length < 12) genres.push(g);
            }
        }
        return Response.success({
            name: name,
            author: author,
            cover: cover,
            description: description,
            detail: (author ? "Diễn viên: " + author + "<br>" : "") + (genres.length ? "Thể loại: " + genres.join(", ") + "<br>" : "") + description,
            genres: genres,
            url: url,
            type: "video",
            format: "series",
            ongoing: false
        });
    } catch (error) {
        return Response.error("Lỗi " + SITE_ID + ": " + String(error));
    }
}
