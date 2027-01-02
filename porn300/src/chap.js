load('config.js');

function execute(url) {
    try {
        var response = getResponse(url), html = response.text(), doc = response.html();
        var video = doc.select("#video-link[data-video]").first();
        var stream = video ? String(video.attr("data-video") || "").replace(/&amp;/g, "&") : "";
        if (!/^https?:\/\/cdnst\d+\.porn300\.com\/videos\/[^"\s]+\.mp4\?secure=/i.test(stream)) {
            var match = html.match(/data-video="(https:\/\/cdnst\d+\.porn300\.com\/videos\/[^"]+\.mp4\?[^"]+)"/i);
            stream = match ? match[1].replace(/&amp;/g, "&") : "";
        }
        if (!stream) return Response.error("Không đọc được nguồn MP4 Porn300");
        return Response.success([{title: "MP4 gốc", data: stream}]);
    } catch (error) {
        return Response.error("Lỗi Porn300: " + String(error));
    }
}
