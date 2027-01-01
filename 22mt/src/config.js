let BASE_URL = 'https://www.22mt.net';
try { if (CONFIG_URL) { BASE_URL = CONFIG_URL; } } catch (error) {}
function absUrl(href) {
    if (!href) return '';
    if (href.indexOf('http://') === 0 || href.indexOf('https://') === 0) return href;
    if (href.indexOf('//') === 0) return 'https:' + href;
    if (href.charAt(0) === '/') return BASE_URL + href;
    return BASE_URL + '/' + href;
}
function normUrl(url) {
    if (!url) return BASE_URL + '/';
    if (url.charAt(0) === '/') return BASE_URL + url;
    return url.replace(/^https?:\/\/[^\/]+/, BASE_URL);
}
