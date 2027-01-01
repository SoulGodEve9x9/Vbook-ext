function execute() {
    return Response.success([
        { title: "Hacker News", input: "", script: "explore.js", type: "explore" },
        { title: "Front page", input: "front_page", script: "search.js" },
        { title: "New", input: "story", script: "search.js" },
        { title: "Ask HN", input: "ask_hn", script: "search.js" },
        { title: "Show HN", input: "show_hn", script: "search.js" }
    ]);
}
