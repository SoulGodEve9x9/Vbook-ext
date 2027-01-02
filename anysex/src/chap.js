load('config.js');

function execute(url) {
    try {
        var response = getResponse(url), html = response.text(), doc = response.html(), tracks = [], seen = {};
        function add(stream, label) {
            stream = String(stream || "").replace(/\\\//g, "/").replace(/&amp;/g, "&");
            if (!/^https?:\/\//i.test(stream) || !/\.mp4(?:\/)?(?:\?|$)/i.test(stream) || /_trailer_|_preview|preview/i.test(stream) || seen[stream]) return;
            var rank = parseInt(String(label || "").replace(/[^0-9]/g, ""), 10) || 0;
            var quality = stream.match(/_(\d{3,4})p\.mp4/i);
            if (quality) {
                label = quality[1] + "p";
                rank = parseInt(quality[1], 10);
            }
            seen[stream] = true;
            tracks.push({title: label ? "MP4 " + label : "MP4", data: stream, rank: rank});
        }
        var tagged = doc.select("video[data-video]"), i, label;
        for (i = 0; i < tagged.size(); i++) add(tagged.get(i).attr("data-video"), "");
        var nodes = doc.select("video source[src]");
        for (i = 0; i < nodes.size(); i++) {
            label = clean(nodes.get(i).attr("title") || nodes.get(i).attr("label") || nodes.get(i).attr("size") || "");
            if (!label) {
                var m = String(nodes.get(i).attr("src") || "").match(/_(\d{3,4})p?\.mp4/i);
                if (m) label = m[1] + "p";
            }
            add(nodes.get(i).attr("src"), label);
        }
        if (!tracks.length) {
            var pattern = /(video_(?:alt_url\d*|url))\s*:\s*['"]([^'"]+)['"][\s\S]{0,600}?\b\1_text\s*:\s*['"]([^'"]+)['"]/g, match;
            while ((match = pattern.exec(html)) !== null) add(match[2], clean(match[3]).replace(/\s+(HD|FHD|UHD)$/i, ""));
            var plain = /\bvideo_url\s*:\s*['"]([^'"]+)['"]/g;
            while ((match = plain.exec(html)) !== null) add(match[1], "");
        }
        if (!tracks.length) return Response.error("Không đọc được nguồn MP4 " + SITE_NAME);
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
