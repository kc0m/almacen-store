import http.server
import json
import os
import re
import sys
import threading
import time

KEY_RE = re.compile(r"^[A-Z2-9]{10}$")
TTL_SECONDS = 600
MAX_TEXT = 16384
entries = {}
lock = threading.Lock()


def sweep(now):
    with lock:
        for key, (expires_at, _text) in list(entries.items()):
            if expires_at <= now:
                del entries[key]


def json_response(handler, status, value):
    body = json.dumps(value).encode("utf-8")
    handler.send_response(status)
    handler.send_header("Content-Type", "application/json; charset=utf-8")
    handler.send_header("Content-Length", str(len(body)))
    handler.end_headers()
    handler.wfile.write(body)


def not_found(handler):
    body = b"Not found"
    handler.send_response(404)
    handler.send_header("Content-Type", "text/plain; charset=utf-8")
    handler.send_header("Content-Length", str(len(body)))
    handler.end_headers()
    handler.wfile.write(body)


def page(key):
    return f'''<!doctype html>
<html><head><meta name="viewport" content="width=device-width,initial-scale=1"><title>Padrino Store</title>
<style>body{{margin:0;padding:24px;background:#101010;color:#eee;font:16px system-ui,sans-serif}}main{{max-width:600px;margin:auto}}textarea,button{{box-sizing:border-box;width:100%;font:inherit;border-radius:8px}}textarea{{padding:12px;background:#1d1d1d;color:#eee;border:1px solid #444}}button{{margin-top:12px;padding:12px;background:#fab283;color:#111;border:0;font-weight:700}}#status{{min-height:24px;margin-top:12px;color:#aaa}}</style></head>
<body><main><h1>Padrino Store</h1><textarea rows="4" maxlength="16384" autocomplete="off" spellcheck="false"></textarea><button id="send">Send</button><div id="status"></div></main>
<script>const area=document.querySelector('textarea'),button=document.querySelector('#send'),status=document.querySelector('#status');button.onclick=async()=>{{button.disabled=true;try{{const response=await fetch('/api/{key}',{{method:'POST',body:area.value}});if(!response.ok)throw new Error('Send failed');status.textContent='✓ Sent — back to the console';}}catch(error){{status.textContent=error.message;button.disabled=false;}}}};</script>
</body></html>'''.encode("utf-8")


class Handler(http.server.BaseHTTPRequestHandler):
    def log_message(self, _format, *_args):
        pass

    def do_GET(self):
        sweep(time.time())
        match = re.fullmatch(r"/k/([A-Z2-9]{10})", self.path)
        if match and KEY_RE.fullmatch(match.group(1)):
            body = page(match.group(1))
            self.send_response(200)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return
        match = re.fullmatch(r"/poll/([A-Z2-9]{10})", self.path)
        if match and KEY_RE.fullmatch(match.group(1)):
            key = match.group(1)
            with lock:
                entry = entries.pop(key, None)
            json_response(self, 200, {"text": entry[1] if entry and entry[0] > time.time() else None})
            return
        not_found(self)

    def do_POST(self):
        sweep(time.time())
        match = re.fullmatch(r"/api/([A-Z2-9]{10})", self.path)
        if not match or not KEY_RE.fullmatch(match.group(1)):
            not_found(self)
            return
        try:
            length = int(self.headers.get("Content-Length", "-1"))
        except ValueError:
            length = -1
        if length < 0 or length > MAX_TEXT + 64:
            self.send_error(413, "Request too large")
            return
        try:
            text = self.rfile.read(length).decode("utf-8")
        except UnicodeDecodeError:
            self.send_error(400, "Invalid UTF-8")
            return
        if len(text) > MAX_TEXT:
            self.send_error(413, "Request too large")
            return
        with lock:
            entries[match.group(1)] = (time.time() + TTL_SECONDS, text)
        json_response(self, 200, {"ok": True})


if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else int(os.environ.get("PORT", "8080"))
    print(f"Padrino QR relay listening on port {port}", flush=True)
    http.server.ThreadingHTTPServer(("", port), Handler).serve_forever()
