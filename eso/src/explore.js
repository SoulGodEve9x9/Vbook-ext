load('config.js');
// Fanqie-style discover page: editor shelf, ranking, genre chips,
// category shelves and a latest grid, all from this site's real
// home/genre inputs (search.js listing, enriched card metadata).
function moreList(name, input) {
    return { type: "list", name: name, script: "search.js", input: input };
}
function execute() {
    let sections = [];
    sections.push({ id: "editor", title: "Biên tập đề cử", subtitle: "Videos · Tuần này tinh tuyển", type: "horizontal_list", shape: "movie",
        script: "search.js", input: "/public/videos/?page={page}", more: moreList("Biên tập đề cử", "/public/videos/?page={page}") });
    sections.push({ id: "latest", title: "Cập nhật gần đây", subtitle: "Videos", type: "grid", shape: "movie",
        script: "search.js", input: "/public/videos/?page={page}", more: moreList("Cập nhật gần đây", "/public/videos/?page={page}") });
    return Response.success(sections);
}
