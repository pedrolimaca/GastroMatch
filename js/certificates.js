/* Validação do comprovante privado para navegador e servidor Node. */
(function(root){
  const limit = 2 * 1024 * 1024;
  const signatures = [
    ['application/pdf', '%PDF-'],
    ['image/png', '\x89PNG\r\n\x1a\n'],
    ['image/jpeg', '\xff\xd8\xff'],
  ];
  const accept = signatures.map(([type]) => type).join(',');
  const invalid = 'Escolha um comprovante em PDF, PNG ou JPEG com até 2 MB.';

  function validate(body, fail){
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const content = body.content;
    if(!name || name.length > 180 || /[\x00-\x1f\x7f/\\]/.test(name) ||
      typeof content !== 'string' || !content.length || content.length > Math.ceil(limit / 3) * 4 ||
      content.length % 4 || !/^[A-Za-z0-9+/]+={0,2}$/.test(content)) fail(422, invalid);
    const padding = content.endsWith('==') ? 2 : content.endsWith('=') ? 1 : 0;
    if(content.length / 4 * 3 - padding > limit) fail(422, invalid);
    const prefix = atob(content.slice(0, 16));
    const match = signatures.find(([, signature]) => prefix.startsWith(signature));
    if(!match) fail(422, invalid);
    return { name, mime:match[0], content };
  }

  const certificates = { limit, accept, invalid, validate };
  if(typeof module !== 'undefined') module.exports = certificates;
  else root.Certificates = certificates;
})(globalThis);
