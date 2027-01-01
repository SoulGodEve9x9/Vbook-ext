function execute() {
    return Response.success([{ title: "Khám phá", input: "", script: "explore.js", type: "explore" },
        { title: "Thịnh hành", input: "/trending", script: "search.js" },
        { title: "Mới nhất", input: "/", script: "search.js" }
    ]);
}
