load('config.js');
// Real category routes verified on the live site (static menu).
function execute() {
    return Response.success([
        { title: "Mới nhất", input: "list:latest", script: "search.js" },
        { title: "Đang hot", input: "list:hot", script: "search.js" },
        { title: "原创", input: "原创", script: "search.js" },
        { title: "国产", input: "国产", script: "search.js" },
        { title: "自拍", input: "自拍", script: "search.js" },
        { title: "偷拍", input: "偷拍", script: "search.js" },
        { title: "人妻", input: "人妻", script: "search.js" },
        { title: "学生", input: "学生", script: "search.js" },
        { title: "主播", input: "主播", script: "search.js" },
        { title: "合集", input: "合集", script: "search.js" }
    ]);
}
