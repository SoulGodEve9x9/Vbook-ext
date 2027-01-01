
load('config.js');
function execute(url) {
    url = normalizeUrl(url);
    let response = fetchDoc(url);
    if (!response) return Response.error("HTTP error");
    let doc = response.html();
    let name = cleanText(doc.title().split("-")[0].split("|")[0]);
    if (!name || name.length > 100) name = cleanText(doc.select("h1").first().text());
    let desc = cleanText(doc.select(".main-content").first().text()) || cleanText(doc.select("meta[name=description]").attr("content"));
    let cover = doc.select("meta[property='og:image']").attr("content") || "";
    if (cover.indexOf(".bnc") !== -1 || cover.indexOf("nophoto") !== -1) cover = ""; if (!cover) cover = BASE_URL + "/assets/logo.png";
    let author = cleanText(doc.select("a[href*='/author/']").first().text());
    return Response.success({ name: name, cover: absUrl(cover), author: author, description: desc, detail: author ? ("Tác giả: " + author) : "", host: BASE_URL, url: url, type: "chinese_novel", format: "novel", ongoing: true });
}
