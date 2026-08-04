// Podczas prerenderu (SSG) framer-motion wypieka stan `initial` w inline style —
// np. style="opacity:0;transform:translateY(24px)". Crawler i użytkownik bez JS
// zobaczyliby wtedy niewidoczną treść, co jest odwrotnością celu prerenderu.
//
// `initial={false}` wyłącza stan początkowy TYLKO na serwerze: element renderuje się
// od razu w stanie docelowym (bez opacity:0). W przeglądarce zwracamy oryginalną
// wartość, więc animacje wejścia działają dokładnie jak dotąd.
//
// `import.meta.env.SSR` jest podstawiane statycznie przez Vite, więc w bundlu
// klienckim cała gałąź serwerowa znika (dead-code elimination) — zero kosztu.
//
// Użycie: initial={ssrInitial({ opacity: 0, y: 24 })}
export const ssrInitial = (value) => (import.meta.env.SSR ? false : value)
