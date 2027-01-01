load('config.js');
function execute(url){
  var r=authFetch(abs(url)); if(!r.ok)return Response.error("HTTP "+r.status);
  var parsed=parseEpisodes(r.text());
  var slug=storySlug(url);
  var chapters=[];
  for(var i=0;i<parsed.episodes.length;i++){
    var ep=parsed.episodes[i];
    var locked=ep.number>parsed.freeCount;
    // Guest giữ nguyên chương free; đã đăng nhập mới hiện cả chương khoá.
    if(locked&&!hasAuth())continue;
    chapters.push({
      name:"Chapter "+ep.number+(ep.title?": "+ep.title:""),
      url:ep.number===1?abs(url):BASE+"/en/countdown/"+slug+"/chapter/"+ep.number,
      description:locked?"Khoá subscription/points (đọc nếu tài khoản đã mở)":"Free",
      lock:locked,pay:locked});
  }
  if(chapters.length===0)
    chapters.push({name:"Chapter 1 (free)",url:abs(url),description:"Free guest chapter; later chapters locked subscription/points",lock:false,pay:false});
  return Response.success(chapters);
}
