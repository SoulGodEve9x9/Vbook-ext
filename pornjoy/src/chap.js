load('config.js');

function execute(url) {
    try {
        var response = getResponse(url), html = response.text(), cfg = {}, el = response.html().select("#kt_player").first(), encoded = el ? el.attr("data-cfg") : "";
        if (!encoded) {
            var match = html.match(/id=["']kt_player["'][^>]*data-cfg=["']([^"']+)["']/i);
            if (match) encoded = match[1];
        }
        if (!encoded) return Response.error("Không tìm thấy cấu hình trình phát " + SITE_NAME);
        cfg = decodePlayerConfig(encoded);
        var candidates = [{url: cfg.u, label: cfg.ut || ""}, {url: cfg.u1, label: cfg.u1t || ""}], tracks = [], seen = {};
        for (var i = 0; i < candidates.length; i++) {
            var stream = String(candidates[i].url || "").replace(/\\\//g, "/").replace(/&amp;/g, "&");
            if (!/^https?:\/\//i.test(stream) || seen[stream]) continue;
            seen[stream] = true;
            var title = clean(candidates[i].label);
            tracks.push({title: title ? "MP4 " + title : "MP4 gốc", data: stream});
        }
        if (!tracks.length) return Response.error("Cấu hình " + SITE_NAME + " không có nguồn MP4");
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
        if (!out.length) return Response.error("Nguồn MP4 " + SITE_NAME + " không phát được");
        return Response.success(out);
    } catch (error) {
        return Response.error("Lỗi " + SITE_NAME + ": " + String(error));
    }
}
