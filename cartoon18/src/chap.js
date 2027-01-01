function execute(url) {
    var doc = fetch(url).html();
    var el = doc.select(".gallary a img");
    if (el.size() === 0) el = doc.select("#lightgallery a img");
    var data = [];
    for (var i = 0; i < el.size(); i++) {
        var e = el.get(i);
        var src = e.attr("data-src") || e.attr("src");
        if (src) data.push(src);
    }
    return Response.success(data);
}
