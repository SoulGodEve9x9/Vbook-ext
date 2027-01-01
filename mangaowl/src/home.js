function execute() {
    return Response.success([{ title: "Khám phá", input: "", script: "explore.js", type: "explore" }, 
        { title: "Mới cập nhật", input: "/manga-list/", script: "search.js" },
        { title: "Thể loại", input: "/manga-genre-1/action/", script: "search.js" }
    ]);
}
