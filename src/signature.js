// The maker's mark. One source for the line on the contact page, the console and every build
// (see signatureStamp in vite.config.js).
export const SIGNATURE_B64 = 'RGVzaWduZWQgJiBNYWRlIEJ5IEFsaSBZYWJ1eiAoTXVzZSBEaWdpdGFsKSDCtyBHaWZ0ZWQ=';

export const readSignature = () =>
  new TextDecoder().decode(Uint8Array.from(atob(SIGNATURE_B64), (c) => c.charCodeAt(0)));

// Writes the mark into `host` and writes it again if it is removed or altered in the page.
export function sign(host) {
  const text = readSignature();
  const write = () => {
    if (host.textContent !== text) host.textContent = text;
  };
  write();
  const observer = new MutationObserver(write);
  observer.observe(host, { childList: true, characterData: true, subtree: true });
  return () => observer.disconnect();
}
