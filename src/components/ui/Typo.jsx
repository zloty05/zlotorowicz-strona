// Polska typografia: jednoliterowe wyrazy (i, w, z…) nie zostają na końcu wiersza,
// a „e-learning" nie łamie się na dywizie.
function Typo({ children }) {
  const text = children.replace(/(^|[\s(„])([aiouwzAIOUWZ]) /g, '$1$2\u00a0')
  return text.split(/(e-learning\p{L}*)/u).map((part, i) =>
    i % 2 ? (
      <span key={i} className="whitespace-nowrap">
        {part}
      </span>
    ) : (
      part
    ),
  )
}

export default Typo
