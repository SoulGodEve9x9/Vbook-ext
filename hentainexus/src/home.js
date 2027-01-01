function execute() {
    return Response.success([
        { title: "Mới nhất", input: "/", script: "search.js" },
        { title: "Đề cử", input: "/explore/recommend", script: "search.js" }
    ]);
}
