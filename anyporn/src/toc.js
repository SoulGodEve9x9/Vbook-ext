load('config.js');

function execute(url) {
    var name = "Video";
    try {
        var og = getDoc(url).select('meta[property="og:title"]').first();
        if (og) name = clean(og.attr("content")).replace(/\s*-\s*PORNDROIDS\.COM\s*$/i, "") || name;
    } catch (error) {}
    return Response.success([{name: name, url: url}]);
}
