function execute() {
    return Response.success([{ title: "Khám phá", input: "", script: "explore.js", type: "explore" },
        { title: "Live phổ biến", input: "lives", script: "search.js" },
        { title: "Talk", input: "cat:talk", script: "search.js" }
    ]);
}
