load('config.js');

function execute(url) {
    var name = "Video";
    try {
        var node = getDoc(url).select(".title-video").first();
        if (node) name = clean(node.text()) || name;
    } catch (error) {}
    return Response.success([{name: name, url: url}]);
}
