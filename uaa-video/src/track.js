load('config.js');
function execute(data) {
    data = String(data || "");
    let q = parseQuery(data);
    let stream = q.s || "";
    if (!stream && /\.(m3u8|mp4)/i.test(data)) stream = data;
    if (!stream) return Response.error("Không có stream miễn phí cho video này.");
    return Response.success({
        type: "native",
        data: stream,
        host: BASE_URL,
        headers: { "User-Agent": UserAgent.chrome(), "Referer": BASE_URL + "/" }
    });
}
