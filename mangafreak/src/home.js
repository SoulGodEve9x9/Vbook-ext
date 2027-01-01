function execute() {
    return Response.success([
        { title: "Mới cập nhật", input: "/Mangalist", script: "search.js" },
        { title: "Thể loại", input: "/Mangalist", script: "search.js" }
    ]);
}
