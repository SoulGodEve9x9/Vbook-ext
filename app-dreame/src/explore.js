// Fanqie-style discover outline reusing this app's real home/genre inputs;
// section items load through the existing search.js listing. Login/config
// handling is untouched.
function moreList(name, input) { return { type: "list", name: name, script: "search.js", input: input }; }
function execute() {
    return Response.success([
        { id: "featured", title: "Biên tập đề cử", subtitle: "Romance · Truyện đề cử trên Dreame", type: "horizontal_list", script: "search.js", input: "/all-genres/17-romance.html", more: moreList("Romance", "/all-genres/17-romance.html") },
        { id: "genres", title: "Thể loại", subtitle: "Chọn theo gu của bạn", type: "chip", items: [{ name: "Romance", action: moreList("Romance", "/all-genres/17-romance.html") }, { name: "Fantasy", action: moreList("Fantasy", "/all-genres/1-fantasy.html") }, { name: "Paranormal", action: moreList("Paranormal", "/all-genres/14-paranormal.html") }, { name: "YA/Teen", action: moreList("YA/Teen", "/all-genres/8-ya-teenfiction.html") }] },
        { id: "ranking", title: "Bảng xếp hạng", subtitle: "Ranking · Xếp hạng trên Dreame", type: "ranking", script: "search.js", input: "/ranking", more: moreList("Ranking", "/ranking") },
        { id: "shelf-0", title: "Fantasy", subtitle: "Truyện thuộc mục Fantasy", type: "horizontal_list", script: "search.js", input: "/all-genres/1-fantasy.html", more: moreList("Fantasy", "/all-genres/1-fantasy.html") },
        { id: "shelf-1", title: "Paranormal", subtitle: "Truyện thuộc mục Paranormal", type: "grid", script: "search.js", input: "/all-genres/14-paranormal.html", more: moreList("Paranormal", "/all-genres/14-paranormal.html") }
    ]);
}
