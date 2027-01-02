load('config.js');

function execute(data) {
    data = String(data || "").replace(/\\\//g, "/");
    if (!/^https?:\/\//i.test(data)) return Response.error("Stream XVideos không hợp lệ");
    return Response.success({
        type: "native",
        data: data,
        host: BASE_URL,
        headers: {"User-Agent": UA, "Referer": BASE_URL + "/"}
    });
}
