load('config.js');
function execute(url) {
    return Response.success([{ title: "Nghe", data: url }]);
}
