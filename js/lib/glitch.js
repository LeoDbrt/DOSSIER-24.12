// Le registre « bugue » : des caractères parasites s'insèrent dans le texte.
export const cleanGlitch = (text) => String(text).replace(/[#%§&@$]/g, '').replace(/\s+/g, ' ').trim();
