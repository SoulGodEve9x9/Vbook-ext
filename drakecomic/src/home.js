function execute() {
    return Response.success([{ title: "Khám phá", input: "", script: "explore.js", type: "explore" }, 
        { title: "Mới cập nhật", input: "/series?type=Comic", script: "search.js" },
        { title: "Thể loại", input: "/series?type=Comic", script: "search.js" }
    ]);
}
