const qrContainer = document.querySelector("#qr-code");
const randomBytes = new Uint8Array(16);
window.crypto.getRandomValues(randomBytes);

const randomId = Array.from(randomBytes, (byte) =>
  byte.toString(16).padStart(2, "0"),
).join("");
const qrCode = qrcode(0, "M");

qrCode.addData(`exchange-${randomId}`);
qrCode.make();
qrContainer.innerHTML = qrCode.createSvgTag(
  6,
  4,
  "Randomly generated QR code",
  "Random confirmation code",
);
qrContainer.setAttribute("aria-busy", "false");
