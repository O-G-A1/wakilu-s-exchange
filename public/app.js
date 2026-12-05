const referralCodeInput = document.querySelector("#referral-code");
const revealButton = document.querySelector(".reveal-button");
const submissionForm = document.querySelector("#submission-form");
const submissionStatus = document.querySelector("#submission-status");

if (referralCodeInput && revealButton) {
  revealButton.addEventListener("click", () => {
    const showing = referralCodeInput.type === "text";
    referralCodeInput.type = showing ? "password" : "text";
    revealButton.setAttribute("aria-pressed", String(!showing));
    revealButton.setAttribute(
      "aria-label",
      showing ? "Show referral code" : "Hide referral code",
    );
    revealButton.title = showing ? "Show referral code" : "Hide referral code";
  });
}

if (submissionForm && submissionStatus) {
  submissionForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const submitButton = submissionForm.querySelector('button[type="submit"]');
    const formData = new FormData(submissionForm);

    submitButton.disabled = true;
    submissionStatus.hidden = false;
    submissionStatus.textContent = "Sending your response...";

    try {
      let response;
      try {
        response = await fetch(submissionForm.action, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: formData.get("name"),
            favoriteColor: formData.get("favoriteColor"),
          }),
        });
      } catch {
        submissionStatus.textContent =
          "Could not reach the server. Please try again.";
        return;
      }

      let result;
      try {
        result = await response.json();
      } catch {
        submissionStatus.textContent = `The server returned an unexpected response (${response.status}).`;
        return;
      }

      if (!response.ok) {
        submissionStatus.textContent =
          result.error || "The response could not be sent. Please try again.";
        return;
      }

      window.location.assign("/success.html");
    } finally {
      submitButton.disabled = false;
    }
  });
}
