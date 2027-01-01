
load('config.js');
function execute(url) {
    url = normalizeUrl(url);
    let response = fetchDoc(url);
    if (!response) return Response.error("HTTP error");
    let doc = response.html();
    let name = cleanText(doc.select("h1.jm-dt-title, h1").first().text());
    if (!name) name = cleanText(doc.title().split("|")[0].split("-")[0].split("_")[0]);
    let desc = cleanText(doc.select(".jm-dt-desc__p").first().text()) || cleanText(doc.select("meta[name=description]").attr("content"));
    let cover = doc.select("meta[property='og:image']").attr("content") || "";
    cover = cover.replace(/\.bnc($|\?)/, ".jpg$1"); if (cover.indexOf("nophoto") !== -1) cover = "";
    let author = cleanText(doc.select("a[href*='/author/']").first().text());
    return Response.success({ name: name, cover: absUrl(cover), author: author, description: desc, detail: author ? ("Tác giả: " + author) : "", host: BASE_URL, url: url, type: "chinese_novel", format: "novel", ongoing: true });
}
