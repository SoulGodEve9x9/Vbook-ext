function execute() {
    return Response.success([
        { title: "Mới cập nhật", input: "/home", script: "search.js" },
        { title: "Thể loại", input: "/genres/action", script: "search.js" }
    ]);
}
