document.addEventListener('DOMContentLoaded', () => {
  fetch('config/config.json')
    .then(resp => resp.json())
    .then(config => {
      const hero = document.querySelector('.hero');
      const firstImage = config.images && config.images.length ? 'assets/images/' + config.images[0] : '';
      if (firstImage) {
        hero.style.backgroundImage = `url(${firstImage})`;
      }
      document.getElementById('property-title').textContent = config.titulo;
      document.getElementById('property-subtitle').textContent = config.subtitulo;
      document.getElementById('whatsapp-link').href = config.whatsapp;

      // Galería
      const galleryContainer = document.getElementById('gallery-container');
      config.images.forEach((img, index) => {
        const imgEl = document.createElement('img');
        imgEl.src = 'assets/images/' + img;
        imgEl.alt = `${config.titulo} - foto ${index+1}`;
        imgEl.loading = 'lazy';
        imgEl.dataset.index = index;
        galleryContainer.appendChild(imgEl);
      });

      // Lightbox
      const lightbox = document.getElementById('lightbox');
      const lightboxImg = lightbox.querySelector('.lightbox-image');
      let currentIndex = 0;

      function openLightbox(index) {
        currentIndex = index;
        lightboxImg.src = 'assets/images/' + config.images[currentIndex];
        lightbox.classList.remove('hidden');
      }
      function closeLightbox() {
        lightbox.classList.add('hidden');
      }
      function showPrev() {
        currentIndex = (currentIndex - 1 + config.images.length) % config.images.length;
        lightboxImg.src = 'assets/images/' + config.images[currentIndex];
      }
      function showNext() {
        currentIndex = (currentIndex + 1) % config.images.length;
        lightboxImg.src = 'assets/images/' + config.images[currentIndex];
      }

      galleryContainer.addEventListener('click', (e) => {
        if (e.target.tagName === 'IMG') {
          openLightbox(Number(e.target.dataset.index));
        }
      });

      lightbox.querySelector('.close').onclick = closeLightbox;
      lightbox.querySelector('.prev').onclick = showPrev;
      lightbox.querySelector('.next').onclick = showNext;
      lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox) {
          closeLightbox();
        }
      });

      // Video
      const videoContainer = document.getElementById('video-container');
      if (config.video_youtube && config.video_youtube.trim() !== '') {
        const iframe = document.createElement('iframe');
        iframe.src = config.video_youtube;
        iframe.width = '100%';
        iframe.height = '480';
        iframe.frameBorder = '0';
        iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
        iframe.allowFullscreen = true;
        videoContainer.appendChild(iframe);
      } else if (config.video_mp4) {
        const video = document.createElement('video');
        video.src = config.video_mp4;
        video.controls = true;
        video.width = '100%';
        videoContainer.appendChild(video);
      }

      // Ficha
      const featuresGrid = document.getElementById('features-grid');
      const features = [
        {label: 'm² útiles', value: config.metros_utiles},
        {label: 'm² totales', value: config.metros_totales},
        {label: 'Dormitorios', value: config.dormitorios},
        {label: 'Baños', value: config.banos},
        {label: 'Estacionamientos', value: config.estacionamientos},
      ];
      if (config.piscina) features.push({label: 'Piscina', value: config.piscina});
      if (config.quincho) features.push({label: 'Quincho', value: config.quincho});
      if (config.contribuciones) features.push({label: 'Contribuciones', value: config.contribuciones});
      if (config[' valor tasación 2021 Banco Santander ']) features.push({label: 'Valor tasación (2021)', value: config[' valor tasación 2021 Banco Santander ']});
      if (config[' precio venta 2025 ']) features.push({label: 'Precio venta (2025)', value: config[' precio venta 2025 ']});
      features.forEach(item => {
        const div = document.createElement('div');
        div.className = 'feature-item';
        div.innerHTML = `<h3>${item.label}</h3><p>${item.value}</p>`;
        featuresGrid.appendChild(div);
      });

      // Descripción y amenidades
      document.getElementById('property-description').textContent = config.descripcion;
      const amenitiesList = document.getElementById('amenities-list');
      config.amenities.forEach(amenity => {
        const li = document.createElement('li');
        li.textContent = amenity;
        amenitiesList.appendChild(li);
      });

      // Mapa
      const mapContainer = document.getElementById('map-container');
      if (config.maps_embed_url) {
        const iframe = document.createElement('iframe');
        iframe.src = config.maps_embed_url;
        iframe.width = '100%';
        iframe.height = '400';
        iframe.style.border = '0';
        iframe.allowFullscreen = '';
        iframe.loading = 'lazy';
        iframe.referrerPolicy = 'no-referrer-when-downgrade';
        mapContainer.appendChild(iframe);
      }

      // Etiquetas meta dinámicas
      document.getElementById('og-title').content = config.titulo;
      document.getElementById('og-description').content = config.descripcion;
      if (firstImage) {
        document.getElementById('og-image').content = firstImage;
      }
      document.getElementById('og-url').content = window.location.href;

      // Schema.org
      const schemaData = {
        "@context": "https://schema.org",
        "@type": "RealEstateListing",
        "name": config.titulo,
        "description": config.descripcion,
        "address": {
          "@type": "PostalAddress",
          "streetAddress": config.direccion,
          "addressLocality": "Calera de Tango",
          "addressCountry": "CL"
        },
        "floorSize": {
          "@type": "QuantitativeValue",
          "value": config.metros_utiles,
          "unitCode": "MTK"
        },
        "numberOfRooms": config.dormitorios,
        "price": config[' precio venta 2025 '] or "",
        "priceCurrency": "CLF",
        "image": config.images.map(img => 'assets/images/' + img),
        "url": window.location.href
      };
      const script = document.createElement('script');
      script.type = 'application/ld+json';
      script.textContent = JSON.stringify(schemaData);
      document.head.appendChild(script);
    })
    .catch(err => console.error('Error loading config:', err));

  // Manejo del formulario
  const form = document.getElementById('contact-form');
  form.addEventListener('submit', function(event) {
    event.preventDefault();
    const submitBtn = form.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    const status = document.getElementById('form-status');
    status.textContent = 'Enviando...';

    const formData = new FormData(form);
    fetch('server/mail.php', {
      method: 'POST',
      body: formData
    })
    .then(response => response.json())
    .then(data => {
      if (data.ok) {
        status.textContent = '¡Mensaje enviado con éxito!';
        form.reset();
      } else {
        status.textContent = 'Ocurrió un error: ' + (data.error || 'Inténtalo nuevamente');
      }
      submitBtn.disabled = false;
    })
    .catch(error => {
      status.textContent = 'No se pudo enviar el mensaje.';
      submitBtn.disabled = false;
    });
  });
});
