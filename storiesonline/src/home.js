function execute() {
    return Response.success([
        { title: "Mới nhất", input: "/library/new_stories.php", script: "search.js" },
        { title: "Trang chủ", input: "/", script: "search.js" }
    ]);
}
