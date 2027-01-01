load('config.js');
function execute(url) {
    url = normalizeUrl(url);
    let response = fetchDoc(url);
    if (!response) return Response.error("HTTP error");
    let doc = response.html();
    let name = cleanText(doc.title().split("小说全文")[0].split("_")[0].split("章节列表")[0].split("全文")[0]);
    if (!name || name.length > 80) name = cleanText(doc.select("h1").first().text());
    let bid = (url.match(/\/book\/(\d+)\//) || [])[1] || "";
    let cover = bid ? BASE_URL + "/img/" + bid + ".jpg" : "";
    let author = cleanText(doc.select("a[href*='/zuozhe/']").first().text() || doc.select("a[href*='/author/']").first().text());
    let desc = cleanText(doc.select("meta[name=description]").attr("content"));
    return Response.success({ name: name, cover: cover, author: author, description: desc, detail: author ? ("Tác giả: " + author) : "", host: BASE_URL, url: url, type: "chinese_novel", format: "novel", ongoing: true });
}
