import React, { useState } from "react";
import "./style.css";

export default function App() {
  const [jobType, setJobType] = useState("bathroom");
  const [sqft, setSqft] = useState(50);
  const [quantity, setQuantity] = useState(1);
  const [finish, setFinish] = useState("mid");
  const [layoutChange, setLayoutChange] = useState(false);
  const [oldHome, setOldHome] = useState(false);
  const [structural, setStructural] = useState(false);
  const [margin, setMargin] = useState(35);
  const [contingency, setContingency] = useState(10);

  const pricing = {
    bathroom: { label: "Full Bathroom Renovation", unit: "project", basic: [18000, 26000], mid: [25000, 38000], high: [40000, 65000] },
    halfBath: { label: "Half Bath / Powder Room", unit: "project", basic: [9000, 15000], mid: [14000, 22000], high: [22000, 35000] },
    kitchen: { label: "Kitchen Renovation", unit: "sqft", basic: [175, 275], mid: [275, 450], high: [450, 700] },
    addition: { label: "Addition", unit: "sqft", basic: [225, 275], mid: [275, 325], high: [325, 400] },
    newBuild: { label: "New Build", unit: "sqft", basic: [225, 325], mid: [325, 475], high: [475, 700] },
    renovation: { label: "General Renovation", unit: "sqft", basic: [75, 125], mid: [125, 225], high: [225, 375] },
    flooring: { label: "Flooring", unit: "sqft", basic: [8, 14], mid: [14, 24], high: [24, 40] },
    roof: { label: "Roof Replacement", unit: "sqft", basic: [7, 10], mid: [10, 15], high: [15, 22] },
    door: { label: "Door Install / Replacement", unit: "each", basic: [450, 900], mid: [900, 1800], high: [1800, 3500] },
    window: { label: "Window Replacement", unit: "each", basic: [650, 1100], mid: [1100, 1800], high: [1800, 3000] },
    deck: { label: "Deck Build / Rebuild", unit: "sqft", basic: [45, 70], mid: [70, 110], high: [110, 175] },
    basement: { label: "Basement Finish", unit: "sqft", basic: [75, 125], mid: [125, 200], high: [200, 325] },
    painting: { label: "Interior Painting", unit: "sqft", basic: [3, 5], mid: [5, 8], high: [8, 12] },
    drywall: { label: "Drywall / Finish Work", unit: "sqft", basic: [4, 7], mid: [7, 11], high: [11, 16] },
    trim: { label: "Trim / Finish Carpentry", unit: "linear ft", basic: [8, 15], mid: [15, 30], high: [30, 55] },
    siding: { label: "Siding", unit: "sqft", basic: [8, 14], mid: [14, 24], high: [24, 40] },
    plumbing: { label: "Plumbing Work", unit: "fixture", basic: [650, 1200], mid: [1200, 2500], high: [2500, 5000] },
    electrical: { label: "Electrical Work", unit: "opening/item", basic: [250, 500], mid: [500, 1000], high: [1000, 2500] },
    smallJob: { label: "Small Job / Handyman Work", unit: "project", basic: [750, 1500], mid: [1500, 3500], high: [3500, 7500] },
  };

  function money(num) {
    return num.toLocaleString("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    });
  }

  function calculate() {
    const item = pricing[jobType];
    const range = item[finish];

    let baseLow = 0;
    let baseHigh = 0;

    if (item.unit === "project") {
      baseLow = range[0] * quantity;
      baseHigh = range[1] * quantity;
    } else if (item.unit === "each" || item.unit === "fixture" || item.unit === "opening/item" || item.unit === "linear ft") {
      baseLow = range[0] * quantity;
      baseHigh = range[1] * quantity;
    } else {
      baseLow = range[0] * sqft;
      baseHigh = range[1] * sqft;
    }

    if (layoutChange) {
      baseLow += baseLow * 0.12;
      baseHigh += baseHigh * 0.22;
    }

    if (oldHome) {
      baseLow += baseLow * 0.08;
      baseHigh += baseHigh * 0.18;
    }

    if (structural) {
      baseLow += baseLow * 0.15;
      baseHigh += baseHigh * 0.30;
    }

    const withContingencyLow = baseLow * (1 + contingency / 100);
    const withContingencyHigh = baseHigh * (1 + contingency / 100);

    const sellLow = withContingencyLow / (1 - margin / 100);
    const sellHigh = withContingencyHigh / (1 - margin / 100);

    const midpoint = (sellLow + sellHigh) / 2;
    const estimatedCost = (withContingencyLow + withContingencyHigh) / 2;
    const estimatedProfit = midpoint - estimatedCost;

    return {
      item,
      sellLow,
      sellHigh,
      midpoint,
      estimatedCost,
      estimatedProfit,
    };
  }

  const result = calculate();

  return (
    <div className="app">
      <div className="header">
        <h1>Structure & Style Estimator</h1>
        <p>Fast NJ walkthrough pricing calculator</p>
      </div>

      <div className="card">
        <label>Project Type</label>
        <select value={jobType} onChange={(e) => setJobType(e.target.value)}>
          {Object.keys(pricing).map((key) => (
            <option key={key} value={key}>
              {pricing[key].label}
            </option>
          ))}
        </select>

        {["sqft"].includes(result.item.unit) && (
          <>
            <label>Square Feet</label>
            <input type="number" value={sqft} onChange={(e) => setSqft(Number(e.target.value))} />
          </>
        )}

        {!["sqft"].includes(result.item.unit) && (
          <>
            <label>Quantity ({result.item.unit})</label>
            <input type="number" value={quantity} onChange={(e) => setQuantity(Number(e.target.value))} />
          </>
        )}

        <label>Finish Level</label>
        <select value={finish} onChange={(e) => setFinish(e.target.value)}>
          <option value="basic">Basic</option>
          <option value="mid">Mid-Level</option>
          <option value="high">High-End</option>
        </select>

        <label>Target Gross Margin %</label>
        <input type="number" value={margin} onChange={(e) => setMargin(Number(e.target.value))} />

        <label>Contingency %</label>
        <input type="number" value={contingency} onChange={(e) => setContingency(Number(e.target.value))} />

        <div className="checks">
          <label><input type="checkbox" checked={layoutChange} onChange={(e) => setLayoutChange(e.target.checked)} /> Layout / trade changes</label>
          <label><input type="checkbox" checked={oldHome} onChange={(e) => setOldHome(e.target.checked)} /> Older home / unknowns</label>
          <label><input type="checkbox" checked={structural} onChange={(e) => setStructural(e.target.checked)} /> Structural complexity</label>
        </div>
      </div>

      <div className="result">
        <p>Walkthrough Price Range</p>
        <h2>{money(result.sellLow)} – {money(result.sellHigh)}</h2>

        <div className="grid">
          <div>
            <span>Midpoint</span>
            <strong>{money(result.midpoint)}</strong>
          </div>
          <div>
            <span>Est. Cost</span>
            <strong>{money(result.estimatedCost)}</strong>
          </div>
          <div>
            <span>Profit</span>
            <strong>{money(result.estimatedProfit)}</strong>
          </div>
        </div>
      </div>

      <div className="script">
        <h3>Client Script</h3>
        <p>
          Based on what I’m seeing, this {result.item.label.toLowerCase()} is realistically in the{" "}
          <strong>{money(result.sellLow)} to {money(result.sellHigh)}</strong> range depending on final selections,
          township requirements, access, and anything hidden once the space is opened up. If that range works, we can
          put together a detailed estimate and lock in the exact scope.
        </p>
      </div>
    </div>
  );
}