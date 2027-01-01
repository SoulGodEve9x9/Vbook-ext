load('config.js');
// Fanqie-style discover page: editor shelf, ranking, genre chips,
// category shelves and a latest grid, all from this site's real
// home/genre inputs (search.js listing, enriched card metadata).
function moreList(name, input) {
    return { type: "list", name: name, script: "search.js", input: input };
}
function execute() {
    let sections = [];
    sections.push({ id: "editor", title: "Biên tập đề cử", subtitle: "Trang chủ · Tuần này tinh tuyển", type: "horizontal_list", shape: "short",
        script: "search.js", input: "/", more: moreList("Biên tập đề cử", "/") });
    sections.push({ id: "shelf0", title: "Hành động", subtitle: "Bilu TV Online", type: "horizontal_list", shape: "short",
        script: "search.js", input: "/the-loai/hanh-dong", more: moreList("Hành động", "/the-loai/hanh-dong") });
    sections.push({ id: "latest", title: "Cập nhật gần đây", subtitle: "Trang chủ", type: "grid", shape: "short",
        script: "search.js", input: "/", more: moreList("Cập nhật gần đây", "/") });
    return Response.success(sections);
}
