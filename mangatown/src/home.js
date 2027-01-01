function execute() {
    return Response.success([
        { title: "Mới cập nhật", input: "/hot/", script: "search.js" },
        { title: "Thể loại", input: "/manga_lists/", script: "search.js" }
    ]);
}
