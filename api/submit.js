const RESEND_ENDPOINT = "https://api.resend.com/emails";

module.exports = async function submit(request, response) {
  if (request.method !== "POST") {
    response.setHeader("Allow", "POST");
    return response.status(405).json({ error: "Method not allowed." });
  }

  const body = request.body;
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const favoriteColor =
    typeof body?.favoriteColor === "string" ? body.favoriteColor.trim() : "";

  if (
    !name ||
    name.length < 2 ||
    name.length > 80 ||
    !favoriteColor ||
    favoriteColor.length > 120
  ) {
    return response.status(400).json({ error: "Please check both fields." });
  }

  const { RESEND_API_KEY, EMAIL_TO, EMAIL_FROM } = process.env;
  if (!RESEND_API_KEY || !EMAIL_TO || !EMAIL_FROM) {
    console.error(
      "Email notifications require RESEND_API_KEY, EMAIL_TO, and EMAIL_FROM.",
    );
    return response
      .status(500)
      .json({ error: "Email notifications are not configured." });
  }

  let resendResponse;
  try {
    resendResponse = await fetch(RESEND_ENDPOINT, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: EMAIL_FROM,
        to: [EMAIL_TO],
        subject: "New Community Meetup submission",
        text: `Name: ${name}\nFavorite color: ${favoriteColor}`,
      }),
    });
  } catch (error) {
    console.error("Unable to reach Resend:", error);
    return response
      .status(502)
      .json({ error: "The notification service could not be reached." });
  }

  if (!resendResponse.ok) {
    const errorDetails = await resendResponse.text();
    console.error(
      "Resend rejected the email request with status",
      resendResponse.status,
      errorDetails,
    );
    return response
      .status(502)
      .json({ error: "The notification could not be sent. Please try again." });
  }

  return response.status(200).json({ message: "Submission sent." });
};
