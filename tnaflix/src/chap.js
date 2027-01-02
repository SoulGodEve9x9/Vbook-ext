load('config.js');

function execute(url) {
    try {
        var doc = getDoc(url);
        var nodes = doc.select("#video-player source[src]");
        var tracks = [], seen = {};
        for (var i = 0; i < nodes.size(); i++) {
            var source = nodes.get(i);
            var stream = absolute(source.attr("src"), url);
            if (!/^https:\/\//i.test(stream) || seen[stream]) continue;
            var type = String(source.attr("type") || "").toLowerCase();
            if (type && type.indexOf("video/") !== 0) continue;
            var size = String(source.attr("size") || "").replace(/[^0-9]/g, "");
            if (!size) {
                var m = stream.match(/-(\d{3,4})p\.mp4/i);
                size = m ? m[1] : "";
            }
            seen[stream] = true;
            tracks.push({title: size ? "MP4 " + size + "p" : "MP4", data: stream});
        }
        if (!tracks.length) return Response.error("Video TNAFlix không có nguồn MP4 khả dụng");
        return Response.success(tracks);
    } catch (error) {
        return Response.error("Lỗi TNAFlix: " + String(error));
    }
}
