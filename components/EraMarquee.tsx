const YEARS = ["2013", "2017", "2018", "2019", "2020", "2021", "2022", "2023", "2024", "2025", "2026"];

export function EraMarquee() {
  const row = (
    <div className="marquee-row" aria-hidden>
      {YEARS.map((year) => (
        <span key={year} className="marquee-item">
          <span className="marquee-year">{year}</span>
          <span className="marquee-dot">◆</span>
        </span>
      ))}
      <span className="marquee-item marquee-label">
        13.6 years of market history
        <span className="marquee-dot">◆</span>
      </span>
    </div>
  );

  return (
    <div className="marquee">
      <div className="marquee-track">
        {row}
        {row}
      </div>
    </div>
  );
}
