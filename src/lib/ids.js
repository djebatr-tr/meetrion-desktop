// Okunabilir, karışmaya dayanıklı kodlar üretir (davetiye kodu, lisans anahtarı için)
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // 0,O,1,I gibi karışan karakterler çıkarıldı

function randomBlock(length) {
  let out = "";
  for (let i = 0; i < length; i++) {
    out += ALPHABET[Math.floor(Math.random() * ALPHABET.length)];
  }
  return out;
}

export function generateInviteCode() {
  return `${randomBlock(4)}-${randomBlock(4)}`;
}

export function generateLicenseKey() {
  return `MTR-${randomBlock(4)}-${randomBlock(4)}-${randomBlock(4)}`;
}
