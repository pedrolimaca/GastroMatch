(function(root){
  const invalid = 'Informe o link de um perfil ou de uma empresa no LinkedIn.';

  function normalize(value){
    const input = typeof value === 'string' ? value.trim() : '';
    if(!input || input.length > 300) return null;
    try{
      const url = new URL(input.includes('://') ? input : 'https://' + input);
      if(url.protocol !== 'https:' || url.username || url.password || url.port ||
        !/^(?:(?:www|[a-z]{2})\.)?linkedin\.com$/.test(url.hostname)) return null;
      const profile = /^\/(in|company)\/([\p{L}\p{M}\p{N}_-]+)\/?$/u.exec(decodeURIComponent(url.pathname));
      if(!profile) return null;
      return 'https://www.linkedin.com/' + profile[1] + '/' + encodeURIComponent(profile[2]) + '/';
    }catch(e){ return null; }
  }

  const linkedin = { invalid, normalize };
  if(typeof module !== 'undefined') module.exports = linkedin;
  else root.LinkedIn = linkedin;
})(globalThis);
