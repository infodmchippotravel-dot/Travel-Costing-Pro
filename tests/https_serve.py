# Small https server for the iPhone-engine (WebKit) tests: WebKit follows the page's upgrade-insecure-requests,
# so it needs https. The certificate is made fresh in a temporary folder by run.sh (self-signed, only for 127.0.0.1).
import http.server, ssl, sys, os, functools
root, port, cert, key = sys.argv[1], int(sys.argv[2]), sys.argv[3], sys.argv[4]
handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=root)
class Quiet(handler.func):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', port), functools.partial(Quiet, directory=root))
ctx = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER); ctx.load_cert_chain(cert, key)
srv.socket = ctx.wrap_socket(srv.socket, server_side=True)
srv.serve_forever()
