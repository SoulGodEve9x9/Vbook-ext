function execute() {
    return Response.success([{ title: "Khám phá", input: "", script: "explore.js", type: "explore" },{"title": "Latest", "input": "last", "script": "search.js"}, {"title": "Animate", "input": "animate", "script": "search.js"}]);
}
