load('config.js');

function execute(data) {
    data = String(data || "");
    if (!/^https:\/\//i.test(data)) return Response.error("Stream xHamster không hợp lệ");
    var isHls = /\.m3u8/i.test(data);
    return Response.success({
        type: "native",
        data: data,
        host: BASE_URL,
        mimeType: isHls ? "application/vnd.apple.mpegurl" : "video/mp4",
        headers: {"User-Agent": UA, "Referer": BASE_URL + "/"}
    });
}
