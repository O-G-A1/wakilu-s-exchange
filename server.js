const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

const port = Number(process.env.PORT) || 3000;
const publicDirectory = path.join(__dirname, "public");

const publicFiles = {
  "/": ["index.html", "text/html; charset=utf-8"],
  "/success": ["success.html", "text/html; charset=utf-8"],
  "/success.html": ["success.html", "text/html; charset=utf-8"],
  "/success.js": ["success.js", "text/javascript; charset=utf-8"],
  "/qrcode-generator.js": ["qrcode-generator.js", "text/javascript; charset=utf-8"],
  "/styles.css": ["styles.css", "text/css; charset=utf-8"],
  "/app.js": ["app.js", "text/javascript; charset=utf-8"],
  "/gears.svg": ["gears.svg", "image/svg+xml"],
};

const server = http.createServer((request, response) => {
  const url = new URL(
    request.url,
    `http://${request.headers.host || "localhost"}`,
  );

  if (request.method === "GET" && publicFiles[url.pathname]) {
    const [fileName, contentType] = publicFiles[url.pathname];
    fs.readFile(path.join(publicDirectory, fileName), (error, content) => {
      if (error) {
        response.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
        response.end("The page could not be loaded.");
        return;
      }

      response.writeHead(200, {
        "Content-Type": contentType,
        "Content-Security-Policy":
          "default-src 'self'; style-src 'self'; script-src 'self'; img-src 'self' data:; base-uri 'none'; form-action 'self'; frame-ancestors 'none'",
        "X-Content-Type-Options": "nosniff",
        "Referrer-Policy": "no-referrer",
        "X-Frame-Options": "DENY",
      });
      response.end(content);
    });
    return;
  }

  response.writeHead(404, {
    "Content-Type": "text/plain; charset=utf-8",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "no-referrer",
  });
  response.end("Not found.");
});

server.listen(port, () => {
  console.log(`Referral form running at http://localhost:${port}`);
});
