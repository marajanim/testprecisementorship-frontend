export function isWebview(ua) {
  let webviewRegExp = new RegExp(
    '(' +
      [
        // if it says it's a webview, let's go with that
        'WebView',
        // iOS webview will be the same as safari but missing "Safari"
        '(iPhone|iPod|iPad)(?!.*Safari)',
        // Android Lollipop and Above: webview will be the same as native but it will contain "wv"
        // Android KitKat to Lollipop webview will put Version/X.X Chrome/{version}.0.0.0
        'Android.*(;\\s+wv|Version/\\d.\\d\\s+Chrome/\\d+(\\.0){3})',
        // old chrome android webview agent
        'Linux; U; Android',
      ].join('|') +
      ')',
    'ig'
  )
  return !!ua.match(webviewRegExp)
}

export function createMarkup(description) {
  return { __html: description }
}

export function isStringNotEmpty(str) {
  return !!str?.trim?.().length
}
