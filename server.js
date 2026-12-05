const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

const port = Number(process.env.PORT) || 3000;
const publicDirectory = path.join(__dirname, "public");
const rateLimits = new Map();
const requestWindow = 15 * 60 * 1000;
const requestLimit = 5;

const publicFiles = {
  "/": ["index.html", "text/html; charset=utf-8"],
  "/success": ["success.html", "text/html; charset=utf-8"],
  "/styles.css": ["styles.css", "text/css; charset=utf-8"],
  "/app.js": ["app.js", "text/javascript; charset=utf-8"],
  "/gears.svg": ["gears.svg", "image/svg+xml"],
};

function sendText(response, status, message) {
  response.writeHead(status, {
    "Content-Type": "text/plain; charset=utf-8",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "no-referrer",
  });
  response.end(message);
}

function redirect(response, location) {
  response.writeHead(303, { Location: location, "Cache-Control": "no-store" });
  response.end();
}

function isRateLimited(ipAddress) {
  const now = Date.now();
  const recent = (rateLimits.get(ipAddress) || []).filter(
    (timestamp) => now - timestamp < requestWindow,
  );

  if (recent.length >= requestLimit) {
    rateLimits.set(ipAddress, recent);
    return true;
  }

  recent.push(now);
  rateLimits.set(ipAddress, recent);

  if (rateLimits.size > 1000) {
    for (const [ip, timestamps] of rateLimits) {
      if (timestamps.every((timestamp) => now - timestamp >= requestWindow)) {
        rateLimits.delete(ip);
      }
    }
  }

  return false;
}

function readForm(request) {
  return new Promise((resolve, reject) => {
    let body = "";
    request.setEncoding("utf8");

    request.on("data", (chunk) => {
      body += chunk;
      if (body.length > 4096) {
        reject(new Error("Request is too large"));
        request.resume();
      }
    });
    request.on("end", () => resolve(new URLSearchParams(body)));
    request.on("error", reject);
  });
}

async function sendEmail(name, referralCode) {
  const { RESEND_API_KEY, EMAIL_TO, EMAIL_FROM } = process.env;
  if (!RESEND_API_KEY || !EMAIL_TO || !EMAIL_FROM) {
    throw new Error("Email delivery is not configured");
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: EMAIL_FROM,
      to: [EMAIL_TO],
      subject: "New membership request",
      text: `Name: ${name}\nPublic referral code: ${referralCode}`,
    }),
    signal: AbortSignal.timeout(10000),
  });

  if (!response.ok) {
    console.error("Email delivery failed with status", response.status);
    throw new Error("Email delivery failed");
  }
}

const server = http.createServer(async (request, response) => {
  const url = new URL(
    request.url,
    `http://${request.headers.host || "localhost"}`,
  );

  if (request.method === "GET" && publicFiles[url.pathname]) {
    const [fileName, contentType] = publicFiles[url.pathname];
    fs.readFile(path.join(publicDirectory, fileName), (error, content) => {
      if (error) {
        sendText(response, 500, "The page could not be loaded.");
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

  if (
    request.method !== "POST" ||
    (url.pathname !== "/join" && url.pathname !== "/api/join")
  ) {
    sendText(response, 404, "Not found.");
    return;
  }

  if (isRateLimited(request.socket.remoteAddress || "unknown")) {
    redirect(response, "/?error=rate-limit");
    return;
  }

  if (
    !String(request.headers["content-type"] || "").includes(
      "application/x-www-form-urlencoded",
    )
  ) {
    sendText(response, 415, "Unsupported form content type.");
    return;
  }

  let form;
  try {
    form = await readForm(request);
  } catch {
    redirect(response, "/?error=invalid");
    return;
  }

  if (form.get("website")) {
    redirect(response, "/success");
    return;
  }

  const name = (form.get("name") || "").trim();
  const referralCode = (form.get("referralCode") || "").trim();
  const validName =
    name.length >= 2 && name.length <= 80 && !/[\r\n\u0000-\u001f]/.test(name);
  const validReferralCode =
    referralCode.length >= 1 &&
    referralCode.length <= 120 &&
    !/[\r\n\u0000-\u001f]/.test(referralCode);

  if (!validName || !validReferralCode) {
    redirect(response, "/?error=invalid");
    return;
  }

  try {
    await sendEmail(name, referralCode);
    redirect(response, "/success");
  } catch (error) {
    console.error(error.message);
    redirect(response, "/?error=delivery");
  }
});

server.listen(port, () => {
  console.log(`Referral form running at http://localhost:${port}`);
});
