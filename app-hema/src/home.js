load('config.js');
function execute() {
    return Response.success([
        { title: "Khám phá", script: "explore.js", input: "", type: "explore" },
        { title: "Đô thị", script: "genre.js", input: "1129" },
        { title: "Mạn kịch", script: "genre.js", input: "1115" },
        { title: "Tình cảm", script: "genre.js", input: "1294" },
        { title: "Gia đình", script: "genre.js", input: "714" }
    ]);
}
