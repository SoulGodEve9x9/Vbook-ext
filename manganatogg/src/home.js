function execute() {
    return Response.success([
        { title: "Mới cập nhật", input: "/manga-list/latest-manga", script: "search.js" },
        { title: "Thể loại", input: "/genre/action", script: "search.js" }
    ]);
}
