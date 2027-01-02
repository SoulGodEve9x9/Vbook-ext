load('config.js');

function execute(data) {
    data = String(data || "").replace(/\\\//g, "/");
    if (data.charAt(0) === "/") data = BASE_URL + data;
    if (!/^https?:\/\//i.test(data)) return Response.error("Stream Eporner không hợp lệ");
    return Response.success({
        type: "native",
        data: data,
        host: BASE_URL,
        mimeType: "video/mp4",
        headers: {"User-Agent": UA, "Referer": BASE_URL + "/"}
    });
}
