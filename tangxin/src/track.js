load('config.js');

function execute(data) {
    data = String(data || "");
    if (!/^https:\/\/[^/]+\/[^#]+\.m3u8/i.test(data)) return Response.error("Stream 糖心Vlog không hợp lệ");
    return Response.success({
        type: "native",
        data: data,
        host: BASE_URL,
        headers: {"User-Agent": UA, "Referer": BASE_URL + "/"}
    });
}
