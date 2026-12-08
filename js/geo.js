(function(root){
  const COORDS = { torino:[-26.3044,-48.8456], renato:[-26.2890,-48.8290], siam:[-26.3260,-48.8570], bosque:[-26.2780,-48.8700], lume:[-26.3150,-48.8380], recanto:[-26.3400,-48.8100], bufalo:[-26.2950,-48.8820], verde:[-26.3330,-48.8650],
    'cozinha-da-vila':[-26.3162,-48.8337], 'quintal-do-vale':[-23.0365,-45.5748] };
  const BASE_RADIUS = { torino:5, renato:8, siam:6, bosque:4, lume:5, recanto:6, bufalo:5, verde:4 };
  const BASE_NAMES = { torino:'Osteria Torino', renato:'Chef Renato Aveiro', siam:'Casa Siam', bosque:'Padaria do Bosque', lume:'Confeitaria Lume', recanto:'Recanto Mineiro', bufalo:'Búfalo Burgers', verde:'Verde Vivo' };
  const coordsOf = id => Object.hasOwn(COORDS, id) ? COORDS[id] : null;
  const isPoint = p => Array.isArray(p) && p.length === 2 && p.every(Number.isFinite) && Math.abs(p[0]) <= 90 && Math.abs(p[1]) <= 180;
  const asNumber = value => value == null || String(value).trim() === '' ? NaN : Number(value);
  const cleanCep = value => String(value ?? '').replace(/[-\s]/g, '');
  const normalize = value => String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase();
  const kmLabel = km => new Intl.NumberFormat('pt-BR', {minimumFractionDigits:1, maximumFractionDigits:1}).format(km) + ' km';

  function distanceKm(origin, chefId, restaurantPoint){
    const target = isPoint(restaurantPoint) ? restaurantPoint : coordsOf(chefId);
    if(!isPoint(origin) || !target) return null;
    const r = x => x * Math.PI / 180;
    const h = Math.sin(r(target[0]-origin[0])/2) ** 2 +
      Math.cos(r(origin[0])) * Math.cos(r(target[0])) * Math.sin(r(target[1]-origin[1])/2) ** 2;
    return 2 * 6371 * Math.asin(Math.sqrt(Math.min(1, h)));
  }

  function restaurantAddress(value, fail){
    const { coords, cep, number, label, city } = value || {};
    if(!isPoint(coords) || typeof cep !== 'string' || !/^\d{8}$/.test(cep) ||
      typeof number !== 'string' || !/^\d{1,8}[a-z]?$/i.test(number) ||
      typeof label !== 'string' || !label.trim() || label.length > 250 ||
      typeof city !== 'string' || !city.trim() || city.length > 120){
      fail(422, 'Informe um endereço comercial válido com CEP e número.');
    }
    return { coords, cep, number, label:label.trim(), city:city.trim() };
  }

  async function readJson(url){
    const response = await fetch(url, { signal:AbortSignal.timeout(7000), credentials:'omit', referrerPolicy:'no-referrer' });
    if(response.status === 404) return null;
    if(!response.ok) throw new Error('A consulta de endereço está indisponível. Tente novamente ou use sua localização.');
    return response.json();
  }
  async function lookup(cepValue, numberValue = ''){
    const cep = cleanCep(cepValue), number = String(numberValue).trim();
    if(!/^\d{8}$/.test(cep)) throw new Error('Digite um CEP válido com 8 números.');
    if(number && !/^\d{1,8}[a-z]?$/i.test(number)) throw new Error('Informe um número de endereço válido.');
    let address;
    try{ address = await readJson('https://brasilapi.com.br/api/cep/v2/' + cep); }
    catch(e){ throw new Error('Não foi possível consultar o CEP. Tente novamente ou use sua localização.'); }
    if(!address) throw new Error('CEP não encontrado. Confira o endereço.');
    const { street, city, state } = address;
    const location = address.location?.coordinates;
    const streetPoint = [asNumber(location?.latitude), asNumber(location?.longitude)];
    const label = [street, [city, state].filter(Boolean).join(' - ')].filter(Boolean).join(', ');
    if(!number){
      if(!street || !isPoint(streetPoint)) throw new Error('Esse CEP não tem um ponto de rua. Use um CEP de rua ou a localização do aparelho.');
      return { coords:streetPoint, label:label + ' · ponto de referência do CEP', cep, number:'' };
    }
    if(!street || !city) throw new Error('Esse CEP não identifica uma rua. Use um CEP de rua ou a localização do aparelho.');
    const query = new URLSearchParams({street, housenumber:number, city, countrycode:'BR', limit:'8'});
    if(isPoint(streetPoint)){
      query.set('lat', streetPoint[0]);
      query.set('lon', streetPoint[1]);
    }
    let results;
    try{ results = await readJson('https://photon.komoot.io/structured?' + query); }
    catch(e){ throw new Error('Não foi possível consultar o número. Tente novamente ou use sua localização.'); }
    const match = results?.features?.find(feature => {
      const p = feature.properties || {};
      return normalize(p.housenumber) === normalize(number) && normalize(p.city) === normalize(city) &&
        normalize(p.street) === normalize(street) &&
        (cleanCep(p.postcode) === cep || (!p.postcode && isPoint(streetPoint) &&
          Math.abs(feature.geometry?.coordinates?.[1] - streetPoint[0]) < 0.03 &&
          Math.abs(feature.geometry?.coordinates?.[0] - streetPoint[1]) < 0.03));
    });
    const point = match?.geometry?.coordinates;
    const coords = [asNumber(point?.[1]), asNumber(point?.[0])];
    if(!isPoint(coords)) throw new Error('O número não foi localizado nesse endereço. Use sua localização ou consulte só pelo CEP.');
    return { coords, label:[street + ', ' + number, city + ' - ' + state].join(', '), cep, number,
      city:[city, state].filter(Boolean).join(', ') };
  }

  root.GEO = { BASE_RADIUS, BASE_NAMES, coordsOf, isPoint, distanceKm, cleanCep, lookup, kmLabel, restaurantAddress };
  if(typeof module !== 'undefined') module.exports = root.GEO;
})(typeof window !== 'undefined' ? window : globalThis);
