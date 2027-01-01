function execute() {
    return Response.success([
        { title: "Mới nhất", input: "/", script: "search.js" },
        { title: "Tập mới", input: "/hentai/episodes/", script: "search.js" }
    ]);
}
