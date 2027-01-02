load('config.js');

function execute(url) {
    try {
        var response = getResponse(url);
        var html = response.text();
        var doc = response.html();
        var tracks = [], seen = {};
        var video = doc.select("video[src]").first();
        if (video) {
            var direct = video.attr("src");
            if (/^https:\/\//i.test(direct)) {
                var label = "MP4 H.264";
                var quality = direct.match(/\/(\d{3,4})p\.h264\.mp4/i);
                if (quality) label += " " + quality[1] + "p";
                tracks.push({title: label, data: direct});
                seen[direct] = true;
            }
        }
        var match = html.match(/https:\/\/[^"'\s<>]+\.m3u8(?:\?[^"'\s<>]*)?/);
        if (match && !seen[match[0]]) {
            tracks.push({title: "HLS AV1 (adaptive)", data: match[0]});
            seen[match[0]] = true;
        }
        if (!tracks.length) return Response.error("xHamster không có nguồn phát khả dụng");
        return Response.success(tracks);
    } catch (error) {
        return Response.error("Lỗi xHamster: " + String(error));
    }
}
