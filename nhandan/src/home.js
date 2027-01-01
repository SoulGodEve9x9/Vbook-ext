function execute() {
    return Response.success([
        { title: "Trang chủ", input: "", script: "explore.js", type: "explore" },
        { title: "Mới nhất", input: "/rss/home.rss", script: "search.js" }
    ]);
}
