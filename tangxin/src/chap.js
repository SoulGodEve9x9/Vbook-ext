load('config.js');

function execute(url) {
    var id = videoId(url);
    if (!id) return Response.error("URL 糖心Vlog không hợp lệ");
    try {
        var html = getPage(BASE_URL + "/v/" + id + "/").text();
        var candidates = [], match;
        var pattern = /https:\/\/[^"'\s<>]+\.m3u8(?:\?[^"'\s<>]*)?/g;
        while ((match = pattern.exec(html)) !== null) candidates.push(match[0]);
        var tracks = [], seen = {};
        for (var i = 0; i < candidates.length; i++) {
            var stream = candidates[i];
            if (seen[stream] || stream.indexOf("/" + id + "/") < 0) continue;
            seen[stream] = true;
            tracks.push({title: "HLS gốc", data: stream});
        }
        if (!tracks.length) return Response.error("Video 糖心Vlog không có nguồn HLS khả dụng");
        return Response.success(tracks);
    } catch (error) {
        return Response.error("Lỗi 糖心Vlog: " + String(error));
    }
}
