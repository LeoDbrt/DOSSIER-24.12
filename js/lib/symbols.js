// Les symboles saisis à la TV : mêmes symboles que prévu, dans n'importe quel ordre, sans doublon.
export function isSymbolSet(entered, expected) {
  return entered.length === expected.length && new Set(entered).size === expected.length
    && expected.every((s) => entered.includes(s));
}
