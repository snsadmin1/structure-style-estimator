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
    bathroom: { 
      label: "Full Bathroom Renovation", 
      unit: "bathroom", 
      includedSqft: 40,
      basic: [9000, 13000],
      basicExtra: [75, 125],
      mid: [13000, 20000],
      midExtra: [125, 200],
      high: [20000, 32000],
      highExtra: [200, 350]
    },
    halfBath: { label: "Half Bath / Powder Room", unit: "project", basic: [3500, 6000], mid: [6000, 10000], high: [10000, 16000] },
  
    kitchen: { label: "Kitchen Renovation", unit: "sqft", basic: [90, 140], mid: [140, 210], high: [210, 315] },
  
    addition: { label: "Addition", unit: "sqft", basic: [150, 175], mid: [175, 200], high: [200, 250] },
  
    newBuild: { label: "New Build", unit: "sqft", basic: [140, 180], mid: [180, 240], high: [240, 320] },
  
    renovation: { label: "General Renovation", unit: "sqft", basic: [30, 55], mid: [55, 90], high: [90, 150] },
  
    flooring: { label: "Flooring", unit: "sqft", basic: [4, 7], mid: [7, 11], high: [11, 18] },
  
    roof: { label: "Roof Replacement", unit: "sqft", basic: [3.5, 6], mid: [6, 9], high: [9, 14] },
  
    door: { label: "Door Install / Replacement", unit: "each", basic: [250, 450], mid: [450, 900], high: [900, 1800] },
  
    window: { 
      label: "Window Replacement", 
      unit: "each", 
      basic: [450, 700], 
      mid: [700, 1100], 
      high: [1100, 1900] 
    },
    
    windowNew: { 
      label: "New Construction Windows", 
      unit: "each", 
      basic: [550, 800], 
      mid: [800, 1200], 
      high: [1200, 2000] 
    },
  
    deck: { label: "Deck Build / Rebuild", unit: "sqft", basic: [25, 40], mid: [40, 65], high: [65, 100] },
  
    basement: { label: "Basement Finish", unit: "sqft", basic: [40, 65], mid: [65, 110], high: [110, 180] },
  
    painting: { label: "Interior Painting", unit: "sqft", basic: [1.5, 2.5], mid: [2.5, 4], high: [4, 6] },
  
    drywall: { 
      label: "Drywall / Finish Work", 
      unit: "sheet", 
      basic: [45, 45], 
      mid: [45, 45], 
      high: [45, 45] 
    },
  
    trim: { label: "Trim / Finish Carpentry", unit: "linear ft", basic: [4, 8], mid: [8, 15], high: [15, 28] },
  
    siding: { label: "Siding", unit: "sqft", basic: [4, 7], mid: [7, 12], high: [12, 20] },
  
    plumbing: { label: "Plumbing Work", unit: "fixture", basic: [800, 900], mid: [900, 1100], high: [1100, 2000] },
  
    electrical: { label: "Electrical Work", unit: "opening/item", basic: [125, 250], mid: [250, 500], high: [500, 1100] },
  
    concrete: { 
      label: "Concrete Work", 
      unit: "sqft", 
      basic: [8, 12], 
      mid: [12, 18], 
      high: [18, 30] 
    },
    
    smallJob: { label: "Small Job / Handyman Work", unit: "project", basic: [350, 700], mid: [700, 1800], high: [1800, 4000] },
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

    if (item.unit === "bathroom") {
      const base = item[finish];
      const extra = item[finish + "Extra"];
      const included = item.includedSqft || 40;
      const extraSqft = Math.max(0, sqft - included);

      baseLow = base[0] + (extraSqft * extra[0]);
      baseHigh = base[1] + (extraSqft * extra[1]);
    } else if (item.unit === "sqft") {
      baseLow = range[0] * sqft;
      baseHigh = range[1] * sqft;
    } else {
      baseLow = range[0] * quantity;
      baseHigh = range[1] * quantity;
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
  const usesSqft = result.item.unit === "sqft" || result.item.unit === "bathroom";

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

        {usesSqft ? (
          <>
            <label>Square Feet</label>
            <input type="number" value={sqft} onChange={(e) => setSqft(Number(e.target.value))} />
          </>
        ) : (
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