(function(root){
  const photoTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
  const photoError = 'Formato de arquivo não suportado. Use JPG, PNG, WebP ou GIF.';
  function validate(b, fail){
    const caption = typeof b.caption === 'string' ? b.caption.trim() : '';
    if(!caption) fail(422, 'Escreva um comentário antes de publicar.');
    const stars = typeof b.stars === 'number' || (typeof b.stars === 'string' && b.stars.trim()) ? Number(b.stars) : NaN;
    if(!Number.isInteger(stars) || stars < 0 || stars > 5) fail(422, 'Nota inválida.');
    const img = b.img || null;
    if(img && (typeof img !== 'string' || img.length > 1400000 ||
      !/^data:image\/(?:jpeg;base64,\/9j\/|png;base64,iVBORw0KGgo|gif;base64,R0lGOD|webp;base64,UklGR)[A-Za-z0-9+/]*={0,2}$/.test(img))) fail(422, photoError);
    return {caption, stars, img};
  }
  const community = {validate, photoTypes, photoError};
  if(typeof module !== 'undefined') module.exports = community;
  else root.Community = community;
})(globalThis);
