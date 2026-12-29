// De bandgrafiek: per jaar een balk van Fwd PE Low tot Fwd PE High

// SVG-elementen maak je met createElementNS in plaats van createElement
function vorm(soort, eigenschappen, tekst) {
    const element = document.createElementNS("http://www.w3.org/2000/svg", soort);
    for (const [naam, waarde] of Object.entries(eigenschappen)) {
      element.setAttribute(naam, waarde);
    }
    if (tekst !== undefined) element.textContent = tekst;
    return element;
  }
  
  export function maakBandgrafiek(tabel) {
    // Alleen de jaren die beide waarden hebben
    const jaren = tabel.filter((j) => j.fwdPeLaag !== null && j.fwdPeHoog !== null);
  
    const svg = vorm("svg", { viewBox: "0 0 800 240", class: "bandgrafiek" });
    if (jaren.length === 0) return svg; // niets te tekenen (blijft leeg)
  
    const hoogste = Math.max(...jaren.map((j) => j.fwdPeHoog));
    // Van PE-waarde naar hoogte: in SVG is y = 0 bovenaan
    const y = (waarde) => 210 - (waarde / hoogste) * 190;
  
    // Drie hulplijnen met hun getal: 0, de helft en het hoogste
    for (const waarde of [0, hoogste / 2, hoogste]) {
      svg.append(vorm("line", { x1: 45, x2: 800, y1: y(waarde), y2: y(waarde), stroke: "#ddd" }));
      svg.append(vorm("text", { x: 38, y: y(waarde) + 4, "text-anchor": "end" }, waarde.toFixed(0)));
    }
  
    const vak = 755 / jaren.length; // breedte die elk jaar krijgt
  
    jaren.forEach((j, i) => {
      const midden = 45 + vak * i + vak / 2;
      const breedte = Math.min(vak * 0.6, 30);
      svg.append(vorm("rect", {
        x: midden - breedte / 2,
        y: y(j.fwdPeHoog), // bovenkant van de balk
        width: breedte,
        height: y(j.fwdPeLaag) - y(j.fwdPeHoog),
        fill: j.schatting ? "#d6e2f5" : "#9db8e0", // lopend jaar lichter
      }));
      // Jaartal kort ('24), zodat ook veel jaren naast elkaar passen
      svg.append(vorm("text", { x: midden, y: 230, "text-anchor": "middle" }, "'" + String(j.jaar).slice(2)));
    });
  
    return svg;
  }