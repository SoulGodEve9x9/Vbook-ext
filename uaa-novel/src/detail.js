load('config.js');
function execute(url) {
    let id = novelIdOf(url);
    if (!id) return Response.error("Link truyện không hợp lệ");
    let res = apiGet("/novel/app/novel/intro?id=" + id);
    if (!res || !res.json.model) return Response.error(LOGIN_ERROR);
    let m = res.json.model;
    let detail = [];
    if (m.categories) detail.push("Thể loại: " + m.categories);
    if (m.tags) detail.push("Tags: " + m.tags);
    if (m.chapterCount) detail.push("Số chương: " + m.chapterCount);
    if (m.wordCountFormat) detail.push("Số chữ: " + m.wordCountFormat);
    if (m.score) detail.push("Điểm: " + m.score);
    return Response.success({
        name: m.title || ("Truyện " + id),
        cover: m.coverUrl || "",
        author: m.authors || "",
        description: m.brief || "",
        detail: detail.join("<br>"),
        ongoing: String(m.finished) !== "1",
        host: BASE_URL
    });
}
