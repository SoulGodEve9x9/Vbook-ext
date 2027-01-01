function execute() {
    return Response.success([{ title: "Khám phá", input: "", script: "explore.js", type: "explore" },
        { title: "Phổ biến", input: "popular", script: "search.js" },
        { title: "Bangumi", input: "pgc:1", script: "search.js" },
        { title: "Quốc sáng", input: "pgc:4", script: "search.js" },
        { title: "Điện ảnh", input: "pgc:2", script: "search.js" },
        { title: "Truyền hình", input: "pgc:5", script: "search.js" },
        { title: "Tài liệu", input: "pgc:3", script: "search.js" }
    ]);
}
