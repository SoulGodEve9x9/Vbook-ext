load('config.js');

function execute(url) {
    var id = videoId(url);
    if (!id) return Response.error("URL DrTuber không hợp lệ");
    try {
        var data = playerConfig(id);
        return Response.success({
            name: clean(data.title),
            author: "",
            cover: data.poster || "",
            description: "Thời lượng: " + (data.duration_format || data.duration || "") + (data.has_hq ? " · Có bản HD" : ""),
            detail: "Thời lượng: " + (data.duration_format || data.duration || "") + (data.has_hq ? "<br>Có bản HD" : ""),
            url: data.url || url,
            type: "video",
            format: "series",
            ongoing: false
        });
    } catch (error) {
        return Response.error("Lỗi DrTuber: " + String(error));
    }
}
