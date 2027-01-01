load('config.js');
function execute(data) {
    if (/^https?:\/\//i.test(data) && (/\.(mp3|m4a|aac|ogg|opus|m3u8)(\?|#|$)/i.test(data) || data.indexOf("/download/") !== -1)) {
        return Response.success({ type: "native", data: data,
            headers: { "User-Agent": UserAgent.chrome(), "Referer": BASE_URL } });
    }
    return Response.error("Link audio không hợp lệ");
}
