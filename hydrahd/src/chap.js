load('config.js');
function execute(url) {
    return Response.success([{ title: "KissKH Player", data: url }]);
}
