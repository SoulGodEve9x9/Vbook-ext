function execute() {
    return Response.success([
        { title: "Mới nhất", input: "/", script: "search.js" },
        { title: "Phổ biến", input: "/browse?sort=most-popular", script: "search.js" }
    ]);
}
