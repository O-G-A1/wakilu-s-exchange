const FORMSPARK_ENDPOINT = "https://submit-form.com";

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

  const formId = process.env.FORMSPARK_FORM_ID?.trim();
  if (!formId) {
    console.error("Formspark submissions require FORMSPARK_FORM_ID.");
    return response
      .status(500)
      .json({ error: "Form submissions are not configured." });
  }

  let formsparkResponse;
  try {
    formsparkResponse = await fetch(
      `${FORMSPARK_ENDPOINT}/${encodeURIComponent(formId)}`,
      {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          favoriteColor,
          _email: { subject: "New Community Meetup submission" },
        }),
      },
    );
  } catch (error) {
    console.error("Unable to reach Formspark:", error);
    return response
      .status(502)
      .json({ error: "The form service could not be reached." });
  }

  if (!formsparkResponse.ok) {
    const errorDetails = await formsparkResponse.text();
    console.error(
      "Formspark rejected the submission with status",
      formsparkResponse.status,
      errorDetails,
    );
    return response
      .status(502)
      .json({ error: "The response could not be submitted. Please try again." });
  }

  return response.status(200).json({ message: "Submission accepted." });
};
