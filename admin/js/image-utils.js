// Riduce una foto nel browser prima di salvarla nel database (in base64).
// Cosi' anche le foto grandi del telefono diventano leggere (di solito 80-250 KB).
// Uso: const r = await PRImage.resize(file, { max: 1600, quality: 0.82 });
//      r.dataUrl = "data:image/jpeg;base64,...", r.width, r.height, r.bytes
(function () {
  async function loadBitmap(file) {
    // createImageBitmap rispetta la rotazione delle foto del telefono (EXIF)
    if (window.createImageBitmap) {
      try { return await createImageBitmap(file, { imageOrientation: 'from-image' }); } catch (e) { /* si passa al metodo classico */ }
    }
    return await new Promise(function (resolve, reject) {
      var url = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () { URL.revokeObjectURL(url); resolve(img); };
      img.onerror = function () { URL.revokeObjectURL(url); reject(new Error('Impossibile leggere la foto')); };
      img.src = url;
    });
  }

  async function resize(file, opts) {
    opts = opts || {};
    var max = opts.max || 1600;
    var quality = opts.quality || 0.82;
    if (!file || !/^image\//.test(file.type)) throw new Error('Il file scelto non e\' una foto');
    var src = await loadBitmap(file);
    var w = src.width, h = src.height;
    var scale = Math.min(1, max / Math.max(w, h));
    var cw = Math.round(w * scale), ch = Math.round(h * scale);
    var canvas = document.createElement('canvas');
    canvas.width = cw; canvas.height = ch;
    var ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff'; // le PNG trasparenti diventano su fondo bianco
    ctx.fillRect(0, 0, cw, ch);
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(src, 0, 0, cw, ch);
    if (src.close) src.close();
    var dataUrl = canvas.toDataURL('image/jpeg', quality);
    var bytes = Math.floor((dataUrl.length - dataUrl.indexOf(',') - 1) * 3 / 4);
    return { dataUrl: dataUrl, width: cw, height: ch, bytes: bytes };
  }

  window.PRImage = { resize: resize };
})();
