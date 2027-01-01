load("config.js");
function execute(url, page) {
    if (!page) page = "1";
    var path = url;
    if (path.indexOf("http") === 0) path = path.replace(/^https?:\/\/[^/]+/, "");
    var response = fetch(BASE_URL + path + page + "/");
    if (response.ok) {
        var doc = response.html();
        var data = [];
        var seen = {};
        doc.select(".s2 a").forEach(function (a) {
            var href = a.attr("href");
            var name = a.text();
            if (!href || !name || seen[href]) return;
            seen[href] = 1;
            var m = href.match(/\/book\/(\d+)\//);
            data.push({ name: name, link: BASE_URL + href, cover: m ? BASE_URL + "/img/" + m[1] + ".jpg" : "", host: BASE_URL });
        });
        return Response.success(data, (parseInt(page) + 1).toString());
    }
    return null;
}
