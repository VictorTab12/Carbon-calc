document.addEventListener('DOMContentLoaded',()=>{
  populateDatalist();
  setupDistanceAutofill();

  // Inicializa tema salvo (light / dark)
  const themeBtn = document.getElementById('theme-toggle');
  const currentTheme = localStorage.getItem('carboncalc-theme') || 'dark';
  if(currentTheme === 'light') document.documentElement.classList.add('light-theme');
  if(themeBtn){
    const icon = themeBtn.querySelector('.theme-icon');
    if(icon) icon.textContent = document.documentElement.classList.contains('light-theme') ? '☀️' : '🌙';
    themeBtn.addEventListener('click', ()=>{
      const isLight = document.documentElement.classList.toggle('light-theme');
      localStorage.setItem('carboncalc-theme', isLight ? 'light' : 'dark');
      if(icon) icon.textContent = isLight ? '☀️' : '🌙';
    });
  }

  const form = document.getElementById('calculator-form');
  const btn = document.getElementById('calculate');
  const distance = document.getElementById('distance');

  form.addEventListener('submit', async e=>{
    e.preventDefault();
    try{
      const origin = document.getElementById('origin').value;
      const destination = document.getElementById('destination').value;
      const manual = document.getElementById('manual-distance').checked;
      
      if(!origin || !destination){
        alert('Preencha origem e destino');
        return;
      }

      // Se não está em modo manual, tenta buscar distância da API
      if(!manual && !distance.value){
        UI.showLoading(btn);
        btn.textContent = '📡 Buscando distância...';
        
        const apiDistance = await getDistanceFromAPI(origin, destination);
        if(apiDistance === null){
          UI.hideLoading(btn);
          alert('Não consegui encontrar a distância. Tente inserir manualmente.');
          return;
        }
        distance.value = apiDistance;
      }

      const distanceVal = Number(distance.value) || 0;
      const mode = document.querySelector('input[name="mode"]:checked').value;

      if(distanceVal <= 0){
        UI.hideLoading(btn);
        alert('Insira uma distância válida (maior que 0)');
        return;
      }

      UI.showElement('results'); 
      UI.hideElement('comparison'); 
      UI.hideElement('carbon-credits');
      UI.showLoading(btn);
      btn.textContent = '⚡ Calculando...';

      // Simula processamento
      setTimeout(()=>{
        const kg = Calculator.calculateEmission(mode, distanceVal);
        const all = Calculator.calculateAllModes(distanceVal);
        UI.renderResults(mode, distanceVal, kg);
        UI.renderComparison(all);
        UI.renderCarbonCredits(kg);
        UI.hideLoading(btn);
      }, 1500);

    }catch(err){
      UI.hideLoading(btn);
      alert('Erro: '+err.message);
    }
  });
});
