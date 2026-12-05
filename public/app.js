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
