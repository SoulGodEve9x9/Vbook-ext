function execute() {
    return Response.success([
        { title: "Mới cập nhật", input: "/manhua-list/", script: "search.js" },
        { title: "Thể loại", input: "/manhua-rexue/", script: "search.js" }
    ]);
}
