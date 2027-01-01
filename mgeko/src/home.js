function execute() {
    return Response.success([
        { title: "Mới cập nhật", input: "/jumbo/manga/", script: "search.js" },
        { title: "Thể loại", input: "/browse-comics/", script: "search.js" }
    ]);
}
