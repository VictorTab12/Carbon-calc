const UI = (function(){
  const fmt = new Intl.NumberFormat('pt-BR', {maximumFractionDigits: 2});
  const fmtCurrency = new Intl.NumberFormat('pt-BR', {style: 'currency', currency: 'BRL'});

  function formatNumber(n) {
    return fmt.format(Number(n));
  }

  function formatCurrency(n) {
    return fmtCurrency.format(Number(n));
  }

  function showElement(id) {
    const el = document.getElementById(id);
    if(el) el.classList.remove('hidden');
  }

  function hideElement(id) {
    const el = document.getElementById(id);
    if(el) el.classList.add('hidden');
  }

  function scrollToElement(id) {
    const el = document.getElementById(id);
    if(el) el.scrollIntoView({behavior: 'smooth', block: 'start'});
  }

  function showLoading(button) {
    button.disabled = true;
    button.innerHTML = '<span class="btn-icon">⏳</span><span class="btn-text">Processando...</span>';
  }

  function hideLoading(button) {
    button.disabled = false;
    button.innerHTML = '<span class="btn-icon">⚡</span><span class="btn-text">Calcular Agora</span>';
  }

  function showDistanceLoading() {
    const status = document.getElementById('distance-status');
    if(status) {
      status.textContent = '📡 Buscando...';
      status.setAttribute('aria-busy', 'true');
    }
  }

  function hideDistanceLoading(success = true) {
    const status = document.getElementById('distance-status');
    if(status) {
      status.setAttribute('aria-busy', 'false');
      if(success) {
        status.textContent = '✓ Encontrada';
        setTimeout(() => {if(status) status.textContent = '';}, 2000);
      } else {
        status.textContent = '✗ Não encontrada';
        status.style.color = '#ff3366';
      }
    }
  }

  function renderResults(mode, distance, kg) {
    const resultsWrapper = document.getElementById('results-wrapper');
    const results = document.getElementById('results');
    
    showElement('results-wrapper');
    showElement('results');
    
    const container = document.getElementById('result-cards');
    if(!container) return;
    
    container.innerHTML = '';
    const origin = document.getElementById('origin').value;
    const dest = document.getElementById('destination').value;
    
    const el = document.createElement('div');
    el.className = 'card-result';
    el.setAttribute('role', 'status');
    el.setAttribute('aria-label', 'Resultado do cálculo');
    
    el.innerHTML = `
      <strong>📍 Rota</strong>
      ${origin} → ${dest}<br><br>
      <strong>📏 Distância</strong>
      ${formatNumber(distance)} km<br><br>
      <strong>🚗 Modo de Transporte</strong>
      ${CONFIG.TRANSPORT_MODES[mode].label}<br><br>
      <strong>💨 Emissão de CO₂</strong>
      <span style="color:#00ff88;font-weight:600;font-size:1.1em">${formatNumber(kg)} kg</span>
    `;
    
    container.appendChild(el);
    scrollToElement('results');
  }

  function renderComparison(allModes) {
    showElement('comparison');
    
    const grid = document.getElementById('comparison-grid');
    if(!grid) return;
    
    grid.innerHTML = '';
    const values = Object.values(allModes);
    const max = Math.max(...values);
    
    Object.entries(allModes).forEach(([mode, kg]) => {
      const wrap = document.createElement('div');
      const percentage = max > 0 ? ((kg / max) * 100) : 0;
      
      wrap.setAttribute('role', 'article');
      wrap.setAttribute('aria-label', `Comparação - ${CONFIG.TRANSPORT_MODES[mode].label}`);
      
      wrap.innerHTML = `
        <strong>${CONFIG.TRANSPORT_MODES[mode].label}</strong>
        <span style="color:var(--color-text-secondary);font-size:0.85rem;display:block;margin-bottom:0.5rem">${formatNumber(kg)} kg CO₂</span>
        <div class="bar" style="background:${CONFIG.TRANSPORT_MODES[mode].color};width:${percentage}%;opacity:0.8"></div>
      `;
      grid.appendChild(wrap);
    });
  }

  function renderCarbonCredits(kg) {
    showElement('carbon-credits');
    
    const credits = Calculator.calculateCarbonCredits(kg);
    const price = Calculator.estimateCreditPrice(credits);
    
    const container = document.getElementById('credits');
    if(!container) return;
    
    container.innerHTML = '';
    const el = document.createElement('div');
    el.className = 'card-result';
    el.setAttribute('role', 'status');
    
    el.innerHTML = `
      <strong>🌍 Créditos Necessários</strong>
      <span style="color:#00ffff;font-weight:600;font-size:1.1em;display:block;margin:0.5rem 0">${credits} créditos</span><br>
      <strong>💵 Estimativa de Preço</strong>
      <span style="color:#00ff88;font-weight:600;font-size:1.1em;display:block;margin:0.5rem 0">${formatCurrency(price)}</span><br>
      <small style="color:#6b7280;display:block;margin-top:1rem;line-height:1.6">
        Baseado em 1 crédito = 1000 kg CO₂ • R$ ${CONFIG.CARBON_CREDIT.priceBRL}/crédito<br>
        <em>* Valores aproximados para referência</em>
      </small>
    `;
    
    container.appendChild(el);
  }

  return {
    formatNumber,
    formatCurrency,
    showElement,
    hideElement,
    scrollToElement,
    showLoading,
    hideLoading,
    showDistanceLoading,
    hideDistanceLoading,
    renderResults,
    renderComparison,
    renderCarbonCredits
  };
})();
