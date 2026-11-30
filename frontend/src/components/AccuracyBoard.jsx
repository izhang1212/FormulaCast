import { NAME, predictedPosition, predictedRanks, teamColor } from "../config";
import CircuitSVG from "./CircuitSVG";

export default function AccuracyBoard({ race, limit }) {
  const ranked = predictedRanks(race.drivers);
  const rows = limit ? race.drivers.slice(0, limit) : race.drivers;
  const finished = race.drivers.filter(d => d.actual != null);
  const errs = finished.map(d => Math.abs(predictedPosition(d) - d.actual));
  const mae = errs.length ? errs.reduce((a, b) => a + b, 0) / errs.length : 0;
  const w3 = errs.length ? Math.round(errs.filter(e => e <= 3).length / errs.length * 100) : 0;
  const topTenActuals = finished.filter(d => d.actual <= 10);
  const exact = topTenActuals.length
    ? Math.round(topTenActuals.filter(d => ranked[d.driver] === d.actual).length / topTenActuals.length * 100)
    : 0;
  const predictedPodium = new Set(finished.filter(d => ranked[d.driver] <= 3).map(d => d.driver));
  const actualPodium = new Set(finished.filter(d => d.actual <= 3).map(d => d.driver));
  const podiumHits = [...predictedPodium].filter(driver => actualPodium.has(driver)).length;
  const predictedPoints = new Set(finished.filter(d => ranked[d.driver] <= 10).map(d => d.driver));
  const actualPoints = new Set(finished.filter(d => d.actual <= 10).map(d => d.driver));
  const pointsHits = [...predictedPoints].filter(driver => actualPoints.has(driver)).length;

  return (
    <div className="board">
      <div className="bhead">
        <CircuitSVG track={race.track} className="circuit" />
        <div className="meta"><h4>{race.name}</h4><div className="loc">{race.loc}</div></div>
        <span className="pill official">Official grid</span>
      </div>
      <div className="bfoot bstats">
        <div className="stat"><span className="k">Mean abs error</span><span className="v">{mae.toFixed(2)} <small>pos</small></span></div>
        <div className="stat"><span className="k">Within 3</span><span className="v">{w3}<small>%</small></span></div>
        <div className="stat"><span className="k">Podium hit rate</span><span className="v">{podiumHits}<small>/3</small></span></div>
        <div className="stat"><span className="k">Points match</span><span className="v">{pointsHits}<small>/10</small></span></div>
        <div className="stat"><span className="k">Top 10 exact</span><span className="v">{exact}<small>%</small></span></div>
        <div className="stat grid-stat"><span className="k">Grid</span>
          <span className="v" style={{ color: "#36d399", fontSize: 16, letterSpacing: ".05em" }}>OFFICIAL</span></div>
      </div>
      <div className="cols acc"><span>#</span><span>Driver</span><span>P Rank</span><span>Pred</span><span>Actual</span><span>Err</span></div>
      {rows.map((d, i) => {
        const dnf = d.actual == null;
        const e = dnf ? null : Math.abs(predictedPosition(d) - d.actual);
        const cls = dnf ? "bad" : e <= 1.5 ? "good" : e <= 3.5 ? "mid" : "bad";
        return (
          <div className="row acc" key={d.driver}>
            <div className="pos">{i + 1}</div>
            <div className="drv">
              <span className="tick" style={{ background: teamColor(race.year, d.driver) }} />
              <span className="abbr">{d.driver}</span>
              <span className="full">{NAME[d.driver] || ""}</span>
            </div>
            <div className="rank">{ranked[d.driver]}</div>
            <div className="epos" title={`Expected ${d.expected_position.toFixed(1)}`}>P{predictedPosition(d)}</div>
            <div className="act">{dnf ? "DNF" : "P" + d.actual}</div>
            <div className={`err ${cls}`}>{dnf ? "DNF" : Number.isInteger(e) ? e : e.toFixed(1)}</div>
          </div>
        );
      })}
    </div>
  );
}
