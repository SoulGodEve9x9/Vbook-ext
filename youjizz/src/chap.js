load('config.js');

function execute(url) {
    try {
        var html = getResponse(url).text(), match = html.match(/var\s+dataEncodings\s*=\s*(\[[^\]]*\])\s*;/);
        if (!match) return Response.error("Không tìm thấy dataEncodings " + SITE_NAME);
        var data = JSON.parse(match[1]), tracks = [], seen = {};
        for (var i = 0; i < data.length; i++) {
            var item = data[i], stream = String(item.filename || "").replace(/\\\//g, "/").replace(/&amp;/g, "&");
            if (!/\.mp4\?/i.test(stream) || /\/_hls\/|master\.m3u8/i.test(stream)) continue;
            if (stream.indexOf("//") === 0) stream = "https:" + stream;
            else if (stream.charAt(0) === "/") stream = "https:" + stream;
            if (!/^https?:\/\//i.test(stream) || seen[stream]) continue;
            var label = clean(item.name || (item.quality ? item.quality + "p" : ""));
            seen[stream] = true;
            tracks.push({title: label ? "MP4 " + label : "MP4", data: stream, rank: parseInt(item.quality || "0", 10) || 0});
        }
        tracks.sort(function (a, b) { return b.rank - a.rank; });
        var out = [];
        for (i = 0; i < tracks.length; i++) {
            try {
                var probe = fetch(tracks[i].data, {headers: {"User-Agent": UA, "Referer": url, "Range": "bytes=0-2047"}, timeout: 30000});
                if ((probe.status === 206 || probe.status === 200) && /^video\//i.test(probe.header("content-type"))) out.push({title: tracks[i].title, data: probe.url || tracks[i].data});
            } catch (ignore) {}
        }
        if (!out.length) return Response.error("Không có chất lượng MP4 nào phát được từ " + SITE_NAME);
        return Response.success(out);
    } catch (error) {
        return Response.error("Lỗi " + SITE_NAME + ": " + String(error));
    }
}
