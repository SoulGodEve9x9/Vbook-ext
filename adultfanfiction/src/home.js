function execute() {
    return Response.success([
        { title: "Mới nhất", input: "/", script: "search.js" },
        { title: "Thể loại", input: "/index.php?cat=12", script: "search.js" }
    ]);
}
