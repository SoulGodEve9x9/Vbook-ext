load('config.js');
// Fanqie-style discover page: sections with title/subtitle, big short-drama
// covers, genre tag + episode/score/heat meta on every item (parseCards).
function moreList(name, input) {
    return { type: "list", name: name, script: "search.js", input: input };
}
function execute() {
    let response = fetchPage(BASE_URL + "/");
    if (!response.ok) return Response.error("HTTP " + response.status);
    let doc = response.html();
    let byHeading = {};
    doc.select("section").forEach(function (sec) {
        let heading = sec.select("h2").text().trim();
        if (heading && !byHeading[heading]) byHeading[heading] = parseCards(sec);
    });
    let sections = [];
    function hotSection(heading, title, subtitle, rankPath) {
        let items = byHeading[heading] || [];
        if (!items.length) return;
        sections.push({ id: rankPath, title: title, subtitle: subtitle, type: "horizontal_list",
            shape: "short", items: items, more: moreList(title, rankPath + "?page={page}") });
    }
    hotSection("热播短剧", "Biên tập đề cử", "热播短剧 · Tuần này tinh tuyển", "/rank/hot-drama");
    sections.push({ id: "ranking", title: "Bảng xếp hạng", subtitle: "红果热播榜 · Nhiệt độ, điểm và diễn viên",
        type: "ranking", shape: "short", script: "search.js", input: "/rank/hot-drama?page={page}",
        more: moreList("Bảng xếp hạng", "/rank/hot-drama?page={page}") });
    let chips = [["真人剧", "/category/real-drama"], ["漫剧", "/category/comic-drama"], ["AI剧", "/category/ai-drama"],
        ["爱情", "/category/real-drama/romance"], ["都市", "/category/real-drama/urban"],
        ["玄幻", "/category/comic-drama/fantasy"], ["古装", "/category/real-drama/costume"],
        ["悬疑", "/category/real-drama/suspense"], ["逆袭", "/category/real-drama/comeback"],
        ["家庭", "/category/real-drama/family"], ["奇幻", "/category/comic-drama/wonder"],
        ["科幻", "/category/ai-drama/sci-fi"]];
    sections.push({ id: "genres", title: "Thể loại", subtitle: "Chọn theo gu của bạn", type: "chip",
        items: chips.map(function (c) {
            return { name: c[0], action: moreList(c[0], c[1] + "?page={page}") };
        }) });
    hotSection("热播真人剧", "Phim người thật đang hot", "热播真人剧", "/rank/hot-real-drama");
    hotSection("热播漫剧", "Mạn kịch đang hot", "热播漫剧", "/rank/hot-comic-drama");
    hotSection("热播AI剧", "Phim AI đang hot", "热播AI剧", "/rank/hot-ai-drama");
    sections.push({ id: "latest", title: "Cập nhật gần đây", subtitle: "真人剧 mới nhất trên Hồng Quả",
        type: "grid", shape: "short", script: "search.js", input: "/category/real-drama?page={page}",
        more: moreList("Cập nhật gần đây", "/category/real-drama?page={page}") });
    return Response.success(sections);
}
