load('config.js');

function execute(data) {
    data = String(data || "");
    if (!/^https:\/\//i.test(data)) return Response.error("Stream PornHat không hợp lệ");
    return Response.success({
        type: "native",
        data: data,
        host: BASE_URL,
        mimeType: "application/vnd.apple.mpegurl",
        headers: {"User-Agent": UA, "Referer": BASE_URL + "/"}
    });
}
