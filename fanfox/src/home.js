function execute() {
    return Response.success([
        { title: "Mới cập nhật", input: "/directory/", script: "search.js" },
        { title: "Thể loại", input: "/directory/", script: "search.js" }
    ]);
}
