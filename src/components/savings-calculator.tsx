"use client";

import { useMemo, useState } from "react";

type Option = {
  slug: string;
  name: string;
  usPriceUsd: number;
  indiaPriceInr: number;
  stayDays: number;
};

const INR_PER_USD = 88;
const FLIGHTS_INR = 1_60_000;
const STAY_PER_NIGHT_INR = 5_500;

function inr(value: number): string {
  if (value >= 1_00_00_000) return `₹${(value / 1_00_00_000).toFixed(2)} crore`;
  if (value >= 1_00_000) return `₹${(value / 1_00_000).toFixed(1)} lakh`;
  return `₹${value.toLocaleString("en-IN")}`;
}

export function SavingsCalculator({ options }: { options: Option[] }) {
  const [slug, setSlug] = useState(options[0]?.slug ?? "");
  const [usPrice, setUsPrice] = useState<number>(options[0]?.usPriceUsd ?? 0);

  const selected = useMemo(() => options.find((o) => o.slug === slug), [options, slug]);

  const result = useMemo(() => {
    const indiaPackage = selected?.indiaPriceInr ?? 0;
    const nights = (selected?.stayDays ?? 0) + 4;
    const travel = FLIGHTS_INR + nights * STAY_PER_NIGHT_INR;
    const usInInr = usPrice * INR_PER_USD;
    const indiaTotal = indiaPackage + travel;
    const saving = usInInr - indiaTotal;
    const pct = usInInr > 0 ? Math.round((saving / usInInr) * 100) : 0;
    return { usInInr, indiaPackage, travel, indiaTotal, saving, pct, nights };
  }, [selected, usPrice]);

  return (
    <div className="card card-lg">
      <h3>Estimate your savings</h3>
      <div className="field">
        <label htmlFor="calc-treatment">Treatment</label>
        <select
          id="calc-treatment"
          value={slug}
          onChange={(e) => {
            const next = options.find((o) => o.slug === e.target.value);
            setSlug(e.target.value);
            if (next) setUsPrice(next.usPriceUsd);
          }}
        >
          {options.map((o) => (
            <option key={o.slug} value={o.slug}>{o.name}</option>
          ))}
        </select>
      </div>
      <div className="field">
        <label htmlFor="calc-us-price">Typical US price you were quoted (USD)</label>
        <input
          id="calc-us-price"
          type="number"
          min={0}
          value={usPrice}
          onChange={(e) => setUsPrice(Number(e.target.value) || 0)}
        />
      </div>
      <table>
        <tbody>
          <tr>
            <td>US price, converted at ₹{INR_PER_USD}/USD</td>
            <td className="num">{inr(result.usInInr)}</td>
          </tr>
          <tr>
            <td>India hospital package</td>
            <td className="num">{inr(result.indiaPackage)}</td>
          </tr>
          <tr>
            <td>Flights and stay ({result.nights} nights)</td>
            <td className="num">{inr(result.travel)}</td>
          </tr>
          <tr>
            <td><strong>India, all-in</strong></td>
            <td className="num"><strong>{inr(result.indiaTotal)}</strong></td>
          </tr>
        </tbody>
        <tfoot>
          <tr>
            <td>
              <strong>Estimated saving</strong>{" "}
              <span className="muted small">(indicative, not binding)</span>
            </td>
            <td className="num">
              <strong style={{ color: "var(--teal-dark)" }}>
                {result.saving > 0 ? `${inr(result.saving)} · ${result.pct}%` : "—"}
              </strong>
            </td>
          </tr>
        </tfoot>
      </table>
      <p className="disclaimer">
        Estimates only. Your itemised quote from the hospital is what counts; travel
        figures assume two return flights and a guest-house stay near the hospital.
      </p>
    </div>
  );
}
