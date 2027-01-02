load('config.js');
// Genre tabs parsed live from the site's real category index; static
// verified routes are the fallback when the index cannot be loaded.
function execute() {
    var genres = [];
    try {
        var doc = getPage(BASE_URL + "/");
        if (doc) {
            var seen = {};
            var anchors = doc.select("a[href]");
            for (var i = 0; i < anchors.length && genres.length < 80; i++) {
                var a = anchors.get(i);
                var href = String(a.attr("href") || "");
                var title = clean(a.text());
                
                var m = href.match(/\/search\/label\/([^?#]+)$/);
                if (!m) continue;
                try { title = decodeURIComponent(m[1]); } catch (e) { title = m[1]; }
                var input = "/search/label/" + m[1] + "?max-results=20";
                if (!title || title.length > 40 || seen[input]) continue;
                seen[input] = true;
                genres.push({ title: title, input: input, script: "search.js" });
            }
        }
    } catch (error) {}
    if (genres.length < 5) {
        return Response.success([
        { title: "精选作品", input: "/search/label/%E7%B2%BE%E9%80%89%E4%BD%9C%E5%93%81?max-results=20", script: "search.js" },
        { title: "现代情色", input: "/search/label/%E7%8E%B0%E4%BB%A3%E6%83%85%E8%89%B2?max-results=20", script: "search.js" },
        { title: "日本情色", input: "/search/label/%E6%97%A5%E6%9C%AC%E6%83%85%E8%89%B2?max-results=20", script: "search.js" },
        { title: "西洋情色", input: "/search/label/%E8%A5%BF%E6%B4%8B%E6%83%85%E8%89%B2?max-results=20", script: "search.js" },
        { title: "武侠情色", input: "/search/label/%E6%AD%A6%E4%BE%A0%E6%83%85%E8%89%B2?max-results=20", script: "search.js" },
        { title: "奇幻科幻", input: "/search/label/%E5%A5%87%E5%B9%BB%E7%A7%91%E5%B9%BB?max-results=20", script: "search.js" },
        { title: "都市生活", input: "/search/label/%E9%83%BD%E5%B8%82%E7%94%9F%E6%B4%BB?max-results=20", script: "search.js" },
        { title: "古典情色", input: "/search/label/%E5%8F%A4%E5%85%B8%E6%83%85%E8%89%B2?max-results=20", script: "search.js" },
        { title: "历史情色", input: "/search/label/%E5%8E%86%E5%8F%B2%E6%83%85%E8%89%B2?max-results=20", script: "search.js" },
        { title: "教师学生", input: "/search/label/%E6%95%99%E5%B8%88%E5%AD%A6%E7%94%9F?max-results=20", script: "search.js" }
        ]);
    }
    return Response.success(genres);
}
