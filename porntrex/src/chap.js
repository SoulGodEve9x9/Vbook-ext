load('config.js');

function execute(url) {
    try {
        var html = fetch(url, {headers: {"User-Agent": UA, "Accept-Language": "en-US,en;q=0.9", "Referer": BASE_URL + "/"}, timeout: 30000});
        if (!html.ok) return Response.error("PornTrex trả HTTP " + html.status);
        var text = html.text();
        var pattern = /(video_(?:alt_url\d*|url))\s*:\s*'([^']+)'[\s\S]{0,600}?\1_text\s*:\s*'([^']+)'/g;
        var match, tracks = [], seen = {}, rank = {};
        while ((match = pattern.exec(text)) !== null) {
            var stream = match[2].replace(/\\\//g, "/");
            if (!/^https?:\/\//i.test(stream) || seen[stream]) continue;
            var label = clean(match[3]).replace(/\s+(HD|FHD|UHD)$/i, "");
            var digits = parseInt(label.replace(/[^0-9]/g, ""), 10) || 0;
            seen[stream] = true;
            tracks.push({title: label ? "MP4 " + label : "MP4", data: stream, rank: digits});
        }
        if (!tracks.length) return Response.error("Không đọc được nguồn MP4 PornTrex");
        tracks.sort(function (a, b) { return b.rank - a.rank; });
        var out = [];
        for (var i = 0; i < tracks.length; i++) {
            try {
                var probe = fetch(tracks[i].data, {headers: {"User-Agent": UA, "Referer": url, "Range": "bytes=0-2047"}, timeout: 30000});
                var finalUrl = probe.url || "";
                if ((probe.status === 206 || probe.status === 200) && /^video\//i.test(probe.header("content-type")) && /^https:\/\/pcdn\.cdntrex\.com\//i.test(finalUrl)) {
                    out.push({title: tracks[i].title, data: finalUrl});
                }
            } catch (ignore) {}
        }
        if (!out.length) return Response.error("PornTrex không có chất lượng MP4 nào phát được từ phiên hiện tại");
        return Response.success(out);
    } catch (error) {
        return Response.error("Lỗi PornTrex: " + String(error));
    }
}
