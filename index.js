import React from "react";
import { createRoot } from "react-dom/client";

/**
 * Simple generated spiral path (Archimedean spiral)
 * r = a + b * theta
 * produce SVG path string centered in the viewbox
 */
function generateSpiralPath(width, height, turns = 6, pointsPerTurn = 180, spacing = 8) {
  const centerX = width / 2;
  const centerY = height / 2;
  const maxTheta = turns * Math.PI * 2;
  const step = (Math.PI * 2) / pointsPerTurn;
  const a = 0; // start radius
  const b = spacing / (2 * Math.PI); // radial spacing per radian

  let d = "";
  for (let theta = 0; theta <= maxTheta; theta += step) {
    const r = a + b * theta;
    const x = centerX + r * Math.cos(theta - Math.PI / 2);
    const y = centerY + r * Math.sin(theta - Math.PI / 2);
    d += (theta === 0 ? `M ${x.toFixed(2)} ${y.toFixed(2)}` : ` L ${x.toFixed(2)} ${y.toFixed(2)}`);
  }

  // add a small decorative flourish at the center
  d += ` M ${centerX} ${centerY - 6} Q ${centerX + 10} ${centerY - 18} ${centerX + 22} ${centerY - 4}`;
  return d;
}

function SpiralSVG() {
  const ref = React.useRef(null);
  const wrapperRef = React.useRef(null);

  React.useEffect(() => {
    const svgEl = ref.current;
    const wrapper = wrapperRef.current;
    if (!svgEl) return;

    // produce a path sized to the svg viewBox (800x800)
    const width = 800;
    const height = 800;
    const d = generateSpiralPath(width, height, 7, 240, 14);
    const pathEl = svgEl.querySelector("path.spiral-path");
    pathEl.setAttribute("d", d);

    // compute length and setup stroke dash for draw animation
    const length = pathEl.getTotalLength();
    pathEl.style.strokeDasharray = length;
    pathEl.style.strokeDashoffset = String(length);

    // trigger draw (allow paint)
    requestAnimationFrame(() => {
      pathEl.classList.add("drawn");
    });

    // make SVG responsive: scale wrapper to available width while keeping aspect ratio
    function fit() {
      const rect = wrapper.getBoundingClientRect();
      const size = Math.min(rect.width, rect.height);
      svgEl.style.width = `${size}px`;
      svgEl.style.height = `${size}px`;
    }
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(wrapper);
    return () => ro.disconnect();
  }, []);

  return (
    <div ref={wrapperRef} style={{ display: "flex", justifyContent: "center", alignItems: "center", padding: 20 }}>
      <svg ref={ref} viewBox="0 0 800 800" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Generative spiral">
        <path
          className="spiral-path"
          fill="none"
          stroke="#EAB308"
          strokeWidth="10"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

function App() {
  return (
    <div style={{ minHeight: "100vh", display: "grid", placeItems: "center" }}>
      <div style={{ width: "min(90vw, 800px)", height: "min(90vh, 800px)" }}>
        <SpiralSVG />
      </div>
    </div>
  );
}

const container = document.getElementById("root");
const root = createRoot(container);
root.render(<App />);
