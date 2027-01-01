function execute() {
    return Response.success([{"title": "K-Drama", "input": "/?tab=kdrama", "script": "search.js"}, {"title": "Movie", "input": "/?tab=movie", "script": "search.js"}]);
}
