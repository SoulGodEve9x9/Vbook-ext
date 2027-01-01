load('config.js');
function execute(url){let e=findEpisode(url);let a=audioOf(url);
 if(!a)return Response.error("Không có audio");
 return Response.success([{name:e?e.name:"Episode",url:a}]);}
