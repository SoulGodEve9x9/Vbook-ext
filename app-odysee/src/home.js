function execute() {
    return Response.success([{ title: "Khám phá", input: "", script: "explore.js", type: "explore" },
        { title: "Thịnh hành", input: "trending_mixed", script: "search.js" },
        { title: "Mới nhất", input: "release_time", script: "search.js" },
        { title: "Xem nhiều", input: "effective_amount", script: "search.js" }
    ]);
}
