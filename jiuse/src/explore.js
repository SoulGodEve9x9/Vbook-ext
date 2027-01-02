load('config.js');
// Fanqie-style discover page: editor shelf (real hot listing, inline items),
// ranking only where the site has a real rank route, genre chips and a
// latest grid. All inputs are real site routes parsed by search.js/config.
function moreList(name, input) {
    return { type: "list", name: name, script: "search.js", input: input };
}
function execute() {
    var sections = [];
    var items = [];
    try {
        var r = fetchListing("list:hot", 1);
        if (r && r.items) items = r.items.slice(0, 15);
    } catch (error) {}
    if (items.length) {
        sections.push({ id: "editor", title: "Biên tập đề cử", subtitle: "当前热播 · Đang được xem nhiều",
            type: "horizontal_list", shape: "movie", items: items,
            more: moreList("Biên tập đề cử", "list:hot") });
    } else {
        sections.push({ id: "editor", title: "Biên tập đề cử", subtitle: "当前热播 · Đang được xem nhiều",
            type: "horizontal_list", shape: "movie", script: "search.js", input: "list:hot",
            more: moreList("Biên tập đề cử", "list:hot") });
    }
    sections.push({ id: "ranking", title: "Bảng xếp hạng", subtitle: "当前热播 · Cửu Sắc",
        type: "ranking", shape: "movie", script: "search.js", input: "list:hot",
        more: moreList("Bảng xếp hạng", "list:hot") });
    sections.push({ id: "genres", title: "Thể loại", subtitle: "Chọn theo gu của bạn", type: "chip",
        items: [
            { name: "原创", action: moreList("原创", "原创") },
            { name: "国产", action: moreList("国产", "国产") },
            { name: "自拍", action: moreList("自拍", "自拍") },
            { name: "偷拍", action: moreList("偷拍", "偷拍") },
            { name: "人妻", action: moreList("人妻", "人妻") },
            { name: "学生", action: moreList("学生", "学生") },
            { name: "主播", action: moreList("主播", "主播") },
            { name: "合集", action: moreList("合集", "合集") }
        ] });
    sections.push({ id: "latest", title: "Cập nhật gần đây", subtitle: "最新视频 · Video mới nhất",
        type: "grid", shape: "movie", script: "search.js", input: "list:latest",
        more: moreList("Cập nhật gần đây", "list:latest") });
    return Response.success(sections);
}
