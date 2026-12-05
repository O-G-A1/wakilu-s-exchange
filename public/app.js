const alertBox = document.querySelector("#form-alert");
const referralCodeInput = document.querySelector("#referral-code");
const revealButton = document.querySelector(".reveal-button");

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

if (alertBox) {
  const message = new URLSearchParams(window.location.search).get("error");
  const messages = {
    invalid: "Check your name and public referral code, then try again.",
    delivery:
      "We couldn’t send your request right now. Please try again shortly.",
    "rate-limit":
      "Too many attempts. Please wait a little before trying again.",
    setup: "Technical issues occurred. Please contact the site administrator.",
  };

  if (messages[message]) {
    alertBox.textContent = messages[message];
    alertBox.hidden = false;
  }
}
