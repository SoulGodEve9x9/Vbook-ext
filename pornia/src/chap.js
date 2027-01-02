load('config.js');

function execute(url) {
    try {
        var response = getResponse(url), html = response.text(), doc = response.html();
        var node = doc.select("video#video-player source[src]").first();
        if (!node) node = doc.select("video source[src]").first();
        var stream = node ? absolute(node.attr("src"), url) : "";
        if (!/\/storage\/hls\/[^"']+\/master\.m3u8/i.test(stream)) {
            var match = html.match(/\/storage\/hls\/[0-9]+\/master\.m3u8/i);
            stream = match ? absolute(match[0], url) : "";
        }
        if (!stream) return Response.error("Không tìm thấy HLS master " + SITE_NAME);
        var probe = fetch(stream, {headers: {"User-Agent": UA, "Referer": url}, timeout: 30000});
        if (probe.status !== 200 || !/mpegurl/i.test(probe.header("content-type")) || probe.text().indexOf("#EXTM3U") < 0) return Response.error("HLS master " + SITE_NAME + " không khả dụng");
        return Response.success([{title: "HLS thích ứng (480p–1080p)", data: probe.url || stream}]);
    } catch (error) {
        return Response.error("Lỗi " + SITE_NAME + ": " + String(error));
    }
}
