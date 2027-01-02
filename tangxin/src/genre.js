load('config.js');
// Genre tabs parsed live from the site's real category index; static
// verified routes are the fallback when the index cannot be loaded.
function execute() {
    var genres = [];
    try {
        var doc = getPage(BASE_URL + "/tag/").html();
        if (doc) {
            var seen = {};
            var anchors = doc.select("a[href]");
            for (var i = 0; i < anchors.length && genres.length < 80; i++) {
                var a = anchors.get(i);
                var href = String(a.attr("href") || "");
                var title = clean(a.text());
                
                var m = href.match(/^\/tag\/([^\/]+)\/$/);
                if (!m) continue;
                try { title = decodeURIComponent(m[1]); } catch (e) { title = m[1]; }
                var input = href + "{page1}/";
                if (!title || title.length > 40 || seen[input]) continue;
                seen[input] = true;
                genres.push({ title: title, input: input, script: "search.js" });
            }
        }
    } catch (error) {}
    if (genres.length < 5) {
        return Response.success([
        { title: "原创", input: "/tag/%E5%8E%9F%E5%88%9B/{page1}/", script: "search.js" },
        { title: "丝袜", input: "/tag/%E4%B8%9D%E8%A2%9C/{page1}/", script: "search.js" },
        { title: "巨乳", input: "/tag/%E5%B7%A8%E4%B9%B3/{page1}/", script: "search.js" },
        { title: "后入", input: "/tag/%E5%90%8E%E5%85%A5/{page1}/", script: "search.js" },
        { title: "自慰", input: "/tag/%E8%87%AA%E6%85%B0/{page1}/", script: "search.js" },
        { title: "高潮", input: "/tag/%E9%AB%98%E6%BD%AE/{page1}/", script: "search.js" },
        { title: "口交", input: "/tag/%E5%8F%A3%E4%BA%A4/{page1}/", script: "search.js" },
        { title: "反差", input: "/tag/%E5%8F%8D%E5%B7%AE/{page1}/", script: "search.js" },
        { title: "高清无码", input: "/tag/%E9%AB%98%E6%B8%85%E6%97%A0%E7%A0%81/{page1}/", script: "search.js" },
        { title: "调教", input: "/tag/%E8%B0%83%E6%95%99/{page1}/", script: "search.js" }
        ]);
    }
    return Response.success(genres);
}
