load('config.js');
function execute(url){let e=findEpisode(url);
 if(!e)return Response.success({name:"This American Life",url:url,type:"audio",format:"audio",ongoing:false});
 return Response.success({name:e.name,cover:e.cover,description:e.description,
  url:url,type:"audio",format:"audio",ongoing:false});}
