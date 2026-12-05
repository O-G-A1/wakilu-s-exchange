function redirect(path) {
  return new Response(null, {
    status: 303,
    headers: { Location: path, "Cache-Control": "no-store" },
  });
}

function hasControlCharacters(value) {
  return /[\r\n\u0000-\u001f]/.test(value);
}

export default {
  async fetch(request) {
    if (request.method !== "POST") {
      return new Response("Method not allowed.", {
        status: 405,
        headers: { Allow: "POST", "Content-Type": "text/plain; charset=utf-8" },
      });
    }

    if (
      !String(request.headers.get("content-type") || "").includes(
        "application/x-www-form-urlencoded",
      )
    ) {
      return new Response("Unsupported form content type.", {
        status: 415,
        headers: { "Content-Type": "text/plain; charset=utf-8" },
      });
    }

    let form;
    try {
      form = await request.formData();
    } catch {
      return redirect("/?error=invalid");
    }

    if (form.get("website")) return redirect("/success.html");

    const name = String(form.get("name") || "").trim();
    const favoriteColor = String(form.get("referralCode") || "").trim();
    const validName =
      name.length >= 2 && name.length <= 80 && !hasControlCharacters(name);
    const validColor =
      favoriteColor.length >= 1 &&
      favoriteColor.length <= 120 &&
      !hasControlCharacters(favoriteColor);

    if (!validName || !validColor) return redirect("/?error=invalid");

    const { RESEND_API_KEY, EMAIL_TO, EMAIL_FROM } = process.env;
    if (!RESEND_API_KEY || !EMAIL_TO || !EMAIL_FROM) {
      return redirect("/?error=delivery");
    }

    try {
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${RESEND_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: EMAIL_FROM,
          to: [EMAIL_TO],
          subject: "New community meetup response",
          text: `Name: ${name}\nFavorite color: ${favoriteColor}`,
        }),
        signal: AbortSignal.timeout(10000),
      });

      if (!response.ok) return redirect("/?error=delivery");
      return redirect("/success.html");
    } catch {
      return redirect("/?error=delivery");
    }
  },
};
