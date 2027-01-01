load('config.js');
// Fanqie-style audio discover page: featured LibriVox audiobooks (author and
// total time on each item), author chips and a latest grid.
function moreList(name, input) { return { type: "list", name: name, script: "search.js", input: input }; }
function execute() {
    let data = fetchJson(API + "&limit=12");
    if (!data || !data.books) return Response.error("Không tải được LibriVox");
    let authors = [["Mới nhất", "/latest"], ["Jane Austen", "author:austen"],
        ["Charles Dickens", "author:dickens"], ["Mark Twain", "author:twain"],
        ["Arthur Conan Doyle", "author:doyle"]];
    return Response.success([
        { id: "featured", title: "Biên tập đề cử", subtitle: "Sách nói LibriVox · Tác giả và thời lượng trên từng mục",
            type: "horizontal_list", items: bookItems(data.books || []), more: moreList("Mới nhất", "/latest") },
        { id: "authors", title: "Tác giả", subtitle: "Nghe theo tác giả kinh điển", type: "chip",
            items: authors.map(function (a) { return { name: a[0], action: moreList(a[0], a[1]) }; }) },
        { id: "latest", title: "Cập nhật gần đây", subtitle: "Sách nói mới nhất trên LibriVox",
            type: "grid", script: "search.js", input: "/latest", more: moreList("Cập nhật gần đây", "/latest") }
    ]);
}
