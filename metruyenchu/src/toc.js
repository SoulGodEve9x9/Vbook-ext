function execute(url) {
    var response = fetch(url);
    if (!response.ok) return null;
    var doc = response.html();
    var data = [];
    var seen = {};
    function collect(root) {
        root.select("#chapter-list a").forEach(function (e) {
            var href = e.attr("href");
            if (!href || seen[href]) return;
            seen[href] = 1;
            data.push({ name: e.text(), url: href.indexOf("http") === 0 ? href : "https://metruyenchu.com.vn" + href, host: "https://metruyenchu.com.vn" });
        });
    }
    collect(doc);
    // Site phan trang TOC qua /get/listchap/<slug>?page=N (100 chuong/trang);
    // endpoint nay dang tra 500 tu cloud (2027-01-01) nen loi thi dung o chuong da co trong HTML.
    if (data.length >= 100) {
        var slug = url.replace(/\/+$/, "").split("/").pop();
        for (var page = 2; page <= 30; page++) {
            var r = fetch("https://metruyenchu.com.vn/get/listchap/" + slug + "?page=" + page);
            if (!r.ok) break;
            var before = data.length;
            var html = r.text();
            try { var j = JSON.parse(html); if (j && j.data) html = j.data; } catch (err) {}
            var re = /href=['"]([^'"]+\/chuong-[^'"]+)['"][^>]*>([^<]+)</g;
            var m;
            while ((m = re.exec(html)) !== null) {
                if (!seen[m[1]]) { seen[m[1]] = 1; data.push({ name: m[2], url: "https://metruyenchu.com.vn" + m[1], host: "https://metruyenchu.com.vn" }); }
            }
            if (data.length === before) break;
        }
    }
    return Response.success(data);
}
