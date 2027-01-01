load('config.js');
function execute(data){return Response.success({type:"native",data:data,
 headers:{"User-Agent":UserAgent.chrome(),"Referer":BASE_URL}});}
