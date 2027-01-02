load('config.js');

function execute(url) {
    var id = videoId(url);
    if (!id) return Response.error("URL 糖心Vlog không hợp lệ");
    var name = "Video";
    try {
        var doc = getPage(BASE_URL + "/v/" + id + "/").html();
        name = clean(doc.select("h1").first().text()) || name;
    } catch (error) {}
    return Response.success([{name: name, url: BASE_URL + "/v/" + id + "/"}]);
}
