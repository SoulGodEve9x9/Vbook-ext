load('config.js');

function execute(url) {
    try {
        var doc = getDoc(url), og = doc.select('meta[property="og:title"]').first();
        var name = og ? clean(og.attr("content")).replace(/\s*-\s*Porn300\.com$/i, "") : "";
        if (!name) return Response.error("Không tìm thấy video Porn300");
        var image = doc.select('meta[property="og:image"]').first();
        var descNode = doc.select('meta[name="description"]').first();
        if (!descNode) descNode = doc.select('meta[property="og:description"]').first();
        var description = descNode ? clean(descNode.attr("content")) : "";
        return Response.success({
            name: name,
            author: "",
            cover: image ? image.attr("content") : "",
            description: description,
            detail: description,
            url: url,
            type: "video",
            format: "series",
            ongoing: false
        });
    } catch (error) {
        return Response.error("Lỗi Porn300: " + String(error));
    }
}
