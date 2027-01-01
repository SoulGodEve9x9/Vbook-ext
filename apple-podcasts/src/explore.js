load('config.js');
// Fanqie-style podcast discover page: featured shows (artist and genre on
// each item), genre chips and category shelves from the real genre inputs.
function moreList(name, input) { return { type: "list", name: name, script: "search.js", input: input }; }
function execute() {
    let d = fetchJson(API + "/search?term=podcast&media=podcast&limit=20&country=US");
    if (!d || !d.results) return Response.error("Không tải được Apple Podcasts");
    let genres = [["Lịch sử", "history"], ["Tin tức", "news"], ["Hài", "comedy"],
        ["Công nghệ", "technology"], ["True Crime", "true crime"]];
    return Response.success([
        { id: "featured", title: "Biên tập đề cử", subtitle: "Podcast trên Apple Podcasts · Tác giả và thể loại trên từng mục",
            type: "horizontal_list", shape: "square", items: showItems(d.results || []),
            more: moreList("Lịch sử", "history") },
        { id: "genres", title: "Thể loại", subtitle: "Chọn theo chủ đề bạn quan tâm", type: "chip",
            items: genres.map(function (g) { return { name: g[0], action: moreList(g[0], g[1]) }; }) },
        { id: "history", title: "Lịch sử", subtitle: "Podcast lịch sử", type: "horizontal_list", shape: "square",
            script: "search.js", input: "history", more: moreList("Lịch sử", "history") },
        { id: "news", title: "Tin tức", subtitle: "Podcast tin tức mới nhất", type: "grid", shape: "square",
            script: "search.js", input: "news", more: moreList("Tin tức", "news") }
    ]);
}
