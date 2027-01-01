load('config.js');
function execute(data) {
    if (/\.(mp3|m4a|aac|ogg|opus|m3u8)(\?|#|$)/i.test(data)) {
        return Response.success({ type: "native", data: data,
            headers: { "User-Agent": UserAgent.chrome(), "Referer": BASE_URL } });
    }
    return Response.error("Link audio không hợp lệ");
}
