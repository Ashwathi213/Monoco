document.addEventListener('DOMContentLoaded', () => {
  // --- Resizer Logic ---
  // FIX: Cast elements to specific HTMLElement types for type safety and property access.
  const resizer = document.querySelector<HTMLElement>('.resizer');
  const leftPanel = document.querySelector<HTMLElement>('.left-panel');
  const rightPanel = document.querySelector<HTMLElement>('.right-panel');
  const mainContainer = document.querySelector<HTMLElement>('.main-container');

  let isResizing = false;

  // FIX: Add null check for resizer before adding event listener.
  resizer?.addEventListener('mousedown', (e: MouseEvent) => {
    isResizing = true;
    let startX = e.clientX;
    let startY = e.clientY;
    // FIX: Add null checks for leftPanel
    if (!leftPanel) return;
    let startLeftWidth = leftPanel.offsetWidth;
    let startLeftHeight = leftPanel.offsetHeight;

    document.body.style.userSelect = 'none';
    document.body.style.pointerEvents = 'none';
    resizer.style.cursor = isVerticalLayout() ? 'row-resize' : 'col-resize';


    const onMouseMove = (moveEvent: MouseEvent) => {
      if (!isResizing) return;
      // FIX: Add null checks for mainContainer and leftPanel
      if (!mainContainer || !leftPanel) return;

      if (isVerticalLayout()) {
        const dy = moveEvent.clientY - startY;
        const newLeftHeight = startLeftHeight + dy;
        const containerHeight = mainContainer.offsetHeight;
        
        // Respect min-height of panels implicitly
        if (newLeftHeight > 100 && (containerHeight - newLeftHeight) > 100) {
            leftPanel.style.flex = `0 0 ${newLeftHeight}px`;
        }
      } else {
        const dx = moveEvent.clientX - startX;
        const newLeftWidth = startLeftWidth + dx;
        const containerWidth = mainContainer.offsetWidth;

        // Respect min-width of panels
        if (newLeftWidth > 250 && (containerWidth - newLeftWidth) > 250) {
           leftPanel.style.flex = `0 0 ${newLeftWidth}px`;
        }
      }
    };

    const onMouseUp = () => {
      isResizing = false;
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
      document.body.style.userSelect = '';
      document.body.style.pointerEvents = '';
      resizer.style.cursor = isVerticalLayout() ? 'row-resize' : 'col-resize';
    };

    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
  });
  
  const isVerticalLayout = () => window.innerWidth <= 800;

  window.addEventListener('resize', () => {
      // Reset flex basis on layout change to avoid weird states
      // FIX: Add null checks for elements before accessing their properties.
      if (leftPanel) leftPanel.style.flex = '';
      if (rightPanel) rightPanel.style.flex = '';
      if (resizer) {
        resizer.setAttribute('data-direction', isVerticalLayout() ? 'horizontal' : 'vertical');
        resizer.style.cursor = isVerticalLayout() ? 'row-resize' : 'col-resize';
      }
  });
  // FIX: Add null check for resizer.
  if (resizer) {
    resizer.setAttribute('data-direction', isVerticalLayout() ? 'horizontal' : 'vertical');
  }


  // --- Form Generation ---
  const formContainer = document.getElementById('form-container');
  if (formContainer) {
    const formFields = [
        { label: "Indication si le dossier est un premier dépôt ou un renouvellement" },
        { label: "Numéro du dossier" },
        { label: "Dates extrêmes du contenu du dossier" },
        { label: "Nombre de pièces dans le dossier" },
        { label: "Numéro du procès-verbal" },
        { label: "Numéro de classement interne" },
        { label: "Date du procès-verbal" },
        { label: "Nom du demandeur" },
        { label: "Prénom(s) du demandeur" },
        { label: "Profession du demandeur" },
        { label: "Adresse du demandeur" },
        { label: "Nom du représentant/mandataire" },
        { label: "Prénom(s) du représentant/mandataire" },
        { label: "Profession du représentant/mandataire" },
        { label: "Adresse du représentant/mandataire" },
        { label: "Libellé de la marque" },
        { label: "Contenu du champ « Produits ou services désignés » de la notice explicative" },
        { label: "Contenu du champ « Classes » de la notice explicative" },
        { label: "Contenu du champ « Caractéristiques particulières » de la notice explicative" },
        { label: "Nom du fichier numérisé correspondant à la notice explicative du dossier" },
    ];
      
    const fieldTypes = ['text', 'email', 'date'];
    
    formFields.forEach((field, index) => {
      const i = index + 1;
      const fieldType = i === 18 ? 'select' : i === 20 ? 'textarea' : fieldTypes[(i - 1) % 3];
      const formGroup = document.createElement('div');
      formGroup.className = 'form-group';

      const inputWrapper = document.createElement('div');
      inputWrapper.className = 'input-wrapper';
      
      const label = document.createElement('label');
      label.setAttribute('for', `field-${i}`);
      label.textContent = field.label;
      
      let inputElement;

      if (fieldType === 'select') {
        inputElement = document.createElement('select');
        inputElement.id = `field-${i}`;
        inputElement.setAttribute('required', 'true');

        const placeholderOption = document.createElement('option');
        placeholderOption.value = "";
        placeholderOption.textContent = `Sélectionner...`;
        placeholderOption.disabled = true;
        placeholderOption.selected = true;
        inputElement.appendChild(placeholderOption);

        for(let j=1; j<=3; j++) {
            const option = document.createElement('option');
            option.value = `option${j}`;
            option.textContent = `Option ${j}`;
            inputElement.appendChild(option);
        }
      } else if (fieldType === 'textarea') {
         inputElement = document.createElement('textarea');
         inputElement.id = `field-${i}`;
         inputElement.placeholder = ' '; // Important for :placeholder-shown selector
         inputElement.setAttribute('required', 'true');
      } else {
        inputElement = document.createElement('input');
        inputElement.id = `field-${i}`;
        inputElement.type = fieldType;
        inputElement.placeholder = ' '; // Important for :placeholder-shown selector
        inputElement.setAttribute('required', 'true');
      }

      inputWrapper.appendChild(inputElement);
      inputWrapper.appendChild(label);
      formGroup.appendChild(inputWrapper);

      formContainer.appendChild(formGroup);

      // --- Add validation listener ---
      inputElement.addEventListener('blur', (event) => {
          const input = event.target as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
          
          // Clear previous validation classes
          input.classList.remove('input--valid', 'input--invalid');

          if (input.value.trim() === '') {
              return; // No validation state if empty
          }

          // Simulate confidence check
          const confidence = Math.random();

          if (confidence > 0.3) { // 70% chance of success
              input.classList.add('input--valid');
          } else { // 30% chance of error
              input.classList.add('input--invalid');
          }
      });
    });
  }

  // --- Image Viewer Logic ---
  const images = Array.from({ length: 15 }, (_, i) => ({
    id: i + 1,
    mainUrl: `https://picsum.photos/seed/${i + 1}/800/600`,
    thumbUrl: `https://picsum.photos/seed/${i + 1}/160/120`,
  }));

  let currentIndex = 0;
  
  // FIX: Cast mainImage to HTMLImageElement for properties like src, alt, naturalWidth, and naturalHeight.
  const mainImage = document.getElementById('main-image') as HTMLImageElement | null;
  const thumbnailContainer = document.getElementById('thumbnail-container');
  const mainPrevBtn = document.getElementById('main-prev');
  const mainNextBtn = document.getElementById('main-next');
  const thumbPrevBtn = document.getElementById('thumb-prev');
  const thumbNextBtn = document.getElementById('thumb-next');

  // --- Zoom & Pan Logic ---
  // FIX: Cast mainImageWrapper to HTMLElement for type safety.
  const mainImageWrapper = document.querySelector<HTMLElement>('.main-image-wrapper');
  const zoomInBtn = document.getElementById('zoom-in');
  const zoomOutBtn = document.getElementById('zoom-out');
  const zoomLevelDisplay = document.getElementById('zoom-level');

  let scale = 1;
  let panX = 0;
  let panY = 0;
  let isPanning = false;
  let startPanX = 0;
  let startPanY = 0;
  let startMouseX = 0;
  let startMouseY = 0;

  const MIN_SCALE = 1;
  const MAX_SCALE = 8;
  const ZOOM_STEP_BUTTON = 0.5;
  const ZOOM_STEP_WHEEL = 0.2;

  function updateTransform() {
    if (!mainImage) return;
    mainImage.style.transform = `translate(${panX}px, ${panY}px) scale(${scale})`;
    if (zoomLevelDisplay) {
        zoomLevelDisplay.textContent = `${Math.round(scale * 100)}%`;
    }
    // FIX: Add null check for mainImageWrapper
    if (mainImageWrapper) {
      mainImageWrapper.classList.toggle('zoomed-in', scale > 1);
    }
  }

  function resetZoom() {
      scale = 1;
      panX = 0;
      panY = 0;
      updateTransform();
  }

  function constrainPan() {
      // FIX: Add null checks for mainImageWrapper and mainImage
      if (!mainImageWrapper || !mainImage) return;
      const containerRatio = mainImageWrapper.clientWidth / mainImageWrapper.clientHeight;
      const imageRatio = mainImage.naturalWidth / mainImage.naturalHeight;
      
      let renderedImageWidth, renderedImageHeight;
      
      if (containerRatio > imageRatio) {
          renderedImageHeight = mainImageWrapper.clientHeight;
          renderedImageWidth = renderedImageHeight * imageRatio;
      } else {
          renderedImageWidth = mainImageWrapper.clientWidth;
          renderedImageHeight = renderedImageWidth / imageRatio;
      }

      const maxPanX = Math.max(0, (renderedImageWidth * scale - mainImageWrapper.clientWidth) / 2);
      const maxPanY = Math.max(0, (renderedImageHeight * scale - mainImageWrapper.clientHeight) / 2);

      panX = Math.max(-maxPanX, Math.min(maxPanX, panX));
      panY = Math.max(-maxPanY, Math.min(maxPanY, panY));
  }

  function handleZoom(newScale: number, originX: number, originY: number) {
      const oldScale = scale;
      scale = Math.max(MIN_SCALE, Math.min(MAX_SCALE, newScale));
      
      if (scale === oldScale) return;

      if (scale <= MIN_SCALE) {
          resetZoom();
          return;
      }
      
      panX = originX - (originX - panX) * (scale / oldScale);
      panY = originY - (originY - panY) * (scale / oldScale);
      
      constrainPan();
      updateTransform();
  }

  function handleWheel(e: WheelEvent) {
      e.preventDefault();
      // FIX: Add null check for mainImageWrapper.
      if (!mainImageWrapper) return;
      const rect = mainImageWrapper.getBoundingClientRect();
      const originX = e.clientX - rect.left;
      const originY = e.clientY - rect.top;
      const delta = -e.deltaY > 0 ? ZOOM_STEP_WHEEL : -ZOOM_STEP_WHEEL;
      const newScale = scale * (1 + delta);
      handleZoom(newScale, originX, originY);
  }

  function handleMouseDown(e: MouseEvent) {
      // FIX: Add null check for mainImageWrapper.
      if (!mainImageWrapper) return;
      if (scale <= 1) {
          const rect = mainImageWrapper.getBoundingClientRect();
          const originX = e.clientX - rect.left;
          const originY = e.clientY - rect.top;
          handleZoom(2, originX, originY);
          return;
      }
      e.preventDefault();
      isPanning = true;
      startMouseX = e.clientX;
      startMouseY = e.clientY;
      startPanX = panX;
      startPanY = panY;
      mainImageWrapper.classList.add('is-panning');
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp, { once: true });
      document.addEventListener('mouseleave', handleMouseUp, { once: true });
  }

  function handleMouseMove(e: MouseEvent) {
      if (!isPanning) return;
      e.preventDefault();
      const dx = e.clientX - startMouseX;
      const dy = e.clientY - startMouseY;
      panX = startPanX + dx;
      panY = startPanY + dy;
      constrainPan();
      updateTransform();
  }

  function handleMouseUp() {
      isPanning = false;
      // FIX: Add null check for mainImageWrapper.
      if (mainImageWrapper) {
        mainImageWrapper.classList.remove('is-panning');
      }
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseUp);
  }

  function handleZoomButtonClick(direction: number) {
      // FIX: Add null check for mainImageWrapper.
      if (!mainImageWrapper) return;
      const rect = mainImageWrapper.getBoundingClientRect();
      const originX = rect.width / 2;
      const originY = rect.height / 2;
      const newScale = scale + direction * ZOOM_STEP_BUTTON;
      handleZoom(newScale, originX, originY);
  }


  function renderImageViewer() {
    resetZoom(); // Reset zoom on image change
    const currentImage = images[currentIndex];
    
    // FIX: Add null check for mainImage.
    if (!mainImage) return;
    
    mainImage.style.opacity = '0';
    setTimeout(() => {
        mainImage.src = currentImage.mainUrl;
        mainImage.alt = `Main view of image ${currentImage.id}`;
        mainImage.style.opacity = '1';
    }, 300);

    const thumbnailImages = document.querySelectorAll('.thumbnail-image');
    thumbnailImages.forEach((img, index) => {
      img.classList.toggle('active', index === currentIndex);
      if (index === currentIndex) {
          img.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
      }
    });
  }

  function changeImage(direction: number) {
    currentIndex = (currentIndex + direction + images.length) % images.length;
    renderImageViewer();
  }

  function createThumbnails() {
    if (!thumbnailContainer) return;
    images.forEach((image, index) => {
      const thumb = document.createElement('img');
      thumb.src = image.thumbUrl;
      thumb.alt = `Thumbnail of image ${image.id}`;
      thumb.className = 'thumbnail-image';
      thumb.dataset.index = index.toString();
      thumb.addEventListener('click', () => {
        currentIndex = index;
        renderImageViewer();
      });
      thumbnailContainer.appendChild(thumb);
    });
  }

  // Event Listeners
  mainPrevBtn?.addEventListener('click', () => changeImage(-1));
  mainNextBtn?.addEventListener('click', () => changeImage(1));
  
  thumbPrevBtn?.addEventListener('click', () => {
      if(thumbnailContainer) thumbnailContainer.scrollLeft -= 200;
  });
  
  thumbNextBtn?.addEventListener('click', () => {
       if(thumbnailContainer) thumbnailContainer.scrollLeft += 200;
  });

  mainImageWrapper?.addEventListener('wheel', handleWheel, { passive: false });
  mainImage?.addEventListener('mousedown', handleMouseDown);
  zoomInBtn?.addEventListener('click', () => handleZoomButtonClick(1));
  zoomOutBtn?.addEventListener('click', () => handleZoomButtonClick(-1));


  // Initial Load
  createThumbnails();
  renderImageViewer();

  // --- Keyboard Navigation for Image Viewer ---
  document.addEventListener('keydown', (e) => {
    // FIX: Cast e.target to HTMLElement to access tagName property.
    const target = e.target as HTMLElement;
    // FIX: Check if target is null before accessing properties.
    if (
      !target ||
      target.tagName === 'INPUT' ||
      target.tagName === 'TEXTAREA' ||
      target.tagName === 'SELECT'
    ) {
      return;
    }
    
    switch (e.key) {
      case 'ArrowLeft':
        e.preventDefault();
        changeImage(-1);
        break;
      case 'ArrowRight':
        e.preventDefault();
        changeImage(1);
        break;
      case 'Escape':
        if (scale > 1) {
            resetZoom();
        } else {
            console.log('Escape key pressed. This would close a modal.');
        }
        break;
      case '+':
      case '=': // Numpad plus and regular plus
        e.preventDefault();
        handleZoomButtonClick(1);
        break;
      case '-':
        e.preventDefault();
        handleZoomButtonClick(-1);
        break;
    }
  });
});