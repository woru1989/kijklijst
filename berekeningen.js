// Alle formules uit ONTWERP.md op één plek

// Uitkomst als breuk: -0.034 betekent 3,4% onder het doel
export function afstandTotDoel(koers, doel) {
    return (koers - doel) / doel;
  }
  
  export function doelprijs(multiple, eps) {
    return multiple * eps;
  }
  
  // Koers-winstverhouding. Geen zinvol getal zonder positieve winst
  export function pe(koers, eps) {
    if (eps === null || eps <= 0) return null;
    return koers / eps;
  }