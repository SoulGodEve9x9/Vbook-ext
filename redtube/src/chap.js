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
    if (!response || !response.ok) return Response.error("Không tải được trang nguồn RedTube");
    var html = response.text();
    var match = html.match(/mediaDefinitions":(\[.*?\]),"video_unavailable_country"/);
    if (!match) return Response.error("Không tìm thấy mediaDefinitions RedTube");
    var definitions = null;
    try { definitions = JSON.parse(match[1]); } catch (error) {}
    if (!definitions) return Response.error("Không đọc được mediaDefinitions RedTube");
    var hls = null;
    for (var i = 0; i < definitions.length; i++) {
        if (definitions[i].format === "hls" && definitions[i].videoUrl) {
            hls = definitions[i];
            break;
        }
    }
    if (!hls) return Response.error("RedTube không cung cấp HLS cho video này");
    var endpoint = absUrl(hls.videoUrl, BASE_URL + "/");
    var mediaResponse = null;
    try {
        mediaResponse = fetch(endpoint, {
            headers: {"User-Agent": UA, "Referer": url, "Accept": "application/json"},
            timeout: 30000
        });
    } catch (error) {}
    if (!mediaResponse || !mediaResponse.ok) return Response.error("Không lấy được danh sách HLS RedTube");
    var variants = null;
    try { variants = mediaResponse.json(); } catch (error) {}
    if (!variants || !variants.length) return Response.error("Danh sách HLS RedTube rỗng");
    var tracks = [];
    for (var j = 0; j < variants.length; j++) {
        var variant = variants[j];
        if (!variant.videoUrl || (variant.format && variant.format !== "hls")) continue;
        var quality = parseInt(variant.quality || variant.height || "0", 10);
        tracks.push({
            title: "HLS " + (quality > 0 ? quality + "p" : "adaptive"),
            data: String(variant.videoUrl).replace(/\\\//g, "/"),
            rank: quality
        });
    }
    tracks.sort(function (a, b) { return b.rank - a.rank; });
    for (var k = 0; k < tracks.length; k++) delete tracks[k].rank;
    if (tracks.length === 0) return Response.error("Không có nguồn HLS RedTube khả dụng");
    return Response.success(tracks);
}
