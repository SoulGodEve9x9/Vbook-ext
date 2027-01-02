load('config.js');
load('crypto.js');

function execute(url) {
    var id = videoId(url);
    if (!id) return Response.error("URL video 九色 không hợp lệ");
    var data;
    try {
        data = apiGet("/az/video/view?id=" + id);
    } catch (error) {
        return Response.error("API 九色 lỗi: " + String(error));
    }
    if (!data || !data.hls) return Response.error("Video 九色 không có nguồn HLS");
    var path = String(data.hls);
    var cdns = data.cdns && data.cdns.length ? data.cdns : [];
    var tracks = [], seen = {};
    if (/^https?:\/\//i.test(path)) {
        tracks.push({title: "HLS", data: path});
    } else {
        for (var i = 0; i < cdns.length; i++) {
            var host = String(cdns[i]).replace(/^https?:\/\//i, "").replace(/\/+$/, "");
            if (!host || seen[host]) continue;
            seen[host] = true;
            tracks.push({title: "HLS · " + host, data: "https://" + host + (path.charAt(0) === "/" ? path : "/" + path)});
        }
    }
    if (tracks.length === 0) return Response.error("Không có CDN 九色 khả dụng");
    return Response.success(tracks);
}
