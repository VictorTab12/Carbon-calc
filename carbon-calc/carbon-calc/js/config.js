const CONFIG = {
  EMISSION_FACTORS: {
    bicycle: 0.0,   // kg CO2 / km
    car: 0.12,
    bus: 0.089,
    truck: 0.96
  },
  TRANSPORT_MODES: {
    bicycle:{label:'Bicicleta', color:'#34d399'},
    car:{label:'Carro', color:'#10b981'},
    bus:{label:'Ônibus', color:'#3b82f6'},
    truck:{label:'Caminhão', color:'#f59e0b'}
  },
  CARBON_CREDIT:{
    kgPerCredit:1000, // 1 crédito = 1000 kg CO2
    priceBRL:50 // R$ por crédito
  },
  // API de Geocodificação
  GEOCODING_API: 'https://nominatim.openstreetmap.org/search',
  ROUTING_API: 'https://router.project-osrm.org/route/v1/driving',
  // Coordenadas de cidades brasileiras (fallback)
  CITY_COORDS: {
    'São Paulo': [-46.6333, -23.5505],
    'Rio de Janeiro': [-43.1729, -22.9068],
    'Belo Horizonte': [-43.9353, -19.9191],
    'Brasília': [-47.8822, -15.7975],
    'Goiânia': [-49.2643, -16.6869],
    'Fortaleza': [-38.5267, -3.7319],
    'Natal': [-35.2095, -5.7945],
    'Curitiba': [-49.2747, -25.4284],
    'Porto Alegre': [-51.2300, -30.0331],
    'Manaus': [-60.0217, -3.1190],
    'Belém': [-48.5044, -1.4558],
    'Salvador': [-38.5108, -12.9777],
    'Maceió': [-35.7350, -9.6658],
    'Recife': [-34.8811, -8.0467],
    'João Pessoa': [-34.8333, -7.1150],
    'Campo Grande': [-54.6469, -20.4428],
    'Cuiabá': [-56.0969, -15.6014],
    'Florianópolis': [-48.5477, -27.5949],
    'Vitória': [-40.3376, -20.3155],
    'São Luís': [-44.2986, -2.5307],
    'Teresina': [-42.8019, -5.0919],
    'Palmas': [-48.3308, -10.1846],
    'Aracaju': [-37.0731, -10.9472],
    'Campinas': [-47.0597, -22.9056],
    'Santo André': [-46.5385, -23.6639],
    'São Bernardo do Campo': [-46.5421, -23.6919],
    'Osasco': [-46.7919, -23.5329],
    'Niterói': [-43.1034, -22.8832],
    'Santos': [-46.3280, -23.9608],
    'Sorocaba': [-47.4676, -23.5015],
    'Ribeirão Preto': [-47.8069, -21.1699],
    'Uberlândia': [-48.2772, -18.9146],
    'Feira de Santana': [-38.9667, -12.2667],
    'Ananindeua': [-48.3646, -1.3651],
    'Santarém': [-54.6984, -2.4386],
    'Macapá': [-51.0500, 0.0355],
    'Rio Branco': [-67.8099, -9.9749],
    'Porto Velho': [-63.9023, -8.7612],
    'Boa Vista': [-60.6668, 2.8195],
    'Maringá': [-51.9333, -23.4200],
    'Juiz de Fora': [-43.3400, -21.7640],
    'Duque de Caxias': [-43.3086, -22.7857],
    'Bauru': [-49.0667, -22.3145],
    'Bragança Paulista': [-46.5359, -22.9502],
    'Itajaí': [-48.6546, -26.9106]
  }
};

function populateDatalist(){
  const list = document.getElementById('cities');
  if(!list) return;
  
  // Popula com cidades disponíveis
  const supportedContainer = document.getElementById('supported-cities-list');
  Object.keys(CONFIG.CITY_COORDS).forEach(city=>{
    const opt = document.createElement('option');
    opt.value = city;
    list.appendChild(opt);

    if(supportedContainer){
      const item = document.createElement('div');
      item.className = 'supported-city-item';
      item.textContent = city;
      supportedContainer.appendChild(item);
    }
  });
}

function normalizeString(s){
  if(!s) return '';
  return s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
}

async function geocodeCity(name){
  try{
    const url = `${CONFIG.GEOCODING_API}?q=${encodeURIComponent(name)}&format=json&limit=1&countrycodes=br`;
    const res = await fetch(url, {headers:{'Accept':'application/json'}});
    if(!res.ok) return null;
    const data = await res.json();
    if(Array.isArray(data) && data.length>0){
      const item = data[0];
      return [parseFloat(item.lon), parseFloat(item.lat)];
    }
    return null;
  }catch(err){
    console.warn('Geocoding falhou:', err);
    return null;
  }
}

async function findCoordsForCity(name){
  if(!name) return null;
  // Busca exata
  if(CONFIG.CITY_COORDS[name]) return CONFIG.CITY_COORDS[name];

  // Busca por normalização (sem acentos / case-insensitive)
  const norm = normalizeString(name);
  for(const key of Object.keys(CONFIG.CITY_COORDS)){
    if(normalizeString(key) === norm) return CONFIG.CITY_COORDS[key];
  }

  // Fallback: geocode via Nominatim
  const geocoded = await geocodeCity(name);
  return geocoded; // pode ser null
}

async function getDistanceFromAPI(origin, destination){
  try{
    // Obtém coordenadas (pode vir do banco local ou via geocoding)
    const originCoords = await findCoordsForCity(origin);
    const destCoords = await findCoordsForCity(destination);

    if(!originCoords || !destCoords){
      console.warn('Não foi possível obter coordenadas para as cidades informadas');
      return null;
    }

    // Chama API OSRM (gratuita, sem chave necessária)
    const url = `${CONFIG.ROUTING_API}/${originCoords[0]},${originCoords[1]};${destCoords[0]},${destCoords[1]}?overview=false`;

    const response = await fetch(url);
    if(!response.ok) throw new Error('Erro na API de roteamento');

    const data = await response.json();

    if(data.routes && data.routes.length > 0){
      const distanceKm = Math.round(data.routes[0].distance / 1000);
      return distanceKm;
    }

    return null;
  }catch(error){
    console.error('Erro ao buscar distância da API:', error);
    return null;
  }
}

function setupDistanceAutofill(){
  const origin = document.getElementById('origin');
  const destination = document.getElementById('destination');
  const distance = document.getElementById('distance');
  const manual = document.getElementById('manual-distance');

  async function tryFill(){
    if(manual.checked) return;

    const originVal = origin.value.trim();
    const destVal = destination.value.trim();

    if(!originVal || !destVal) {
      distance.value = '';
      UI.hideDistanceLoading(false);
      return;
    }

    // Indica que estamos buscando distância
    if(typeof UI !== 'undefined' && UI.showDistanceLoading) UI.showDistanceLoading();

    // Tenta API primeiro
    const apiDistance = await getDistanceFromAPI(originVal, destVal);
    if(apiDistance !== null){
      distance.value = apiDistance;
      if(typeof UI !== 'undefined' && UI.hideDistanceLoading) UI.hideDistanceLoading(true);
      return;
    }

    // Fallback para banco local (rotas pré-cadastradas)
    const localDistance = RoutesDB.findDistance(originVal, destVal);
    if(localDistance !== null){
      distance.value = localDistance;
      if(typeof UI !== 'undefined' && UI.hideDistanceLoading) UI.hideDistanceLoading(true);
      return;
    }

    // Nada encontrado
    distance.value = '';
    if(typeof UI !== 'undefined' && UI.hideDistanceLoading) UI.hideDistanceLoading(false);
  }

  [origin, destination].forEach(el => {
    if(!el) return;
    // Responde quando usuário digita, seleciona do datalist ou perde foco
    el.addEventListener('input', tryFill);
    el.addEventListener('change', tryFill);
    el.addEventListener('blur', tryFill);
  });
  
  manual.addEventListener('change', ()=>{
    distance.readOnly = !manual.checked;
    if(!manual.checked) tryFill();
  });
}

