function execute() {
    return Response.success([
        { title: "Mới cập nhật", input: "/series?type=Comic", script: "search.js" },
        { title: "Thể loại", input: "/series?type=Comic", script: "search.js" }
    ]);
}
