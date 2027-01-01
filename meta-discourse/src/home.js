function execute() {
    return Response.success([
        { title: "Diễn đàn", input: "", script: "explore.js", type: "explore" },
        { title: "Mới nhất", input: "/latest", script: "search.js" },
        { title: "Nổi bật", input: "/top", script: "search.js" }
    ]);
}
