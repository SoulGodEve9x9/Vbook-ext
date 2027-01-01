load('config.js');
function execute(data) {
    data = String(data || "");
    if (!/\.(mp4|m3u8)/i.test(data)) return Response.error("Không có stream miễn phí");
    return Response.success({
        type: "native",
        data: data,
        host: BASE,
        headers: { "User-Agent": UserAgent.chrome(), "Referer": BASE + "/" }
    });
}
