load('config.js');

function execute(url) {
    url = normalizeUrl(url);
    var doc = fetchDoc(url, BASE_URL + "/");
    if (!doc) return Response.error("Không tải được trang video Eporner");
    var name = metaContent(doc, "og:title").replace(/\s*-\s*EPORNER\s*$/i, "");
    if (!name) name = "Video";
    return Response.success([{name: name, url: url}]);
}
