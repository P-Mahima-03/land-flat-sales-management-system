export function printPropertyDetails(openPrintDialog = () => globalThis.window.print()) {
  return openPrintDialog();
}
