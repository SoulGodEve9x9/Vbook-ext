load('config.js');
function execute(url) {
    url = normalizeUrl(url);
    let response = fetchDoc(url);
    if (!response) return Response.error("HTTP error");
    let doc = response.html();
    let name = cleanText(doc.select("h1.name").text() || doc.select("h1").first().text());
    if (!name) name = cleanText(doc.title().split("_")[0].split("-")[0]);
    let cover = doc.select(".cover img").attr("data-src") || doc.select(".cover img").attr("src") || doc.select(".image img").attr("src") || doc.select("img.img-thumbnail").attr("src") || doc.select("img.thumbnail").first().attr("src") || "";
    if (cover.indexOf("nocover") !== -1) cover = "";
    let author = cleanText(doc.select("a[href*='/author/']").first().text() || doc.select("a[href*='/zuozhe/']").first().text());
    let desc = cleanText(doc.select("#bookIntro").text() || doc.select(".intro").first().text() || doc.select("meta[name=description]").attr("content"));
    desc = desc.replace(/^小说简介：/, "");
    let bodyText = doc.select("body").text();
    return Response.success({
        name: name, cover: absUrl(cover), author: author, description: desc,
        detail: author ? ("Tác giả: " + author) : "", host: BASE_URL, url: url,
        type: "chinese_novel", format: "novel", ongoing: bodyText.indexOf("连载") !== -1
    });
}
