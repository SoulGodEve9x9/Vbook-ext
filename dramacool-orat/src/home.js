function execute() {
    return Response.success([{ title: "Khám phá", input: "", script: "explore.js", type: "explore" },{"title": "Home", "input": "/", "script": "search.js"}, {"title": "Drama list", "input": "/drama-list/", "script": "search.js"}, {"title": "Most popular", "input": "/most-popular-drama/", "script": "search.js"}]);
}
