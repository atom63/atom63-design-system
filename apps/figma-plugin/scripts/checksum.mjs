/** Length and a polynomial hash of a sheet's packed data: build-sheets writes it, runPacked checks it. */
export function checksum(text) {
  let h = 0
  for (let i = 0; i < text.length; i++) h = (h * 31 + text.charCodeAt(i)) % 1000000007
  return `${text.length}:${h}`
}
