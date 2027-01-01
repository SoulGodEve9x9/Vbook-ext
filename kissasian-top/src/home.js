function execute() {
    return Response.success([{"title": "Home", "input": "/", "script": "search.js"}, {"title": "K-Drama", "input": "/?tab=kdrama", "script": "search.js"}, {"title": "C-Drama", "input": "/?tab=cdrama", "script": "search.js"}]);
}
