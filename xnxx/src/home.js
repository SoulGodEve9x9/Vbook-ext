load('config.js');
function execute() {
    return Response.success([
        { title: "Khám phá", input: "", script: "explore.js", type: "explore" },
        { title: "Tuyển chọn hôm nay", input: "/todays-selection", script: "search.js" },
        { title: "Xem nhiều", input: "/hits/{page0}", script: "search.js" },
        { title: "Hay nhất", input: "/best", script: "search.js" }
    ]);
}
