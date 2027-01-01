load('config.js');
function execute(url){
 if(url.indexOf(".pls")===-1)return Response.success([{title:"Mặc định",data:url}]);
 let text=fetchText(url);if(!text)return Response.error("Không tải được playlist");
 let m=text.match(/File1=(\S+)/);
 if(!m)return Response.error("Không lấy được stream");
 return Response.success([{title:"Mặc định",data:m[1]}]);}
