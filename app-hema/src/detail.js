load('config.js');
function execute(url) {
    let pp = dramaData(url);
    if (!pp || !pp.bookInfoVo) return Response.error("Không tải được chi tiết phim");
    let b = pp.bookInfoVo;
    let freeCount = 0, vipStream = 0, vipLocked = 0;
    (pp.chapterList || []).forEach(function (c) {
        if (String(c.isCharge) === "0") freeCount++;
        else if (c.chapterVideoVo && c.chapterVideoVo.mp4) vipStream++;
        else vipLocked++;
    });
    let genres = (b.bookTypeThree || []).map(function (g) {
        return { title: g.name, input: String(g.id), script: "genre.js" };
    });
    let cast = [b.actor, b.actress].filter(function (x) { return x; }).join(" / ");
    let parts = [];
    if (statusLabel(b)) parts.push(statusLabel(b));
    if (b.totalChapterNum) parts.push(b.totalChapterNum + " tập");
    parts.push(freeCount + " tập free");
    if (b.followCount) parts.push(b.followCount + " theo dõi");
    if (genres.length) parts.push(genres.map(function (g) { return g.title; }).join(" / "));
    if (cast) parts.push("Diễn viên: " + cast);
    parts.push(hasAuth()
        ? "đã cấu hình cookie/token: " + vipStream + " tập VIP có stream, " + vipLocked + " tập VIP còn khoá"
        : "guest: tập VIP/trả phí không liệt kê, dán cookie/token VIP trong cấu hình để hiện");
    return Response.success({
        name: b.bookName || "",
        cover: b.coverWap || "",
        author: cast,
        description: b.introduction || "",
        detail: parts.join(" · "),
        url: BASE + "/drama/" + b.bookId,
        type: "video",
        format: "short",
        ongoing: b.statusDesc !== "完本",
        genres: genres,
        suggests: [{ title: "Có thể bạn thích", input: BASE + "/drama/" + b.bookId, script: "similar.js" }],
        host: BASE
    });
}
