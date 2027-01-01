function execute() {
    return Response.success([
        { title: "Mới cập nhật", input: "/en", script: "search.js" },
        { title: "Thể loại", input: "/en/genres", script: "search.js" }
    ]);
}
