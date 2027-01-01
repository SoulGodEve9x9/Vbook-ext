function execute() {
    return Response.success([
        { title: "Mới cập nhật", input: "/", script: "search.js" },
        { title: "Thể loại", input: "/manga-genre/adult/", script: "search.js" }
    ]);
}
