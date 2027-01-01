load('config.js');
function execute(url){let r=lookup(showId(url));if(!r)return Response.error("Không tải được chi tiết");
 return Response.success({name:r.collectionName,author:r.artistName||"",
  cover:r.artworkUrl600||r.artworkUrl100||"",description:r.primaryGenreName||"",
  url:BASE_URL+"/us/podcast/id"+r.collectionId,type:"audio",format:"album",ongoing:true,
  genres:r.primaryGenreName?[{title:r.primaryGenreName,input:r.primaryGenreName,script:"search.js"}]:[]});}
