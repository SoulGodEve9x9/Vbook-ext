// Fanqie-style discover outline reusing this app's real home/genre inputs;
// section items load through the existing search.js listing. Login/config
// handling is untouched.
function moreList(name, input) { return { type: "list", name: name, script: "search.js", input: input }; }
function execute() {
    return Response.success([
        { id: "featured", title: "Biên tập đề cử", subtitle: "Romance · Truyện đề cử trên Inkitt", type: "horizontal_list", script: "search.js", input: "genre:romance", more: moreList("Romance", "genre:romance") },
        { id: "genres", title: "Thể loại", subtitle: "Chọn theo gu của bạn", type: "chip", items: [{ name: "Romance", action: moreList("Romance", "genre:romance") }, { name: "Fantasy", action: moreList("Fantasy", "genre:fantasy") }, { name: "Mystery", action: moreList("Mystery", "genre:mystery") }, { name: "Science Fiction", action: moreList("Science Fiction", "genre:scifi") }] },
        { id: "shelf-0", title: "Fantasy", subtitle: "Truyện thuộc mục Fantasy", type: "horizontal_list", script: "search.js", input: "genre:fantasy", more: moreList("Fantasy", "genre:fantasy") },
        { id: "shelf-1", title: "Mystery", subtitle: "Truyện thuộc mục Mystery", type: "horizontal_list", script: "search.js", input: "genre:mystery", more: moreList("Mystery", "genre:mystery") },
        { id: "shelf-2", title: "Science Fiction", subtitle: "Truyện thuộc mục Science Fiction", type: "grid", script: "search.js", input: "genre:scifi", more: moreList("Science Fiction", "genre:scifi") }
    ]);
}
