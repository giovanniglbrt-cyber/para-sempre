const pastaPublica = process.env.NEXT_PUBLIC_PAGES_BASE_PATH ?? "";

export const versaoPublica = pastaPublica.length > 0;

export function caminhoPublico(caminho: `/${string}`) {
  return pastaPublica + caminho;
}
