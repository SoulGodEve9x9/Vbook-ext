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
        var nodes = doc.select("video source[src]"), i, label, m;
        for (i = 0; i < nodes.size(); i++) {
            label = clean(nodes.get(i).attr("title") || nodes.get(i).attr("label") || nodes.get(i).attr("size") || "");
            if (!label) {
                m = String(nodes.get(i).attr("src") || "").match(/_(\d{3,4})p?\.mp4/i);
                if (m) label = m[1] + "p";
            }
            add(absolute(nodes.get(i).attr("src"), url), label);
        }
        if (!tracks.length && SITE_ID === "anyporn") {
            var block = html.match(/const\s+sources\s*=\s*\{([\s\S]*?)\}/);
            if (block) {
                var sourceRe = /(\d{3,4})\s*:\s*['"]([^'"]+)['"]/g, match;
                while ((match = sourceRe.exec(block[1])) !== null) add(match[2], match[1] + "p");
            }
        }
        if (!tracks.length && SITE_ID === "sexu") {
            m = html.match(/https:\/\/v\.sexu\.com\/[^"'\s<>]+\.mp4/);
            if (m) {
                var qm = m[0].match(/-(\d{3,4})p/);
                add(m[0], qm ? qm[1] + "p" : "");
            }
        }
        if (!tracks.length) {
            var pattern = /(video_(?:alt_url\d*|url))\s*:\s*['"]([^'"]+)['"][\s\S]{0,600}?\b\1_text\s*:\s*['"]([^'"]+)['"]/g;
            while ((match = pattern.exec(html)) !== null) add(match[2], clean(match[3]).replace(/\s+(HD|FHD|UHD)$/i, ""));
            var plain = /\bvideo_url\s*:\s*['"]([^'"]+)['"]/g;
            while ((match = plain.exec(html)) !== null) add(match[1], "");
        }
        if (!tracks.length) return Response.error("Không đọc được nguồn MP4 " + SITE_NAME);
        tracks.sort(function (a, b) { return b.rank - a.rank; });
        var cookie = cookieOf(response);
        var out = [];
        for (i = 0; i < tracks.length; i++) {
            try {
                var probe = fetch(tracks[i].data, {headers: {"User-Agent": UA, "Referer": url, "Range": "bytes=0-2047"}, timeout: 30000});
                var ok = (probe.status === 206 || probe.status === 200) && /^video\//i.test(probe.header("content-type"));
                var data = probe.url || tracks[i].data;
                if (!ok && cookie) {
                    // KVS get_file cần cookie phiên từ trang detail (403/410 nếu thiếu)
                    probe = fetch(tracks[i].data, {headers: {"User-Agent": UA, "Referer": url, "Range": "bytes=0-2047", "Cookie": cookie}, timeout: 30000});
                    ok = (probe.status === 206 || probe.status === 200) && /^video\//i.test(probe.header("content-type"));
                    if (ok) data = (probe.url || tracks[i].data) + "#vbook-cookie=" + encodeURIComponent(cookie);
                }
                if (ok) out.push({title: tracks[i].title, data: data});
            } catch (ignore) {}
        }
        if (!out.length && cookie && tracks.length) {
            // Probe có thể fail do IP trung gian; player trên máy cùng IP với trang detail + cookie vẫn phát được
            for (i = 0; i < tracks.length; i++) out.push({title: tracks[i].title, data: tracks[i].data + "#vbook-cookie=" + encodeURIComponent(cookie)});
        }
        if (!out.length) return Response.error("Không có chất lượng MP4 nào phát được từ " + SITE_NAME);
        return Response.success(out);
    } catch (error) {
        return Response.error("Lỗi " + SITE_NAME + ": " + String(error));
    }
}
