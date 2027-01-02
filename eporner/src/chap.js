load('config.js');

function execute(url) {
    url = normalizeUrl(url);
    var response = null;
    try {
        response = fetch(url, {
            headers: {"User-Agent": UA, "Referer": BASE_URL + "/", "Accept-Language": "en-US,en;q=0.9"},
            timeout: 30000
        });
    } catch (error) {}
    if (!response || !response.ok) return Response.error("Không tải được trang nguồn Eporner");
    var html = response.text();
    var pattern = /href="(\/dload\/[^"]+\.mp4)"/g;
    var match;
    var tracks = [];
    var seen = {};
    while ((match = pattern.exec(html)) !== null) {
        var path = match[1];
        if (/-av1\.mp4$/i.test(path) || seen[path]) continue;
        seen[path] = true;
        var quality = path.match(/\/dload\/[^\/]+\/([^\/]+)\//);
        var label = quality ? quality[1] + "p" : "MP4";
        var rank = parseInt(label, 10) || 0;
        if (rank >= 1080) continue;
        tracks.push({title: "MP4 " + label, data: BASE_URL + path, rank: rank});
    }
    tracks.sort(function (a, b) { return b.rank - a.rank; });
    for (var i = 0; i < tracks.length; i++) delete tracks[i].rank;
    if (tracks.length === 0) return Response.error("Không tìm thấy nguồn MP4 Eporner");
    return Response.success(tracks);
}
