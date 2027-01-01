load('config.js');
function execute(url) {
    url = normalizeUrl(url);
    let response = fetch(url);
    if (!response.ok) return Response.error("HTTP " + response.status);
    let doc = response.html();
    let title = doc.select("h1").first().text() || doc.select("meta[property='og:title']").attr("content");
    let cover = doc.select("meta[property='og:image']").attr("content");
    let selectors = [".fck_detail", ".detail-content", ".singular-content", ".knc-content",
        ".content-detail", ".article-content", ".detail__content", "article", ".main-content"];
    let content = "";
    for (let i = 0; i < selectors.length; i++) {
        let el = doc.select(selectors[i]).first();
        if (el.text().length > 500) { content = el.html(); break; }
    }
    if (!content) {
        let paras = [];
        doc.select("p").forEach(function (p) {
            if (p.text().length > 40) paras.push("<p>" + p.html() + "</p>");
        });
        content = paras.join("");
    }
    if (stripTags(content).length < 200) return Response.error("Không lấy được nội dung bài viết");
    return Response.success({
        name: title, cover: absUrl(cover), source_name: "''' + name + '''",
        time: doc.select("meta[property='article:published_time']").attr("content"),
        tags: doc.select("a[href*='/tag/'], a[href*='tu-khoa']").map(function (a) { return a.text(); }),
        content: cleanHtml(content), content_format: "html"
    });
}
