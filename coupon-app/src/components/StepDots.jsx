/** Simple step indicator — 5 dots */
export default function StepDots({ current, total = 5 }) {
  return (
    <div className="steps">
      {Array.from({ length: total }, (_, i) => {
        let cls = "step-dot";
        if (i === current) cls += " step-dot--active";
        else if (i < current) cls += " step-dot--done";
        return <div key={i} className={cls} />;
      })}
    </div>
  );
}
