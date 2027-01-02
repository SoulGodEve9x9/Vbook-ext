load('config.js');

function execute(url) {
    var id = videoId(url);
    if (!id) return Response.error("URL DrTuber không hợp lệ");
    try {
        var data = playerConfig(id);
        var files = data.files || {};
        var order = ["4k", "hq", "lq"], labels = {"4k": "2160p", "hq": "720p", "lq": "320p"};
        var tracks = [];
        for (var i = 0; i < order.length; i++) {
            var key = order[i], stream = files[key];
            if (!stream || !/^https?:\/\//i.test(stream)) continue;
            tracks.push({title: "MP4 " + labels[key], data: stream});
        }
        if (!tracks.length) return Response.error("Video DrTuber không có nguồn MP4 khả dụng");
        return Response.success(tracks);
    } catch (error) {
        return Response.error("Lỗi DrTuber: " + String(error));
    }
}
