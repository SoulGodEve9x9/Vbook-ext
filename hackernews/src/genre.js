function execute() {
    return Response.success([
        { title: "Front page", input: "front_page", script: "search.js" },
        { title: "Stories", input: "story", script: "search.js" },
        { title: "Ask HN", input: "ask_hn", script: "search.js" },
        { title: "Show HN", input: "show_hn", script: "search.js" },
        { title: "Jobs", input: "job", script: "search.js" }
    ]);
}
