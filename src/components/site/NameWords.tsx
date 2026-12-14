/**
 * A full name whose words never split: each word is `white-space: nowrap`, so the line breaks only
 * between name parts (never inside "พงศ์พนรัตน์"). Combine with a width cap (`measure-hero-name`)
 * where the design wants a particular break.
 */
export function NameWords({ name }: { name: string }) {
  const words = name.trim().split(/\s+/)
  return (
    <>
      {words.map((word, i) => (
        <span key={`${word}-${i}`}>
          {i > 0 && ' '}
          <span className="whitespace-nowrap">{word}</span>
        </span>
      ))}
    </>
  )
}
