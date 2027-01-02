load('config.js');

function execute(url) {
    var id = videoId(url);
    if (!id) return Response.error("URL DrTuber không hợp lệ");
    var name = "Video";
    try { name = clean(playerConfig(id).title) || name; } catch (error) {}
    return Response.success([{name: name, url: url}]);
}
