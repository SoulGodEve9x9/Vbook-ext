load('config.js');

function execute(url) {
    try {
        var doc = getDoc(url), nodes = doc.select("video source[src]"), seen = {};
        for (var i = 0; i < nodes.size(); i++) {
            var stream = String(nodes.get(i).attr("src") || "").replace(/&amp;/g, "&");
            if (!/^https?:\/\/www\.pornhat\.com\/get_file\//i.test(stream) || seen[stream]) continue;
            seen[stream] = true;
            var probe = fetch(stream, {headers: {"User-Agent": UA, "Referer": url}, timeout: 30000});
            if ((probe.status === 200 || probe.status === 206) && /mpegurl/i.test(probe.header("content-type")) && probe.text().indexOf("#EXTM3U") >= 0) {
                return Response.success([{title: "HLS thích ứng (nhiều chất lượng)", data: probe.url || stream}]);
            }
        }
        return Response.error("PornHat không trả về playlist HLS khả dụng");
    } catch (error) {
        return Response.error("Lỗi PornHat: " + String(error));
    }
}
