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
        { title: "少年阿宾", input: "/search/label/%E5%B0%91%E5%B9%B4%E9%98%BF%E5%AE%BE?max-results=20", script: "search.js" },
        { title: "姐夫的荣耀", input: "/search/label/%E5%A7%90%E5%A4%AB%E7%9A%84%E8%8D%A3%E8%80%80?max-results=20", script: "search.js" },
        { title: "朱颜血", input: "/search/label/%E6%9C%B1%E9%A2%9C%E8%A1%80?max-results=20", script: "search.js" },
        { title: "锁情咒", input: "/search/label/%E9%94%81%E6%83%85%E5%92%92?max-results=20", script: "search.js" },
        { title: "都市偷香贼", input: "/search/label/%E9%83%BD%E5%B8%82%E5%81%B7%E9%A6%99%E8%B4%BC?max-results=20", script: "search.js" },
        { title: "小村春色", input: "/search/label/%E5%B0%8F%E6%9D%91%E6%98%A5%E8%89%B2?max-results=20", script: "search.js" },
        { title: "小镇情欲", input: "/search/label/%E5%B0%8F%E9%95%87%E6%83%85%E6%AC%B2?max-results=20", script: "search.js" },
        { title: "梦中女孩", input: "/search/label/%E6%A2%A6%E4%B8%AD%E5%A5%B3%E5%AD%A9?max-results=20", script: "search.js" },
        { title: "白领丽人", input: "/search/label/%E7%99%BD%E9%A2%86%E4%B8%BD%E4%BA%BA?max-results=20", script: "search.js" },
        { title: "绝色肉欲", input: "/search/label/%E7%BB%9D%E8%89%B2%E8%82%89%E6%AC%B2?max-results=20", script: "search.js" }
        ]);
    }
    return Response.success(genres);
}
