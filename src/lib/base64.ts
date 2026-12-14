// From https://developer.mozilla.org/en-US/docs/Glossary/Base64

export function utf8ToBase64(data: string) {
  return btoa(
    encodeURIComponent(data).replace(/%([0-9A-F]{2})/g, (_match, p1) => String.fromCharCode(Number('0x' + p1))),
  );
}
