load('config.js');

function execute(url) {
    try {
        var doc = getDoc(url), og = doc.select('meta[property="og:title"]').first();
        var name = og ? clean(og.attr("content")) : "";
        if (SITE_ID === "porndroids") name = name.replace(/\s*-\s*PORNDROIDS\.COM\s*$/i, "");
        if (!name) {
            var h1 = doc.select("h1").first();
            name = h1 ? clean(h1.text()) : "";
        }
        if (!name) return Response.error("Không tìm thấy video " + SITE_NAME);
        var image = doc.select('meta[property="og:image"]').first();
        var cover = image ? absolute(image.attr("content"), url) : "";
        var descNode = doc.select('meta[property="og:description"]').first();
        if (!descNode) descNode = doc.select('meta[name="description"]').first();
        var description = descNode ? clean(descNode.attr("content")) : "";
        if (!description) description = "Video từ " + SITE_NAME + ".";
        return Response.success({
            name: name,
            author: "",
            cover: cover,
            description: description,
            detail: description,
            genres: [],
            url: url,
            type: "video",
            format: "series",
            ongoing: false
        });
    } catch (error) {
        return Response.error("Lỗi " + SITE_NAME + ": " + String(error));
    }
}
