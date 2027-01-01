load('config.js');
function execute(url) {
    return Response.success([{ title: "UAA", data: url }]);
}
