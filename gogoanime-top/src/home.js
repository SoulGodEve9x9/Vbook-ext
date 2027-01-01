function execute() {
    return Response.success([{"title": "Home", "input": "/", "script": "search.js"}, {"title": "Anime list", "input": "/anime-list/", "script": "search.js"}, {"title": "Popular", "input": "/popular/", "script": "search.js"}]);
}
