function execute() {
    return Response.success([
        { title: "Mới cập nhật", input: "/mangas/new", script: "search.js" },
        { title: "Thể loại", input: "/mangas/new", script: "search.js" }
    ]);
}
