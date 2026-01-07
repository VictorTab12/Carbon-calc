const Calculator = (function(){
  function calculateEmission(mode, distanceKm){
    const factor = CONFIG.EMISSION_FACTORS[mode] ?? 0;
    const kg = Number(distanceKm || 0) * Number(factor);
    return Number(kg.toFixed(3));
  }

  function calculateAllModes(distanceKm){
    const res = {};
    for(const m of Object.keys(CONFIG.EMISSION_FACTORS)){
      res[m] = calculateEmission(m,distanceKm);
    }
    return res;
  }

  function calculateSavings(baseMode, compareMode, distanceKm){
    const base = calculateEmission(baseMode,distanceKm);
    const comp = calculateEmission(compareMode,distanceKm);
    if(base===0) return null;
    const pct = ((base-comp)/base)*100;
    return Number(pct.toFixed(1));
  }

  function calculateCarbonCredits(kgCO2){
    const credits = Number(kgCO2) / CONFIG.CARBON_CREDIT.kgPerCredit;
    return Number(credits.toFixed(4));
  }

  function estimateCreditPrice(credits){
    return Number((credits * CONFIG.CARBON_CREDIT.priceBRL).toFixed(2));
  }

  return {calculateEmission,calculateAllModes,calculateSavings,calculateCarbonCredits,estimateCreditPrice};
})();
