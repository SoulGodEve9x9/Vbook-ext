function execute(url) {
    var response = fetch(url);
    if (response.ok) {
        var doc = response.html();
        var parts = [];
        doc.select("#content > p").forEach(function (p) {
            var t = p.text().replace(/book18\.org/g, "").trim();
            if (t) parts.push(t);
        });
        return Response.success(parts.join("<br><br>"));
    }
    return null;
}
