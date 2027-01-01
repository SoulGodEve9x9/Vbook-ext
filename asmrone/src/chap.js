load('config.js');
function execute(url) {
    return Response.success([{ title: "Audio", data: url }]);
}
