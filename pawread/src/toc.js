load('config.js');
function execute(url) {
    url = normalizeUrl(url);
    let response = fetch(url); if (!response.ok) return Response.error("HTTP " + response.status); let doc = response.html();
    let chapters = [];
    doc.select(".item-box").forEach(function (el) {
        let m = (el.attr("onclick") || "").match(/goC\('(\d+)'\)/);
        let name = cleanText(el.select(".c_title").text());
        if (m && name) chapters.push({ name: name, url: url.replace(/\/+$/, "") + "/" + m[1] + ".html", description: "", lock: false, pay: false });
    });
    return Response.success(chapters);
}
