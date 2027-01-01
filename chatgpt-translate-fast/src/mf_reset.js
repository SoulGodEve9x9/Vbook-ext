load("mf_prose.js");
load("mf_catalog.js");

function execute(){
    try{
        var id=mf22Book(),scope=mf22Scope(id),key=scope+".reset";
        // Reuse two fixed selector generations so repeated resets do not
        // mint a new dynamic-setting key every time. Only if both fixed
        // generations already hold a non-default choice (revived from an
        // earlier cycle) fall back to a one-off timestamp generation.
        var candidates=["1","2",String(Date.now())],done=false;
        for(var i=0;i<candidates.length;i++){
            localStorage.setItem(key,candidates[i],true);
            try {mf22SetOverride(localConfig,id,MF22_DEFAULT);}catch(ignored2){}
            if(mf22Selector(id).key===scope+"_"+candidates[i] &&
                mf22Resolve(localConfig,id).name===MF22_DEFAULT){done=true;break;}
        }
        if(!done)throw Error("save");
        return Response.success("Đã chọn "+mf22DisplayName(MF22_DEFAULT)+" "+(id?"cho riêng truyện này.":"cho các truyện dùng prompt chung.")+" Các mẫu đã lưu vẫn còn nguyên. Mở lại trang cài đặt để cập nhật lựa chọn hiển thị.");
    }catch(ignored){
        return Response.error("Chưa đặt lại được. Hãy chọn "+mf22DisplayName(MF22_DEFAULT)+" trong danh sách prompt.");
    }
}
