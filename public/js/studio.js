document.addEventListener('DOMContentLoaded', () => {
  const pdfjsLib = window['pdfjs-dist/build/pdf'];
  pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://unpkg.com/pdfjs-dist/build/pdf.worker.min.js';

  const fileInput = document.getElementById('file-input');
  const pdfCanvas = document.getElementById('pdf-canvas');
  const annotCanvas = document.getElementById('annot-canvas');
  const canvasStack = document.getElementById('canvas-stack');
  const emptyState = document.getElementById('empty-state');
  const thumbnailList = document.getElementById('thumbnail-list');
  const statusEl = document.getElementById('studio-status');
  const pageNumInput = document.getElementById('page-num');
  const pageCount = document.getElementById('page-count');
  const prevPage = document.getElementById('prev-page');
  const nextPage = document.getElementById('next-page');
  const zoomRange = document.getElementById('zoom-range');
  const colorInput = document.getElementById('annotation-color');
  const lineWidthInput = document.getElementById('line-width');
  const undoButton = document.getElementById('undo-annotation');
  const redoButton = document.getElementById('redo-annotation');
  const clearPageButton = document.getElementById('clear-page');
  const saveButton = document.getElementById('save-annotations');
  const fontFamily = document.getElementById('font-family');
  const fontSize = document.getElementById('font-size');
  const textBold = document.getElementById('text-bold');
  const textItalic = document.getElementById('text-italic');
  const textControls = document.getElementById('text-controls');
  const imageUpload = document.getElementById('image-upload');

  const ctx = pdfCanvas.getContext('2d');
  const actx = annotCanvas.getContext('2d');

  let pdfDoc = null;
  let scale = Number(zoomRange.value);
  let annotationsMap = {};
  let undoStack = [];
  let redoStack = [];
  let currentPage = 1;
  let totalPages = 0;
  let currentFileHash = null;
  let currentTool = 'rect';
  let drawing = false;
  let start = null;
  let activePath = null;
  let saveTimer = null;
  let renderToken = 0;
  let textBoldActive = false;
  let textItalicActive = false;
  let uploadedImages = {};

  // Check URL params for direct tool access
  const urlParams = new URLSearchParams(window.location.search);
  const toolParam = urlParams.get('tool');
  if (toolParam) {
    setTimeout(() => {
      fileInput.click();
    }, 500);
  }

  function setStatus(message) {
    statusEl.textContent = message || '';
  }

  function bufferToHex(buffer) {
    return Array.from(new Uint8Array(buffer)).map(b => b.toString(16).padStart(2, '0')).join('');
  }

  function getPageAnnotations(page = currentPage) {
    if (!annotationsMap[page]) annotationsMap[page] = [];
    return annotationsMap[page];
  }

  function snapshot() {
    return JSON.stringify(annotationsMap);
  }

  function restoreSnapshot(data) {
    annotationsMap = data ? JSON.parse(data) : {};
    redrawAnnotations();
    updateHistoryButtons();
    queueSave();
  }

  function pushHistory() {
    undoStack.push(snapshot());
    if (undoStack.length > 80) undoStack.shift();
    redoStack = [];
    updateHistoryButtons();
  }

  function updateHistoryButtons() {
    undoButton.disabled = undoStack.length === 0;
    redoButton.disabled = redoStack.length === 0;
  }

  function queueSave() {
    if (!pdfDoc || !currentFileHash) return;
    window.clearTimeout(saveTimer);
    saveTimer = window.setTimeout(saveAnnotations, 900);
  }

  function normalizeRect(startPoint, endPoint) {
    const left = Math.min(startPoint.x, endPoint.x);
    const top = Math.min(startPoint.y, endPoint.y);
    const width = Math.abs(endPoint.x - startPoint.x);
    const height = Math.abs(endPoint.y - startPoint.y);
    return {
      xPct: left / annotCanvas.width,
      yPct: top / annotCanvas.height,
      wPct: width / annotCanvas.width,
      hPct: height / annotCanvas.height
    };
  }

  function toLocal(event) {
    const rect = annotCanvas.getBoundingClientRect();
    const scaleX = annotCanvas.width / rect.width;
    const scaleY = annotCanvas.height / rect.height;
    return {
      x: (event.clientX - rect.left) * scaleX,
      y: (event.clientY - rect.top) * scaleY
    };
  }

  function drawAnnotation(annotation) {
    const lineWidth = annotation.lineWidth || 2;
    const color = annotation.color || '#ef4444';

    if (annotation.type === 'text') {
      const x = annotation.xPct * annotCanvas.width;
      const y = annotation.yPct * annotCanvas.height;
      actx.save();
      actx.fillStyle = color;
      actx.font = `${annotation.italic ? 'italic ' : ''}${annotation.bold ? 'bold ' : ''}${annotation.fontSize || 14}px ${annotation.fontFamily || 'Arial'}`;
      actx.textBaseline = 'top';
      actx.fillText(annotation.text || 'Text', x, y);
      actx.restore();
      return;
    }

    if (annotation.type === 'image' && annotation.imageId && uploadedImages[annotation.imageId]) {
      const img = uploadedImages[annotation.imageId];
      const x = annotation.xPct * annotCanvas.width;
      const y = annotation.yPct * annotCanvas.height;
      const w = annotation.wPct * annotCanvas.width;
      const h = annotation.hPct * annotCanvas.height;
      actx.drawImage(img, x, y, w, h);
      return;
    }

    if (annotation.type === 'signature' && annotation.imageId && uploadedImages[annotation.imageId]) {
      const img = uploadedImages[annotation.imageId];
      const x = annotation.xPct * annotCanvas.width;
      const y = annotation.yPct * annotCanvas.height;
      const w = annotation.wPct * annotCanvas.width;
      const h = annotation.hPct * annotCanvas.height;
      actx.drawImage(img, x, y, w, h);
      return;
    }

    if (annotation.type === 'freehand') {
      const points = annotation.points || [];
      if (points.length < 2) return;
      actx.save();
      actx.strokeStyle = color;
      actx.lineWidth = lineWidth;
      actx.lineJoin = 'round';
      actx.lineCap = 'round';
      actx.beginPath();
      points.forEach((point, index) => {
        const x = point.xPct * annotCanvas.width;
        const y = point.yPct * annotCanvas.height;
        if (index === 0) actx.moveTo(x, y);
        else actx.lineTo(x, y);
      });
      actx.stroke();
      actx.restore();
      return;
    }

    const x = annotation.xPct * annotCanvas.width;
    const y = annotation.yPct * annotCanvas.height;
    const w = annotation.wPct * annotCanvas.width;
    const h = annotation.hPct * annotCanvas.height;

    actx.save();
    if (annotation.type === 'highlight') {
      actx.globalAlpha = 0.32;
      actx.fillStyle = annotation.color || '#facc15';
      actx.fillRect(x, y, w, h);
      actx.globalAlpha = 1;
    } else if (annotation.type === 'circle') {
      actx.strokeStyle = color;
      actx.lineWidth = lineWidth;
      actx.beginPath();
      const centerX = x + w / 2;
      const centerY = y + h / 2;
      const radiusX = Math.abs(w / 2);
      const radiusY = Math.abs(h / 2);
      actx.ellipse(centerX, centerY, radiusX, radiusY, 0, 0, 2 * Math.PI);
      actx.stroke();
    } else if (annotation.type === 'arrow') {
      actx.strokeStyle = color;
      actx.fillStyle = color;
      actx.lineWidth = lineWidth;
      actx.beginPath();
      actx.moveTo(x, y + h / 2);
      actx.lineTo(x + w - 15, y + h / 2);
      actx.stroke();
      actx.beginPath();
      actx.moveTo(x + w, y + h / 2);
      actx.lineTo(x + w - 15, y + h / 2 - 8);
      actx.lineTo(x + w - 15, y + h / 2 + 8);
      actx.closePath();
      actx.fill();
    } else {
      actx.strokeStyle = color;
      actx.lineWidth = lineWidth;
      actx.strokeRect(x, y, w, h);
    }
    actx.restore();
  }

  function redrawAnnotations(preview) {
    actx.clearRect(0, 0, annotCanvas.width, annotCanvas.height);
    getPageAnnotations().forEach(drawAnnotation);
    if (preview) drawAnnotation(preview);
  }

  async function renderPage(pageNum = 1) {
    if (!pdfDoc) return;
    const token = ++renderToken;
    currentPage = pageNum;
    setStatus('Rendering...');

    const page = await pdfDoc.getPage(pageNum);
    const viewport = page.getViewport({ scale });
    pdfCanvas.width = viewport.width;
    pdfCanvas.height = viewport.height;
    annotCanvas.width = viewport.width;
    annotCanvas.height = viewport.height;

    await page.render({ canvasContext: ctx, viewport }).promise;
    if (token !== renderToken) return;

    redrawAnnotations();
    updatePageDisplay();
    updateActiveThumbnail();
    setStatus('');
  }

  async function renderThumbnails() {
    thumbnailList.innerHTML = '';
    if (!pdfDoc) return;

    for (let pageNumber = 1; pageNumber <= totalPages; pageNumber += 1) {
      const item = document.createElement('button');
      item.type = 'button';
      item.className = 'thumbnail-item';
      item.dataset.page = String(pageNumber);

      const canvas = document.createElement('canvas');
      const label = document.createElement('span');
      label.className = 'thumbnail-label';
      label.textContent = `Page ${pageNumber}`;
      item.appendChild(canvas);
      item.appendChild(label);
      thumbnailList.appendChild(item);

      item.addEventListener('click', () => renderPage(pageNumber));

      const page = await pdfDoc.getPage(pageNumber);
      const viewport = page.getViewport({ scale: 0.22 });
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      await page.render({ canvasContext: canvas.getContext('2d'), viewport }).promise;
    }

    updateActiveThumbnail();
  }

  function updateActiveThumbnail() {
    thumbnailList.querySelectorAll('.thumbnail-item').forEach(item => {
      item.classList.toggle('active', Number(item.dataset.page) === currentPage);
    });
  }

  function updatePageDisplay() {
    pageNumInput.value = currentPage;
    pageNumInput.max = totalPages || 1;
    pageCount.textContent = `/ ${totalPages}`;
    prevPage.disabled = currentPage <= 1 || !pdfDoc;
    nextPage.disabled = currentPage >= totalPages || !pdfDoc;
  }

  async function loadSavedAnnotations() {
    if (!currentFileHash) return;

    try {
      setStatus('Loading saved work...');
      const response = await fetch('/studio/annotations?hash=' + encodeURIComponent(currentFileHash));
      const result = await response.json();
      if (result && result.success && result.found && result.data && result.data.annotations) {
        annotationsMap = result.data.annotations || {};
        setStatus('Saved work loaded');
        window.setTimeout(() => setStatus(''), 1600);
      }
    } catch (error) {
      console.warn('Could not load saved annotations', error);
      setStatus('Load failed');
    }
  }

  async function saveAnnotations() {
    if (!pdfDoc || !currentFileHash) {
      setStatus('Open a PDF first');
      return;
    }

    try {
      setStatus('Saving...');
      const payload = {
        hash: currentFileHash,
        annotations: annotationsMap,
        filename: fileInput.files[0] ? fileInput.files[0].name : 'studio-document.pdf'
      };
      const response = await fetch('/studio/annotations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const result = await response.json();
      if (!result.success) throw new Error(result.error || 'Save failed');
      setStatus('Saved');
      window.setTimeout(() => setStatus(''), 1600);
    } catch (error) {
      console.error(error);
      setStatus('Save failed');
    }
  }

  function addAnnotation(annotation) {
    pushHistory();
    getPageAnnotations().push(annotation);
    redrawAnnotations();
    queueSave();
  }

  annotCanvas.addEventListener('mousedown', event => {
    if (!pdfDoc) return;
    drawing = true;
    start = toLocal(event);
    
    if (currentTool === 'text') {
      const text = prompt('Enter text:');
      if (text && text.trim()) {
        addAnnotation({
          type: 'text',
          text: text.trim(),
          xPct: start.x / annotCanvas.width,
          yPct: start.y / annotCanvas.height,
          color: colorInput.value,
          fontFamily: fontFamily.value,
          fontSize: Number(fontSize.value),
          bold: textBoldActive,
          italic: textItalicActive
        });
      }
      drawing = false;
      start = null;
      return;
    }

    if (currentTool === 'image') {
      imageUpload.onchange = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (ev) => {
          const img = new Image();
          img.onload = () => {
            const imageId = 'img-' + Date.now();
            uploadedImages[imageId] = img;
            const aspectRatio = img.width / img.height;
            const w = 0.2;
            const h = w / aspectRatio;
            addAnnotation({
              type: 'image',
              imageId: imageId,
              xPct: start.x / annotCanvas.width,
              yPct: start.y / annotCanvas.height,
              wPct: w,
              hPct: h
            });
          };
          img.src = ev.target.result;
        };
        reader.readAsDataURL(file);
      };
      imageUpload.click();
      drawing = false;
      start = null;
      return;
    }

    if (currentTool === 'signature') {
      imageUpload.onchange = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (ev) => {
          const img = new Image();
          img.onload = () => {
            const imageId = 'sig-' + Date.now();
            uploadedImages[imageId] = img;
            addAnnotation({
              type: 'signature',
              imageId: imageId,
              xPct: start.x / annotCanvas.width,
              yPct: start.y / annotCanvas.height,
              wPct: 0.15,
              hPct: 0.05
            });
          };
          img.src = ev.target.result;
        };
        reader.readAsDataURL(file);
      };
      imageUpload.click();
      drawing = false;
      start = null;
      return;
    }
    
    activePath = currentTool === 'freehand'
      ? [{ xPct: start.x / annotCanvas.width, yPct: start.y / annotCanvas.height }]
      : null;
  });

  window.addEventListener('mousemove', event => {
    if (!drawing || !start) return;
    const point = toLocal(event);

    if (currentTool === 'freehand') {
      activePath.push({ xPct: point.x / annotCanvas.width, yPct: point.y / annotCanvas.height });
      redrawAnnotations({
        type: 'freehand',
        color: colorInput.value,
        lineWidth: Number(lineWidthInput.value),
        points: activePath
      });
      return;
    }

    const previewColor = (currentTool === 'highlight') ? '#facc15' : colorInput.value;
    redrawAnnotations({
      type: currentTool,
      color: previewColor,
      lineWidth: Number(lineWidthInput.value),
      ...normalizeRect(start, point)
    });
  });

  window.addEventListener('mouseup', event => {
    if (!drawing || !start) return;
    const point = toLocal(event);
    drawing = false;

    if (currentTool === 'freehand') {
      if (activePath && activePath.length > 2) {
        addAnnotation({
          type: 'freehand',
          color: colorInput.value,
          lineWidth: Number(lineWidthInput.value),
          points: activePath
        });
      } else {
        redrawAnnotations();
      }
      start = null;
      activePath = null;
      return;
    }

    const rect = normalizeRect(start, point);
    start = null;
    if (rect.wPct < 0.004 || rect.hPct < 0.004) {
      redrawAnnotations();
      return;
    }

    const annotColor = (currentTool === 'highlight') ? '#facc15' : colorInput.value;
    addAnnotation({
      type: currentTool,
      color: annotColor,
      lineWidth: Number(lineWidthInput.value),
      ...rect
    });
  });

  document.querySelectorAll('[data-annotation-tool]').forEach(button => {
    button.addEventListener('click', () => {
      currentTool = button.dataset.annotationTool;
      document.querySelectorAll('[data-annotation-tool]').forEach(tool => tool.classList.remove('active'));
      button.classList.add('active');
      
      if (currentTool === 'text') {
        textControls.style.display = 'flex';
      } else {
        textControls.style.display = 'none';
      }
    });
  });

  textBold.addEventListener('click', () => {
    textBoldActive = !textBoldActive;
    textBold.classList.toggle('active', textBoldActive);
  });

  textItalic.addEventListener('click', () => {
    textItalicActive = !textItalicActive;
    textItalic.classList.toggle('active', textItalicActive);
  });

  undoButton.addEventListener('click', () => {
    if (undoStack.length === 0) return;
    redoStack.push(snapshot());
    restoreSnapshot(undoStack.pop());
  });

  redoButton.addEventListener('click', () => {
    if (redoStack.length === 0) return;
    undoStack.push(snapshot());
    restoreSnapshot(redoStack.pop());
  });

  clearPageButton.addEventListener('click', () => {
    if (!pdfDoc || getPageAnnotations().length === 0) return;
    pushHistory();
    annotationsMap[currentPage] = [];
    redrawAnnotations();
    queueSave();
  });

  fileInput.addEventListener('change', async event => {
    const file = event.target.files[0];
    if (!file) return;

    setStatus('Opening...');
    const arrayBuffer = await file.arrayBuffer();
    try {
      const hashBuffer = await crypto.subtle.digest('SHA-256', arrayBuffer.slice(0));
      currentFileHash = bufferToHex(hashBuffer);
    } catch (error) {
      console.warn('Hash not available', error);
      currentFileHash = String(Date.now());
    }

    pdfDoc = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    totalPages = pdfDoc.numPages || 0;
    annotationsMap = {};
    undoStack = [];
    redoStack = [];
    emptyState.classList.add('hidden');
    canvasStack.classList.add('ready');

    await loadSavedAnnotations();
    await renderPage(1);
    renderThumbnails();
    updateHistoryButtons();
  });

  prevPage.addEventListener('click', () => {
    if (currentPage > 1) renderPage(currentPage - 1);
  });

  nextPage.addEventListener('click', () => {
    if (currentPage < totalPages) renderPage(currentPage + 1);
  });

  pageNumInput.addEventListener('change', event => {
    if (!pdfDoc) return;
    let next = parseInt(event.target.value || '1', 10);
    if (next < 1) next = 1;
    if (next > totalPages) next = totalPages;
    renderPage(next);
  });

  zoomRange.addEventListener('input', event => {
    scale = Number(event.target.value);
    renderPage(currentPage);
  });

  saveButton.addEventListener('click', () => {
    window.clearTimeout(saveTimer);
    saveAnnotations();
  });

  document.querySelectorAll('.studio-tools [data-tool]').forEach(link => {
    link.addEventListener('click', event => {
      event.preventDefault();
      document.querySelectorAll('.studio-tools .active').forEach(node => node.classList.remove('active'));
      link.classList.add('active');
      document.getElementById('tool-panel').textContent = link.textContent.trim();
    });
  });

  document.getElementById('toggle-sidebar').addEventListener('click', () => {
    document.querySelector('.studio-sidebar').classList.toggle('open');
  });

  updatePageDisplay();
  updateHistoryButtons();
});
