load('config.js');
function execute(url) {
    url = normalizeUrl(url);
    let response = fetch(url);
    if (!response.ok) return Response.error("HTTP " + response.status);
    let doc = response.html();
    let title = cleanName(doc.select("h1").first().text());
    if (!title || /^(导览|阅读全文|全文)$/.test(title)) title = cleanName(doc.title());
    title = title.replace(/[_\-]\s*[^_\-]{2,30}$/, function (m) { return title.length - m.length > 6 ? "" : m; });
    let lead = cleanText(doc.select(".ep-lead").first().text()).split("类型：")[0];
    let meta = cleanText(doc.select(".ep-meta").first().text()).split("在时空柱")[0];
    let content = pickContent(doc);
    // Event pages are short (~400 chars): prepend the real lead summary and
    // meta line (type/people/place/topic), drop prev/next navigation tail.
    let navIdx = content.indexOf("上一件");
    if (navIdx > 200) content = content.substring(0, content.lastIndexOf("<", navIdx));
    let head = "";
    if (lead) head += "<p>" + lead + "</p>";
    if (meta) head += "<p>" + meta + "</p>";
    if (head) content = head + content;
    if (!content || content.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").length < 50) {
        return Response.error("Không lấy được nội dung bài");
    }
    return Response.success(content, title);
}
