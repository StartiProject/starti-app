// Polyfills that must exist before React Native initializes
// NOTE: use 'global' not 'globalThis' — older Hermes versions don't have globalThis
if (typeof global.DOMException === 'undefined') {
  var _DOMException = (function () {
    function DOMException(message, name) {
      this.message = message || '';
      this.name = name || 'Error';
      this.code = 0;
    }
    DOMException.prototype = Object.create(Error.prototype);
    DOMException.prototype.constructor = DOMException;
    DOMException.INDEX_SIZE_ERR = 1;
    DOMException.HIERARCHY_REQUEST_ERR = 3;
    DOMException.WRONG_DOCUMENT_ERR = 4;
    DOMException.INVALID_CHARACTER_ERR = 5;
    DOMException.NO_MODIFICATION_ALLOWED_ERR = 7;
    DOMException.NOT_FOUND_ERR = 8;
    DOMException.NOT_SUPPORTED_ERR = 9;
    DOMException.INVALID_STATE_ERR = 11;
    DOMException.SYNTAX_ERR = 12;
    DOMException.INVALID_MODIFICATION_ERR = 13;
    DOMException.NAMESPACE_ERR = 14;
    DOMException.INVALID_ACCESS_ERR = 15;
    DOMException.SECURITY_ERR = 18;
    DOMException.NETWORK_ERR = 19;
    DOMException.ABORT_ERR = 20;
    DOMException.URL_MISMATCH_ERR = 21;
    DOMException.QUOTA_EXCEEDED_ERR = 22;
    DOMException.TIMEOUT_ERR = 23;
    DOMException.DATA_CLONE_ERR = 25;
    return DOMException;
  })();
  global.DOMException = _DOMException;
}

require('expo/AppEntry');
