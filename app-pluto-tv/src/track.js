load('config.js');
function execute(data) {
    data = String(data || "");
    let m = data.match(/\/movies\/([0-9a-f]{24})/);
    if (!m) return Response.error("Link không hợp lệ");
    let b = boot();
    if (!b || !b.token) return Response.error("Không lấy được phiên Pluto TV");
    let stream = "https://cfd-v4-service-channel-stitcher-use1-1.prd.pluto.tv/v2/stitch/hls/episode/" + m[1] + "/master.m3u8?" + b.stitcher + "&jwt=" + b.token;
    return Response.success({ type: "native", data: stream, host: BASE_URL,
        headers: { "User-Agent": UserAgent.chrome(), "Referer": BASE_URL + "/" } });
}
