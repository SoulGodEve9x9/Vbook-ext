function execute() {
    return Response.success([
        { title: "Mới nhất", input: "/latest", script: "search.js" },
        { title: "Jane Austen", input: "author:austen", script: "search.js" },
        { title: "Charles Dickens", input: "author:dickens", script: "search.js" },
        { title: "Mark Twain", input: "author:twain", script: "search.js" },
        { title: "Arthur Conan Doyle", input: "author:doyle", script: "search.js" }
    ]);
}
