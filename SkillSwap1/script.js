/* =========================================================
   SkillSwap - Application Logic & Interactive State
   ========================================================= */

document.addEventListener('DOMContentLoaded', () => {
  // ---------------------------------------------------------
  // 1. Storage Keys & Sample Seed Data
  // ---------------------------------------------------------
  const STORAGE_KEYS = {
    SKILLS: 'skillswap_skills_v1',
    THEME: 'skillswap_theme_v1',
    USER: 'skillswap_user_v1',
    REQUESTS: 'skillswap_requests_v1'
  };

  const SAMPLE_SKILLS = [
    {
      id: 'seed-1',
      studentName: 'Aarav Patel',
      skillTitle: 'Python & Data Structures',
      category: 'Programming',
      level: 'Intermediate',
      mode: 'offer',
      description: 'Learn clean Python fundamentals, recursion, trees, and interview problem-solving strategies with weekly practice sets.',
      isCustom: false
    },
    {
      id: 'seed-2',
      studentName: 'Maya Lin',
      skillTitle: 'Figma UI Prototyping',
      category: 'UI/UX Design',
      level: 'Advanced',
      mode: 'offer',
      description: 'Master auto-layout, design systems, interactive components, and micro-animations in Figma for hackathons and portfolios.',
      isCustom: false
    },
    {
      id: 'seed-3',
      studentName: "Liam O'Connor",
      skillTitle: 'Responsive CSS & Vanilla JS',
      category: 'Web Development',
      level: 'Beginner',
      mode: 'offer',
      description: 'Build modern SaaS landing pages using semantic HTML5, Flexbox, Grid, and clean DOM manipulation without frameworks.',
      isCustom: false
    },
    {
      id: 'seed-4',
      studentName: 'Sneha Verma',
      skillTitle: 'Intro to Machine Learning',
      category: 'AI & ML',
      level: 'Intermediate',
      mode: 'offer',
      description: 'Hands-on walkthrough of scikit-learn, regression models, data preprocessing, and model evaluation metrics.',
      isCustom: false
    },
    {
      id: 'seed-5',
      studentName: 'Dev Kapoor',
      skillTitle: 'Public Speaking & Pitching',
      category: 'Communication',
      level: 'Beginner',
      mode: 'seek',
      description: 'Looking for a peer mentor to help me structure confident 3-minute hackathon pitches and overcome stage anxiety.',
      isCustom: false
    },
    {
      id: 'seed-6',
      studentName: 'Elena Rostova',
      skillTitle: 'Full-Stack REST APIs with Node',
      category: 'Web Development',
      level: 'Advanced',
      mode: 'seek',
      description: 'Comfortable with frontend JavaScript and looking to swap UI design help for guidance on Express API architecture.',
      isCustom: false
    },
    {
      id: 'seed-7',
      studentName: 'Noah Kim',
      skillTitle: 'Technical Interview Prep (C++)',
      category: 'Programming',
      level: 'Advanced',
      mode: 'offer',
      description: "Let's practice dynamic programming, graphs, and mock coding interviews together twice a week.",
      isCustom: false
    },
    {
      id: 'seed-8',
      studentName: 'Zara Ahmed',
      skillTitle: 'Prompt Engineering & RAG Basics',
      category: 'AI & ML',
      level: 'Beginner',
      mode: 'seek',
      description: 'Excited to build an AI study assistant and seeking a fellow student to walk through embeddings and vector search.',
      isCustom: false
    },
    {
      id: 'seed-9',
      studentName: 'Lucas Silva',
      skillTitle: 'Storytelling for UX Case Studies',
      category: 'Communication',
      level: 'Intermediate',
      mode: 'offer',
      description: 'Turn your design and coding projects into compelling narratives that stand out to recruiters and hackathon judges.',
      isCustom: false
    }
  ];

  const SAMPLE_PROFILES = [
    {
      name: 'Maya Lin',
      major: 'Human-Computer Interaction - Junior',
      bio: 'Design lead at the campus product club. Love turning rough ideas into accessible interfaces.',
      teaches: ['Figma', 'Design Systems'],
      learns: ['JavaScript', 'React'],
      rating: '4.9 ★ (28 swaps)'
    },
    {
      name: 'Aarav Patel',
      major: 'Computer Science - Senior',
      bio: 'Passionate about algorithms, backend tooling, and helping freshmen ship their first projects.',
      teaches: ['Python', 'DSA'],
      learns: ['UI/UX Design', 'Public Speaking'],
      rating: '5.0 ★ (34 swaps)'
    },
    {
      name: 'Sneha Verma',
      major: 'Data Science & AI - Junior',
      bio: 'Researching computer vision and building open-source student study tools.',
      teaches: ['Scikit-Learn', 'Pandas'],
      learns: ['CSS Grid', 'Technical Writing'],
      rating: '4.8 ★ (19 swaps)'
    }
  ];

  // ---------------------------------------------------------
  // 2. Application State
  // ---------------------------------------------------------
  let skills = loadSkills();
  let requestedIds = loadRequestedIds();
  let currentCategory = 'All';
  let currentSearch = '';
  let currentModeFilter = 'all';
  let activeSwapTarget = null;

  // ---------------------------------------------------------
  // 3. DOM References
  // ---------------------------------------------------------
  const htmlEl = document.documentElement;
  const navbar = document.getElementById('navbar');
  const themeToggle = document.getElementById('themeToggle');
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const navMenu = document.getElementById('navMenu');

  const openAuthBtn = document.getElementById('openAuthBtn');
  const mobileAuthBtn = document.getElementById('mobileAuthBtn');
  const authModal = document.getElementById('authModal');
  const closeAuthModal = document.getElementById('closeAuthModal');
  const loginTabBtn = document.getElementById('loginTabBtn');
  const signupTabBtn = document.getElementById('signupTabBtn');
  const loginForm = document.getElementById('loginForm');
  const signupForm = document.getElementById('signupForm');

  const skillSearch = document.getElementById('skillSearch');
  const clearSearchBtn = document.getElementById('clearSearchBtn');
  const typeFilter = document.getElementById('typeFilter');
  const categoryPills = document.querySelectorAll('.category-pill');
  const skillsGrid = document.getElementById('skillsGrid');
  const skillsCount = document.getElementById('skillsCount');
  const emptyState = document.getElementById('emptyState');
  const resetFiltersBtn = document.getElementById('resetFiltersBtn');
  const statTotalSkills = document.getElementById('statTotalSkills');

  const addSkillForm = document.getElementById('addSkillForm');
  const communityGrid = document.getElementById('communityGrid');

  const swapModal = document.getElementById('swapModal');
  const closeSwapModal = document.getElementById('closeSwapModal');
  const swapModalTitle = document.getElementById('swapModalTitle');
  const swapModalSubtitle = document.getElementById('swapModalSubtitle');
  const swapModalBadge = document.getElementById('swapModalBadge');
  const swapForm = document.getElementById('swapForm');

  const toastContainer = document.getElementById('toastContainer');

  // ---------------------------------------------------------
  // 4. Helper Utilities
  // ---------------------------------------------------------
  function safeStorageGet(key) {
    try {
      return localStorage.getItem(key);
    } catch (err) {
      return null;
    }
  }

  function safeStorageSet(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch (err) {
      console.warn('Could not save to localStorage:', err);
    }
  }

  function safeStorageRemove(key) {
    try {
      localStorage.removeItem(key);
    } catch (err) {
      console.warn('Could not remove from localStorage:', err);
    }
  }

  function loadSkills() {
    try {
      const saved = safeStorageGet(STORAGE_KEYS.SKILLS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (err) {
      console.warn('Could not parse skills from localStorage:', err);
    }
    safeStorageSet(STORAGE_KEYS.SKILLS, JSON.stringify(SAMPLE_SKILLS));
    return SAMPLE_SKILLS.slice();
  }

  function saveSkills() {
    safeStorageSet(STORAGE_KEYS.SKILLS, JSON.stringify(skills));
    updateStats();
  }

  function loadRequestedIds() {
    try {
      const saved = safeStorageGet(STORAGE_KEYS.REQUESTS);
      return saved ? JSON.parse(saved) : [];
    } catch (err) {
      return [];
    }
  }

  function saveRequestedIds() {
    safeStorageSet(STORAGE_KEYS.REQUESTS, JSON.stringify(requestedIds));
  }

  function getInitials(name) {
    const initials = String(name || '')
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map(part => (part && part[0] ? part[0].toUpperCase() : ''))
      .join('');
    return initials || 'ST';
  }

  function escapeHTML(str) {
    const div = document.createElement('div');
    div.textContent = String(str || '');
    return div.innerHTML;
  }

  function showToast(message, type) {
    const toastType = type || 'success';
    if (!toastContainer) return;

    const toast = document.createElement('div');
    toast.className = 'toast toast-' + toastType;
    toast.innerHTML =
      '<span>' + (toastType === 'success' ? '✓' : 'ℹ') + '</span>' +
      '<span>' + escapeHTML(message) + '</span>';

    toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(20px)';
      toast.style.transition = '0.25s ease';
      setTimeout(() => {
        if (toast.parentNode) {
          toast.parentNode.removeChild(toast);
        }
      }, 250);
    }, 3400);
  }

  function setFieldError(inputId, message) {
    const input = document.getElementById(inputId);
    const errEl = document.getElementById('err-' + inputId);
    if (input && errEl) {
      const group = input.closest('.form-group');
      if (message) {
        if (group) group.classList.add('has-error');
        errEl.textContent = message;
      } else {
        if (group) group.classList.remove('has-error');
        errEl.textContent = '';
      }
    }
  }

  function clearFormErrors(form) {
    if (!form) return;
    form.querySelectorAll('.form-group').forEach(group => {
      group.classList.remove('has-error');
    });
    form.querySelectorAll('.error-msg').forEach(el => {
      el.textContent = '';
    });
  }

  function updateStats() {
    if (statTotalSkills) {
      statTotalSkills.textContent = String(1231 + skills.length) + '+';
    }
  }

  // ---------------------------------------------------------
  // 5. Theme Toggle (Light / Dark Mode)
  // ---------------------------------------------------------
  function initTheme() {
    const savedTheme = safeStorageGet(STORAGE_KEYS.THEME) || 'light';
    htmlEl.setAttribute('data-theme', savedTheme);
  }

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const current = htmlEl.getAttribute('data-theme');
      const next = current === 'dark' ? 'light' : 'dark';
      htmlEl.setAttribute('data-theme', next);
      safeStorageSet(STORAGE_KEYS.THEME, next);
      showToast('Switched to ' + next + ' mode', 'info');
    });
  }

  initTheme();

  // ---------------------------------------------------------
  // 6. Responsive Mobile Navigation & Active Scroll Links
  // ---------------------------------------------------------
  if (mobileMenuBtn && navMenu) {
    mobileMenuBtn.addEventListener('click', () => {
      const isOpen = navMenu.classList.toggle('open');
      mobileMenuBtn.classList.toggle('open', isOpen);
      mobileMenuBtn.setAttribute('aria-expanded', String(isOpen));
    });
  }

  document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
      if (navMenu) navMenu.classList.remove('open');
      if (mobileMenuBtn) {
        mobileMenuBtn.classList.remove('open');
        mobileMenuBtn.setAttribute('aria-expanded', 'false');
      }
    });
  });

  window.addEventListener('scroll', () => {
    if (navbar) {
      navbar.classList.toggle('scrolled', window.scrollY > 12);
    }

    const sections = document.querySelectorAll('main section[id]');
    let currentId = 'home';
    sections.forEach(sec => {
      const top = sec.offsetTop - 120;
      if (window.scrollY >= top) {
        currentId = sec.getAttribute('id') || 'home';
      }
    });

    document.querySelectorAll('.nav-link').forEach(link => {
      link.classList.toggle('active', link.getAttribute('href') === '#' + currentId);
    });
  });

  // ---------------------------------------------------------
  // 7. Render Skill Cards & Dynamic Filtering
  // ---------------------------------------------------------
  function getLevelBadgeClass(level) {
    if (level === 'Beginner') return 'badge-success';
    if (level === 'Intermediate') return 'badge-blue';
    return 'badge-amber';
  }

  function renderSkills() {
    if (!skillsGrid || !skillsCount || !emptyState) return;

    const query = currentSearch.trim().toLowerCase();

    const filtered = skills.filter(item => {
      const matchesCategory = currentCategory === 'All' || item.category === currentCategory;

      const matchesMode =
        currentModeFilter === 'all' ||
        (currentModeFilter === 'learn' && item.mode === 'offer') ||
        (currentModeFilter === 'teach' && item.mode === 'seek');

      const matchesSearch =
        !query ||
        item.skillTitle.toLowerCase().includes(query) ||
        item.studentName.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query);

      return matchesCategory && matchesMode && matchesSearch;
    });

    skillsCount.textContent = 'Showing ' + filtered.length + ' ' + (filtered.length === 1 ? 'skill' : 'skills');

    if (filtered.length === 0) {
      skillsGrid.innerHTML = '';
      emptyState.hidden = false;
      return;
    }

    emptyState.hidden = true;

    skillsGrid.innerHTML = filtered
      .map(item => {
        const isOffer = item.mode === 'offer';
        const isRequested = requestedIds.indexOf(item.id) !== -1;
        const actionLabel = isRequested ? 'Requested ✓' : isOffer ? 'Learn' : 'Teach';
        const deleteButton = item.isCustom
          ? '<button type="button" class="delete-skill-btn" data-delete-id="' + escapeHTML(item.id) + '" title="Remove skill" aria-label="Remove skill">&times;</button>'
          : '';

        return (
          '<article class="glass-card skill-card" data-id="' + escapeHTML(item.id) + '">' +
            '<div>' +
              '<div class="skill-card-top">' +
                '<div class="student-meta">' +
                  '<div class="avatar-circle">' + escapeHTML(getInitials(item.studentName)) + '</div>' +
                  '<div>' +
                    '<div class="student-name">' + escapeHTML(item.studentName) + '</div>' +
                    '<div class="student-role-label">' + (isOffer ? 'Offering to teach' : 'Looking to learn') + '</div>' +
                  '</div>' +
                '</div>' +
                deleteButton +
              '</div>' +
              '<div class="skill-body" style="margin-top: 16px;">' +
                '<h3>' + escapeHTML(item.skillTitle) + '</h3>' +
                '<p>' + escapeHTML(item.description) + '</p>' +
              '</div>' +
            '</div>' +
            '<div>' +
              '<div class="skill-tags" style="margin-bottom: 16px;">' +
                '<span class="badge badge-purple">' + escapeHTML(item.category) + '</span>' +
                '<span class="badge ' + getLevelBadgeClass(item.level) + '">' + escapeHTML(item.level) + '</span>' +
              '</div>' +
              '<div class="skill-card-footer">' +
                '<span class="student-role-label">' + (isOffer ? 'Mentor Ready' : 'Peer Seeking Help') + '</span>' +
                '<button type="button" class="btn btn-primary btn-sm ' + (isRequested ? 'swap-btn-requested' : '') + '" data-swap-id="' + escapeHTML(item.id) + '">' +
                  actionLabel +
                '</button>' +
              '</div>' +
            '</div>' +
          '</article>'
        );
      })
      .join('');
  }

  if (skillSearch) {
    skillSearch.addEventListener('input', e => {
      currentSearch = e.target.value;
      if (clearSearchBtn) {
        clearSearchBtn.hidden = currentSearch.length === 0;
      }
      renderSkills();
    });
  }

  if (clearSearchBtn && skillSearch) {
    clearSearchBtn.addEventListener('click', () => {
      currentSearch = '';
      skillSearch.value = '';
      clearSearchBtn.hidden = true;
      renderSkills();
      skillSearch.focus();
    });
  }

  if (typeFilter) {
    typeFilter.addEventListener('change', e => {
      currentModeFilter = e.target.value;
      renderSkills();
    });
  }

  categoryPills.forEach(pill => {
    pill.addEventListener('click', () => {
      categoryPills.forEach(btn => btn.classList.remove('active'));
      pill.classList.add('active');
      currentCategory = pill.getAttribute('data-category') || 'All';
      renderSkills();
    });
  });

  if (resetFiltersBtn) {
    resetFiltersBtn.addEventListener('click', () => {
      currentSearch = '';
      currentCategory = 'All';
      currentModeFilter = 'all';
      if (skillSearch) skillSearch.value = '';
      if (typeFilter) typeFilter.value = 'all';
      if (clearSearchBtn) clearSearchBtn.hidden = true;
      categoryPills.forEach(btn => {
        btn.classList.toggle('active', btn.getAttribute('data-category') === 'All');
      });
      renderSkills();
    });
  }

  if (skillsGrid) {
    skillsGrid.addEventListener('click', e => {
      if (!(e.target instanceof Element)) return;

      const deleteBtn = e.target.closest('[data-delete-id]');
      if (deleteBtn) {
        const id = deleteBtn.getAttribute('data-delete-id');
        skills = skills.filter(s => s.id !== id);
        saveSkills();
        renderSkills();
        showToast('Skill card removed', 'info');
        return;
      }

      const swapBtn = e.target.closest('[data-swap-id]');
      if (swapBtn) {
        const id = swapBtn.getAttribute('data-swap-id');
        const skillItem = skills.find(s => s.id === id);
        if (skillItem) {
          openSwapModal({
            id: skillItem.id,
            name: skillItem.studentName,
            title: skillItem.skillTitle,
            action: skillItem.mode === 'offer' ? 'Learn' : 'Teach'
          });
        }
      }
    });
  }

  // ---------------------------------------------------------
  // 8. Add New Skill Form Validation & LocalStorage Persistence
  // ---------------------------------------------------------
  if (addSkillForm) {
    addSkillForm.addEventListener('submit', e => {
      e.preventDefault();
      clearFormErrors(addSkillForm);

      const studentName = document.getElementById('studentName').value.trim();
      const skillTitle = document.getElementById('skillTitle').value.trim();
      const skillCategory = document.getElementById('skillCategory').value;
      const skillLevel = document.getElementById('skillLevel').value;
      const skillMode = document.getElementById('skillMode').value;
      const skillDesc = document.getElementById('skillDesc').value.trim();

      let isValid = true;

      if (studentName.length < 2) {
        setFieldError('studentName', 'Please enter your name (at least 2 characters).');
        isValid = false;
      }
      if (skillTitle.length < 3) {
        setFieldError('skillTitle', 'Please enter a descriptive skill title.');
        isValid = false;
      }
      if (!skillCategory) {
        setFieldError('skillCategory', 'Please choose a category.');
        isValid = false;
      }
      if (!skillLevel) {
        setFieldError('skillLevel', 'Please choose a skill level.');
        isValid = false;
      }
      if (!skillMode) {
        setFieldError('skillMode', 'Please choose whether you offer or seek this skill.');
        isValid = false;
      }
      if (skillDesc.length < 10) {
        setFieldError('skillDesc', 'Please add a description (at least 10 characters).');
        isValid = false;
      }

      if (!isValid) return;

      const newSkill = {
        id: 'custom-' + Date.now(),
        studentName: studentName,
        skillTitle: skillTitle,
        category: skillCategory,
        level: skillLevel,
        mode: skillMode,
        description: skillDesc,
        isCustom: true
      };

      skills.unshift(newSkill);
      saveSkills();
      renderSkills();
      addSkillForm.reset();
      clearFormErrors(addSkillForm);
      showToast('Your skill has been added', 'success');
    });
  }

  renderSkills();
  updateStats();
});