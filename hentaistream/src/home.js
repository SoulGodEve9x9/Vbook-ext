function execute() {
    return Response.success([{ title: "Khám phá", input: "", script: "explore.js", type: "explore" },
        { title: "Series", input: "/series/", script: "search.js" },
        { title: "Mới nhất", input: "/", script: "search.js" }
    ]);
}
