load("config.js");
function execute(url) {
    var m = url.match(/\/book\/(\d+)\//);
    if (!m) return null;
    var id = m[1];
    var data = [];
    var seen = {};
    var pages = 1;
    for (var page = 1; page <= pages; page++) {
        var response = fetch(BASE_URL + "/book/" + id + "/" + page + "/");
        if (!response.ok) break;
        var doc = response.html();
        if (page === 1) {
            var opts = doc.select("#list select option");
            if (opts.size() > 1) pages = opts.size();
        }
        doc.select("#content_1 a").forEach(function (e) {
            var href = e.attr("href");
            if (!href || seen[href]) return;
            seen[href] = 1;
            data.push({ name: e.text(), url: BASE_URL + href, host: BASE_URL });
        });
    }
    return Response.success(data);
}
