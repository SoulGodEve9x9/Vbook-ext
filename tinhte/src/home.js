function execute() {
    return Response.success([
        { title: "Tinhte", input: "", script: "explore.js", type: "explore" },
        { title: "Bài mới", input: "/latest", script: "search.js" }
    ]);
}
