function execute() { return Response.success([{"title": "書庫", "input": "/list/page{page}/", "script": "search.js"}, {"title": "排行", "input": "/top/index", "script": "search.js"}]); }
