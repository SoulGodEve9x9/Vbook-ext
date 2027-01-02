load('config.js');

function execute(url) {
    try {
        var html = getResponse(url).text(), match = html.match(/const\s+sources\s*=\s*\{\s*["']?file["']?\s*:\s*["']([^"']+)["']/i);
        if (!match) return Response.error("Không tìm thấy nguồn HLS thực " + SITE_NAME);
        var stream = match[1].replace(/\\\//g, "/"), probe = fetch(stream, {headers: {"User-Agent": UA, "Referer": url}, timeout: 30000});
        if (probe.status !== 200 || !/mpegurl/i.test(probe.header("content-type")) || probe.text().indexOf("#EXTM3U") < 0) return Response.error("HLS manifest " + SITE_NAME + " không khả dụng");
        return Response.success([{title: "HLS thích ứng (1080p–240p)", data: probe.url || stream}]);
    } catch (error) {
        return Response.error("Lỗi " + SITE_NAME + ": " + String(error));
    }
}
