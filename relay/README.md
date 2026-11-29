# Padrino Store QR relay

The relay gives the console a short URL to show as a QR code. The phone posts its text, the console polls for it, and texts live for 10 minutes and are handed out once.

## Quick start

```sh
docker build -t padrino-qr relay/
docker run -d -p 8080:8080 padrino-qr
```

Put any TLS-terminating reverse proxy in front of it for use outside a trusted local network. For example, nginx, Caddy or Traefik can expose a placeholder host:

```text
qr.example.com -> http://127.0.0.1:8080
```

Test the relay:

```sh
curl -d "hello" http://127.0.0.1:8080/api/AB2DE4GH7J
curl http://127.0.0.1:8080/poll/AB2DE4GH7J
```

In the app, open Settings → Type from phone and set the relay address.
