function execute() {
    return Response.success([
        { title: "Mới cập nhật", input: "/en/genre/comic", script: "search.js" },
        { title: "Thể loại", input: "/en/genre/comic", script: "search.js" }
    ]);
}
