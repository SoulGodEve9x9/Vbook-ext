function execute() {
    return Response.success([{ title: "Khám phá", input: "", script: "explore.js", type: "explore" },
        { title: "Mới nhất", input: "/", script: "search.js" },
        { title: "Tập mới", input: "/hentai/episodes/", script: "search.js" }
    ]);
}
