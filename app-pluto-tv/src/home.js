function execute() {
    return Response.success([{ title: "Khám phá", input: "", script: "explore.js", type: "explore" },
        { title: "Top Titles", input: "6018833064d99100075a1e8a", script: "search.js" },
        { title: "Phim phổ biến", input: "58e1a299dca3c3a22fbd8319", script: "search.js" },
        { title: "Series TV", input: "5b9045a8913fbf798a08b392", script: "search.js" }
    ]);
}
