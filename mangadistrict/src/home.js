function execute() {
    return Response.success([{ title: "Khám phá", input: "", script: "explore.js", type: "explore" }, 
        { title: "Mới cập nhật", input: "/series/", script: "search.js" },
        { title: "Thể loại", input: "/publication-genre/manhwa/", script: "search.js" }
    ]);
}
