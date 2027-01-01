function execute() {
    return Response.success([{ title: "Khám phá", input: "", script: "explore.js", type: "explore" },{"title": "Home", "input": "/", "script": "search.js"}, {"title": "Series", "input": "/series/", "script": "search.js"}]);
}
