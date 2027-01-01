load('config.js');
// Fanqie-style discover page: editor shelf, ranking, genre chips,
// category shelves and a latest grid, all from this site's real
// home/genre inputs (search.js listing, enriched card metadata).
function moreList(name, input) {
    return { type: "list", name: name, script: "search.js", input: input };
}
function execute() {
    let sections = [];
    sections.push({ id: "editor", title: "Biên tập đề cử", subtitle: "Prelinger · Tuần này tinh tuyển", type: "horizontal_list", shape: "movie",
        script: "search.js", input: "prelinger", more: moreList("Biên tập đề cử", "prelinger") });
    sections.push({ id: "genres", title: "Thể loại", subtitle: "Chọn theo gu của bạn",
        type: "chip", items: [
            { name: "Prelinger", action: moreList("Prelinger", "prelinger") },
            { name: "Feature Films", action: moreList("Feature Films", "feature_films") },
            { name: "Animation", action: moreList("Animation", "animationandcartoons") }
        ] });
    sections.push({ id: "shelf0", title: "Feature Films", subtitle: "Internet Archive Movies", type: "horizontal_list", shape: "movie",
        script: "search.js", input: "feature_films", more: moreList("Feature Films", "feature_films") });
    sections.push({ id: "latest", title: "Cập nhật gần đây", subtitle: "Animation", type: "grid", shape: "movie",
        script: "search.js", input: "animationandcartoons", more: moreList("Cập nhật gần đây", "animationandcartoons") });
    return Response.success(sections);
}
