// Carrega todas as fotos de src/assets/menu. Use img('nome-do-arquivo-sem-extensao').
// Aceita .webp, .jpg, .jpeg e .png. Se houver duas versões do mesmo nome, vale a .png/.jpg
// (é a foto nova recém-gerada, que ainda vai ser convertida para .webp).
// Nome que ainda não tem arquivo devolve undefined, e o cardápio simplesmente não mostra a foto.
const files = import.meta.glob('../assets/menu/*.{webp,jpg,jpeg,png}', { eager: true, import: 'default' })
const map = {}
for (const [path, url] of Object.entries(files)) {
  const file = path.split('/').pop()
  const name = file.replace(/\.(webp|jpe?g|png)$/i, '')
  if (!map[name] || !file.endsWith('.webp')) map[name] = url
}

export const img = (name) => map[name]
