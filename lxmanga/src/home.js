function execute() {
    return Response.success([
        { title: "Mới cập nhật", input: "/moi-cap-nhat", script: "search.js" },
        { title: "Thể loại", input: "/genre/16", script: "search.js" }
    ]);
}
