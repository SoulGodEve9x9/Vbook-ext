load('config.js');
load('crypto.js');

function execute(url) {
    var id = videoId(url);
    if (!id) return Response.error("URL video 九色 không hợp lệ");
    var title = "Video";
    try {
        var data = apiGet("/az/video/view?id=" + id);
        if (data && data.title) title = clean(data.title);
    } catch (error) {}
    return Response.success([{name: title, url: canonical(id)}]);
}
