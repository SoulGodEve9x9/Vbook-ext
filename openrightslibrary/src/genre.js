function execute() {
    return Response.success([
        { title: "Audiobooks", input: "/audiobooks/", script: "search.js" }
    ]);
}
