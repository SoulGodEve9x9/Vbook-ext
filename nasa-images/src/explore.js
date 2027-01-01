load('config.js');
// Fanqie-style discover page: editor shelf, ranking, genre chips,
// category shelves and a latest grid, all from this site's real
// home/genre inputs (search.js listing, enriched card metadata).
function moreList(name, input) {
    return { type: "list", name: name, script: "search.js", input: input };
}
function execute() {
    let sections = [];
    sections.push({ id: "editor", title: "Biên tập đề cử", subtitle: "Apollo · Tuần này tinh tuyển", type: "horizontal_list", shape: "movie",
        script: "search.js", input: "apollo", more: moreList("Biên tập đề cử", "apollo") });
    sections.push({ id: "genres", title: "Thể loại", subtitle: "Chọn theo gu của bạn",
        type: "chip", items: [
            { name: "Apollo", action: moreList("Apollo", "apollo") },
            { name: "Mars", action: moreList("Mars", "mars") },
            { name: "Earth", action: moreList("Earth", "earth") },
            { name: "ISS", action: moreList("ISS", "space station") }
        ] });
    sections.push({ id: "shelf0", title: "Mars", subtitle: "NASA Image and Video Library", type: "horizontal_list", shape: "movie",
        script: "search.js", input: "mars", more: moreList("Mars", "mars") });
    sections.push({ id: "shelf1", title: "Earth", subtitle: "NASA Image and Video Library", type: "horizontal_list", shape: "movie",
        script: "search.js", input: "earth", more: moreList("Earth", "earth") });
    sections.push({ id: "latest", title: "Cập nhật gần đây", subtitle: "ISS", type: "grid", shape: "movie",
        script: "search.js", input: "space station", more: moreList("Cập nhật gần đây", "space station") });
    return Response.success(sections);
}
