  const heroImage = document.getElementById('heroGalleryImage');
  const galleryImages = (window.galleryImages || []).filter(Boolean);

  const shuffleArray = (array) => {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
  };

  if (heroImage && galleryImages.length) {
    shuffleArray(galleryImages);
    let heroIndex = 0;
    const showHeroImage = () => {
      heroImage.classList.remove('active');
      setTimeout(() => {
        heroImage.src = galleryImages[heroIndex];
        heroImage.alt = `Gallery image ${heroIndex + 1}`;
        heroImage.classList.add('active');
        heroIndex = (heroIndex + 1) % galleryImages.length;
      }, 120);
    };

    showHeroImage();
    setInterval(showHeroImage, 3000);
  }

  // highlight active nav link based on scroll position
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.topbar .nav a');
  const projectTriggers = document.querySelectorAll('.index-item[data-project]');
  const projectView = document.getElementById('project-view');
  const projectPanels = document.querySelectorAll('.project');

  projectTriggers.forEach(trigger => {
    const projectId = trigger?.getAttribute('data-project');
    const panel = document.getElementById(projectId);
    const previewSource = trigger.getAttribute('data-preview') || panel?.querySelector('.project-hero-img img')?.getAttribute('src');
    if (previewSource) {
      const preview = document.createElement('img');
      preview.className = 'index-item-preview';
      preview.src = previewSource;
      preview.alt = '';
      trigger.prepend(preview);
    }
    trigger.setAttribute('aria-controls', 'project-view');
    if (panel) {
      projectView.appendChild(panel);
    }
  });

  projectPanels.forEach(panel => {
    const footer = panel.querySelector('.project-foot-nav');
    if (!footer) return;

    const quickNav = document.createElement('nav');
    quickNav.className = 'project-quick-nav';
    quickNav.setAttribute('aria-label', 'Project navigation');

    projectTriggers.forEach(trigger => {
      const projectId = trigger.getAttribute('data-project');
      const targetPanel = document.getElementById(projectId);
      const previewSource = trigger.getAttribute('data-preview') || targetPanel?.querySelector('.project-hero-img img')?.getAttribute('src');
      const title = trigger.querySelector('.index-item-title')?.textContent?.trim();
      if (!targetPanel || !previewSource || !title) return;

      const link = document.createElement('button');
      link.type = 'button';
      link.className = 'project-quick-link';
      link.dataset.project = projectId;
      link.setAttribute('aria-label', `View ${title} project`);

      const image = document.createElement('img');
      image.src = previewSource;
      image.alt = '';

      const label = document.createElement('span');
      label.textContent = title;

      link.append(image, label);
      quickNav.appendChild(link);
    });

    footer.prepend(quickNav);
  });

  function closeProjectPanels(){
    projectTriggers.forEach(btn => {
      btn.setAttribute('aria-expanded','false');
      btn.closest('.index-entry')?.classList.remove('selected');
    });
    projectPanels.forEach(panel => panel.classList.remove('active'));
    projectView.querySelectorAll('.project-quick-link').forEach(link => {
      link.classList.remove('active');
      link.removeAttribute('aria-current');
    });
    projectView.classList.remove('has-selection');
  }

  function openProject(id){
    closeProjectPanels();
    const trigger = document.querySelector(`.index-item[data-project="${id}"]`);
    const panel = document.getElementById(id);
    if (trigger && panel) {
      trigger.setAttribute('aria-expanded','true');
      trigger.closest('.index-entry')?.classList.add('selected');
      panel.classList.add('active');
      projectView.querySelectorAll('.project-quick-link').forEach(link => {
        const isCurrent = link.dataset.project === id;
        link.classList.toggle('active', isCurrent);
        if (isCurrent) {
          link.setAttribute('aria-current', 'location');
        } else {
          link.removeAttribute('aria-current');
        }
      });
      projectView.classList.add('has-selection');
    }
  }

  projectTriggers.forEach(trigger => {
    trigger.addEventListener('click', () => {
      const targetId = trigger.getAttribute('data-project');
      openProject(targetId);
      document.getElementById(targetId)?.scrollIntoView({ behavior:'smooth', block:'start' });
    });
  });

  projectView.addEventListener('click', event => {
    const link = event.target.closest('.project-quick-link');
    if (!link) return;
    const targetId = link.dataset.project;
    openProject(targetId);
    document.getElementById(targetId)?.scrollIntoView({ behavior:'smooth', block:'start' });
  });

  document.querySelectorAll('.close-project').forEach(button => {
    button.addEventListener('click', () => {
      closeProjectPanels();
    });
  });

  document.querySelectorAll('.project a[href^="#"]').forEach(link => {
    link.addEventListener('click', (event) => {
      const targetId = link.getAttribute('href').slice(1);
      if (targetId && document.getElementById(targetId)?.classList.contains('project')) {
        event.preventDefault();
        openProject(targetId);
      }
    });
  });

  function onScroll(){
    let current = '';
    sections.forEach(sec => {
      const rect = sec.getBoundingClientRect();
      if(rect.top <= 120 && rect.bottom > 120){
        current = sec.id;
      }
    });
    navLinks.forEach(link => {
      const href = link.getAttribute('href');
      const isWorkSection = current === 'index' || document.getElementById(current)?.classList.contains('project');
      link.classList.toggle('active', href === '#index' ? isWorkSection : href === '#' + current);
    });
  }

  window.addEventListener('scroll', onScroll, { passive:true });
  onScroll();
