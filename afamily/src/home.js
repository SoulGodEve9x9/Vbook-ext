function execute() {
    return Response.success([
        { title: "Trang chủ", input: "", script: "explore.js", type: "explore" },
        { title: "Mới nhất", input: "/trang-chu.rss", script: "search.js" }
    ]);
}
