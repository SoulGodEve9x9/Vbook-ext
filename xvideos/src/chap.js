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
    if (!response || !response.ok) return Response.error("Không tải được nguồn phát XVideos");
    var html = response.text();
    var tracks = [];
    var patterns = [
        ["HLS (adaptive)", /setVideoHLS\('([^']+)'\)/],
        ["MP4 High", /setVideoUrlHigh\('([^']+)'\)/],
        ["MP4 Low", /setVideoUrlLow\('([^']+)'\)/]
    ];
    for (var i = 0; i < patterns.length; i++) {
        var match = html.match(patterns[i][1]);
        if (match && match[1]) tracks.push({title: patterns[i][0], data: match[1].replace(/\\\//g, "/")});
    }
    if (tracks.length === 0) return Response.error("Không tìm thấy stream XVideos");
    return Response.success(tracks);
}
