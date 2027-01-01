function execute() {
    return Response.success([
        { title: "Mới nhất", input: "/", script: "search.js" },
        { title: "Doujinshi", input: "/category/doujinshi/", script: "search.js" }
    ]);
}
