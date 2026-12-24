// Fotos dos objetos 3D da casa (fundo transparente, sombra incluída): src/assets/objetos/<nome>.webp
const files = import.meta.glob('../assets/objetos/*.webp', { eager: true, import: 'default' })

export const objeto = (name) => files[`../assets/objetos/${name}.webp`]
