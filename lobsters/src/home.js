function execute() {
    return Response.success([
        { title: "Lobsters", input: "", script: "explore.js", type: "explore" },
        { title: "Hottest", input: "/hottest", script: "search.js" },
        { title: "Newest", input: "/newest", script: "search.js" },
        { title: "Active", input: "/active", script: "search.js" }
    ]);
}
