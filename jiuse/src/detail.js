load('config.js');
load('crypto.js');

function execute(url) {
    var id = videoId(url);
    if (!id) return Response.error("URL video 九色 không hợp lệ");
    var data;
    try {
        data = apiGet("/az/video/view?id=" + id);
    } catch (error) {
        return Response.error("API 九色 lỗi: " + String(error));
    }
    if (!data || !data.title) return Response.error("Không có dữ liệu video 九色");
    var info = [
        "Tác giả: " + (data.author || ""),
        "Thời lượng: " + (data.duration || ""),
        "Lượt xem: " + (data.view !== undefined ? data.view : ""),
        "Ngày đăng: " + (data.uptime || data.time || ""),
        "Chất lượng: " + (data.bd ? "HD" : "SD")
    ];
    return Response.success({
        name: clean(data.title),
        author: data.author || "",
        cover: data.cover || "",
        description: info.join("\n"),
        detail: info.join("<br>"),
        url: canonical(id),
        type: "video",
        format: "series",
        ongoing: false
    });
}
