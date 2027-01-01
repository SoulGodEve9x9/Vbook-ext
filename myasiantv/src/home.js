function execute() {
    return Response.success([{ title: "Khám phá", input: "", script: "explore.js", type: "explore" },{"title": "Home", "input": "/", "script": "search.js"}, {"title": "Shows", "input": "/shows", "script": "search.js"}, {"title": "TV Series", "input": "/tv-series", "script": "search.js"}]);
}
