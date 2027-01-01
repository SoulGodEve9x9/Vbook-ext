function execute() {
    return Response.success([
        { title: "Mới cập nhật", input: "/web", script: "search.js" },
        { title: "Thể loại", input: "/web/magazineCategory/webOnly", script: "search.js" }
    ]);
}
