load("mf_prose.js");
load("mf_catalog.js");

function execute(){
    try {
        var source=mf22Resolve(localConfig);
        var name=mfPromptValue(localConfig,"mf22_copy_name");
        if(!name)name="Bản sao · "+source.name.replace(/^(?:Cá nhân|Riêng truyện) · /,"");
        if(/[\x00-\x1f\x7f]/.test(name))return Response.error("Hãy đặt tên bản sao trên một dòng.");
        var rows=localDatabase.list("",MF22_TABLE),taken=Object.create(null);
        if(!Array.isArray(rows))throw Error("list");
        for(var i=0;i<rows.length;i++)taken[rows[i].key]=true;
        var key=name,n=2;
        while(taken[key])key=name+" ("+(n++)+")";
        // A named copy is always shared, even when the source is book-specific.
        // Never replace an existing entry or change the selected prompt.
        // vBook desktop may return an empty string for a missing row.
        // The list above also reserves names whose current text is empty.
        if(mf22Read("",key))return Response.error("Tên đã tồn tại. Hãy chọn tên khác.");
        localDatabase.upsert("",MF22_TABLE,key,source.text);
        if(mf22Read("",key)!==source.text)throw Error("write");
        // Copy-and-use: point the current scope at the new copy at once.
        var id=mf22Book(),used=false;
        try {mf22SetOverride(localConfig,id,MF22_SHARED+key);used=true;}catch(ignored2){}
        // Clear the copy name so the next copy does not reuse it.
        try {if(localConfig && typeof localConfig.setItem==="function")localConfig.setItem("mf22_copy_name","");}catch(ignored3){}
        try {localStorage.setItem("mf22_copy_name","",true);}catch(ignored4){}
        return Response.success("Đã lưu “"+key+"” vào Kho prompt cá nhân"+(used?" và dùng ngay cho "+(id?"truyện này.":"các truyện dùng prompt chung."):" . Mở lại trang cài đặt để chọn “"+MF22_SHARED+key+"”.")+" Tên bản sao đã được xóa khỏi ô nhập.");
    }catch(ignored){
        return Response.error("Chưa xác nhận được bản sao. Hãy kiểm tra Kho prompt cá nhân trước khi thử lại.");
    }
}
