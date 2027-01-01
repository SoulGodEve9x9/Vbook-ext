function execute() {
    return Response.success([
        { title: "Series", input: "/series/", script: "search.js" },
        { title: "Mới nhất", input: "/", script: "search.js" }
    ]);
}
