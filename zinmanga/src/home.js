function execute() {
    return Response.success([
        { title: "Mới cập nhật", input: "/manga", script: "search.js" },
        { title: "Thể loại", input: "/manga-genre/manhwa", script: "search.js" }
    ]);
}
