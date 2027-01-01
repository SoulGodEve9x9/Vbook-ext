function execute() {
    return Response.success([{ title: "Khám phá", input: "", script: "explore.js", type: "explore" },{"title": "Home", "input": "/", "script": "search.js"}, {"title": "K-Drama", "input": "/?tab=kdrama", "script": "search.js"}, {"title": "C-Drama", "input": "/?tab=cdrama", "script": "search.js"}]);
}
