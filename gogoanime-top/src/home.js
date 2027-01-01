function execute() {
    return Response.success([{ title: "Khám phá", input: "", script: "explore.js", type: "explore" },{"title": "Home", "input": "/", "script": "search.js"}, {"title": "Anime list", "input": "/anime-list/", "script": "search.js"}, {"title": "Popular", "input": "/popular/", "script": "search.js"}]);
}
