function execute() {
    return Response.success([
        { title: "Mới nhất", input: "/", script: "search.js" },
        { title: "Series", input: "/series", script: "search.js" }
    ]);
}
