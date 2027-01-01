function execute() {
    return Response.success([
        { title: "Mới cập nhật", input: "/browse", script: "search.js" },
        { title: "Thể loại", input: "/genre/action", script: "search.js" }
    ]);
}
