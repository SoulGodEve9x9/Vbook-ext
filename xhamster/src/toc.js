load('config.js');

function execute(url) {
    var name = "Video";
    try {
        var heading = getResponse(url).html().select("h1").first();
        if (heading) name = clean(heading.text()) || name;
    } catch (error) {}
    return Response.success([{name: name, url: url}]);
}
