function execute() {
    return Response.success([
        { title: "Mới cập nhật", input: "/latest", script: "search.js" },
        { title: "Thể loại", input: "/genre/manhwa", script: "search.js" }
    ]);
}
