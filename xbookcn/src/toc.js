load('config.js');

function execute(url) {
    var name = "Truyện ngắn";
    try {
        var title = getPage(url).select(".post-title").first();
        if (title) name = clean(title.text()) || name;
    } catch (error) {}
    return Response.success([{name: name, url: url}]);
}
