load('config.js');
function execute(url){
  var id=storyId(url); if(!id)return Response.error("Link truyện Inkitt không hợp lệ");
  var j=apiGet("/2/stories/"+id+"/chapters"); if(!j||!j.length)return Response.error("Không lấy được mục lục Inkitt");
  var chapters=[];
  for(var i=0;i<j.length;i++){var c=j[i];
    var free=!!c.has_free_access;
    var accessible=free||(hasAuth()&&!AUTH_BROKEN&&c.has_access!==false);
    chapters.push({
      name:cleanText(c.name||("Chapter "+c.chapter_number)),
      url:BASE+"/stories/"+id+"/chapters/"+c.chapter_number,
      description:free?"Free preview":(hasAuth()?"Chương cần tài khoản — đọc được nếu tài khoản của bạn đã mở/đủ quyền":"Cần tài khoản Inkitt"),
      lock:!accessible,pay:false});
  }
  return Response.success(chapters);
}
