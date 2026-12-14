function Point({ text }: { text: string }) {
  const split = text.indexOf(" — ");
  if (split < 0) return text;
  return <><strong>{text.slice(0, split)}</strong> — {text.slice(split + 3)}</>;
}

export function LecturePoints({ points }: { points: string[] }) {
  return <ul className="lecture-points">
    {points.map((point, index) => {
      const [main, ...details] = point.split("\n");
      return <li key={index}>
        <Point text={main} />
        {details.length > 0 && <ul>
          {details.map((detail, i) => <li key={i}><Point text={detail} /></li>)}
        </ul>}
      </li>;
    })}
  </ul>;
}
