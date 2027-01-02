load('config.js');

function execute(url) {
    url = bookUrl(url);
    var doc = fetchGbk(url, SITE + "/");
    if (!doc) return Response.error("Không tải được mục lục haitangwx");
    var nodes = doc.select(".chapterlist > ul > li");
    var raw = [];
    for (var i = 0; i < nodes.length; i++) {
        var node = nodes.get(i);
        var title = clean(node.text());
        if (!title) continue;
        var a = node.select("a").first();
        var href = a ? absUrl(a.attr("href"), url) : "";
        if (href && !/\/\d+\.html$/.test(href)) href = "";
        raw.push({name: title, url: href});
    }
    var chapters = [];
    var seen = {};
    var lastId = 0;
    for (var j = 0; j < raw.length; j++) {
        var item = raw[j];
        var chapterUrl = item.url;
        if (chapterUrl) {
            var match = chapterUrl.match(/\/(\d+)\.html$/);
            if (match) lastId = parseInt(match[1], 10);
        } else if (lastId > 0) {
            lastId += 1;
            chapterUrl = url + lastId + ".html";
        } else {
            var nextId = 0;
            var gap = 0;
            for (var k = j + 1; k < raw.length; k++) {
                if (raw[k].url) {
                    var nextMatch = raw[k].url.match(/\/(\d+)\.html$/);
                    if (nextMatch) {
                        nextId = parseInt(nextMatch[1], 10);
                        gap = k - j;
                        break;
                    }
                }
            }
            if (!nextId) continue;
            lastId = nextId - gap;
            chapterUrl = url + lastId + ".html";
        }
        if (!chapterUrl || seen[chapterUrl]) continue;
        seen[chapterUrl] = true;
        chapters.push({
            name: item.name,
            url: chapterUrl,
            description: "",
            lock: false,
            pay: false
        });
    }
    if (chapters.length === 0) return Response.error("Mục lục haitangwx rỗng");
    return Response.success(chapters);
}
