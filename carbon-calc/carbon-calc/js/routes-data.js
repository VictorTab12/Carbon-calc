/* Base simples de rotas brasileiras com distâncias aproximadas (km) */
const RoutesDB = (function(){
  const routes = [
    ['São Paulo','Rio de Janeiro',430],
    ['São Paulo','Belo Horizonte',586],
    ['Rio de Janeiro','Belo Horizonte',440],
    ['Brasília','Goiânia',200],
    ['Fortaleza','Natal',530],
    ['Curitiba','Porto Alegre',710],
    ['Manaus','Belém',1250],
    ['Salvador','Maceió',600],
    ['Recife','João Pessoa',120],
    ['São Paulo','Curitiba',408],
    ['Brasília','São Paulo',1000],
    ['Rio de Janeiro','Salvador',1626],
    ['Fortaleza','Recife',780],
    ['Porto Alegre','Curitiba',710],
    ['Brasília','Fortaleza',2300]
  ];

  function normalize(s){return s.trim().normalize('NFKD').replace(/\p{Diacritic}/gu,'');}

  return {
    getAllCities(){
      const set = new Set();
      routes.forEach(r=>{set.add(r[0]);set.add(r[1])});
      return [...set].sort((a,b)=>a.localeCompare(b,'pt-BR'));
    },
    findDistance(origin,destination){
      if(!origin||!destination) return null;
      origin = normalize(origin); destination = normalize(destination);
      for(const r of routes){
        if(normalize(r[0])===origin && normalize(r[1])===destination) return r[2];
        if(normalize(r[1])===origin && normalize(r[0])===destination) return r[2];
      }
      return null;
    }
  };
})();
