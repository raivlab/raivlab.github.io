(function () {
  const site = window.raivSite;
  const { data, make, renderEach, link } = site;

  const albumImages = (album) => {
    const imageItems = Array.isArray(album.images) ? album.images : [];
    const slides = imageItems
      .map((item) => {
        if (typeof item === "string") return { src: item, alt: album.imageAlt || album.title };
        return { src: item?.src, alt: item?.alt || album.imageAlt || album.title };
      })
      .filter((item) => item.src);

    if (!slides.length && album.imageSrc) {
      slides.push({ src: album.imageSrc, alt: album.imageAlt || album.title });
    }

    return slides;
  };

  const albumSlideIntervalMs = 2000;

  const renderAlbumSlider = (album) => {
    const slides = albumImages(album);
    const slider = make("div", "album-slider");
    slider.setAttribute("aria-label", `${album.title} photos`);

    const image = make("img");
    image.loading = "lazy";
    image.decoding = "async";
    slider.append(image);

    const status = make("span", "album-slide-status sr-only");
    status.setAttribute("aria-live", "polite");
    slider.append(status);

    let currentIndex = 0;
    let autoplayId = null;
    const dots = [];

    const updateSlide = (index) => {
      if (!slides.length) return;
      currentIndex = (index + slides.length) % slides.length;
      const slide = slides[currentIndex];
      image.src = slide.src;
      image.alt = slide.alt || album.title;
      status.textContent = `${currentIndex + 1} / ${slides.length}`;
      dots.forEach((dot, dotIndex) => {
        const active = dotIndex === currentIndex;
        dot.classList.toggle("active", active);
        dot.setAttribute("aria-current", active ? "true" : "false");
      });
    };

    const stopAutoplay = () => {
      if (autoplayId) window.clearInterval(autoplayId);
      autoplayId = null;
    };

    const startAutoplay = () => {
      if (slides.length <= 1) return;
      stopAutoplay();
      autoplayId = window.setInterval(() => updateSlide(currentIndex + 1), albumSlideIntervalMs);
    };

    if (slides.length > 1) {
      const dotList = make("div", "album-slide-dots");
      dotList.setAttribute("role", "tablist");
      dotList.setAttribute("aria-label", `${album.title} photo selector`);

      slides.forEach((slide, index) => {
        const dot = make("button", "album-slide-dot");
        dot.type = "button";
        dot.setAttribute("role", "tab");
        dot.setAttribute("aria-label", `Show photo ${index + 1} of ${slides.length}`);
        dot.addEventListener("click", () => {
          updateSlide(index);
          startAutoplay();
        });
        dots.push(dot);
        dotList.append(dot);
      });

      slider.append(dotList);
      slider.addEventListener("mouseenter", stopAutoplay);
      slider.addEventListener("mouseleave", startAutoplay);
      slider.addEventListener("focusin", stopAutoplay);
      slider.addEventListener("focusout", startAutoplay);
    }

    updateSlide(0);
    startAutoplay();
    return slider;
  };

  const renderAlbums = () => {
    renderEach('[data-render="albums"]', (target) => {
      (data.albums || []).forEach((album) => {
        const card = make("article", "album-card");
        const body = make("div", "album-card-body");
        body.append(make("h2", null, album.title), make("p", "album-date", album.date));
        card.append(renderAlbumSlider(album), body);
        target.append(card);
      });
    });
  };

  const renderCalendar = () => {
    renderEach('[data-render="calendar"]', (target) => {
      if (!data.calendar?.embedSrc) return;
      const iframe = make("iframe", "calendar-frame");
      iframe.src = data.calendar.embedSrc;
      iframe.title = data.calendar.title || "Calendar";
      iframe.loading = "lazy";
      target.append(iframe);
    });
  };

  const renderRecruiting = () => {
    renderEach('[data-render="recruiting"]', (target) => {
      if (!data.recruiting) return;
      const status = data.recruiting.status || "open";
      const recruitingState = data.recruiting.states?.[status] || {};
      const state = { ...data.recruiting, ...recruitingState };
      if (state.hidden) {
        target.hidden = true;
        return;
      }
      const panel = make("div", "section-inner recruiting-panel recruiting-strip");
      const copy = make("p", "recruiting-copy", state.summary);
      panel.append(copy);
      if (state.ctaLabel && state.ctaHref) {
        panel.append(link(state.ctaLabel, state.ctaHref, "button button-primary"));
      }
      target.append(panel);
    });
  };

  const renderRecruitingDetail = () => {
    renderEach('[data-render="recruiting-detail"]', (target) => {
      if (!data.recruiting) return;
      const status = data.recruiting.status || "open";
      const state = { ...data.recruiting, ...(data.recruiting.states?.[status] || {}) };
      if (state.hidden) {
        target.hidden = true;
        return;
      }
      target.append(
        make("h2", null, data.recruiting.title),
        make("p", null, state.summary)
      );
      const list = make("ul", "clean-list");
      (data.recruiting.bullets || []).forEach((item) => list.append(make("li", null, item)));
      target.append(list);
      if (state.ctaLabel && state.ctaHref) {
        target.append(link(state.ctaLabel, state.ctaHref, "button button-primary"));
      }
    });
  };

  const renderJoinItems = (section) => {
    if (section.layout === "areas") {
      const grid = make("div", "join-area-grid");
      (section.items || []).forEach((item) => {
        const card = make("article", "join-area-card");
        card.append(make("h3", null, item.title));
        const list = make("ul", "clean-list join-mini-list");
        (item.bullets || []).forEach((bullet) => list.append(make("li", null, bullet)));
        card.append(list);
        grid.append(card);
      });
      return grid;
    }

    const listClass = section.layout === "positions" ? "join-position-list" : "clean-list";
    const list = make("ul", listClass);
    (section.items || []).forEach((item) => list.append(make("li", null, item)));
    return list;
  };

  const renderJoinPageBlock = (joinPage, className) => {
    const block = make("div", ["join-page-block", className].filter(Boolean).join(" "));
    block.append(make("h2", null, joinPage.title));
    (joinPage.intro || []).forEach((paragraph) => block.append(make("p", "join-lead", paragraph)));

    (joinPage.sections || []).forEach((section) => {
      const sectionNode = make("section", "join-section");
      sectionNode.append(make("h3", null, section.title));
      (section.paragraphs || []).forEach((paragraph) => {
        const node = make("p");
        if (Array.isArray(paragraph)) {
          paragraph.forEach((part) => {
            let content = part.href ? link(part.text, part.href, "text-link") : document.createTextNode(part.text);
            if (part.strong) {
              const strong = make("strong", part.accent ? "join-text-accent" : null);
              strong.append(content);
              content = strong;
            }
            node.append(content);
          });
        } else {
          node.textContent = paragraph;
        }
        sectionNode.append(node);
      });
      if ((section.items || []).length) sectionNode.append(renderJoinItems(section));
      if (section.ctaHref && section.ctaLabel) {
        sectionNode.append(link(section.ctaLabel, section.ctaHref, "button button-primary"));
      }
      block.append(sectionNode);
    });

    return block;
  };

  const renderJoinLanguageToggle = () => {
    const toggle = make("div", "join-language-toggle");
    toggle.setAttribute("role", "group");
    toggle.setAttribute("aria-label", "Join page language");

    [
      ["ko", "KOR"],
      ["en", "ENG"],
    ].forEach(([lang, label]) => {
      const button = make("button", null, label);
      button.type = "button";
      button.dataset.joinLang = lang;
      toggle.append(button);
    });

    return toggle;
  };

  const setJoinLanguage = (target, lang) => {
    target.dataset.activeLanguage = lang;

    target.querySelectorAll("[data-join-lang]").forEach((button) => {
      const active = button.dataset.joinLang === lang;
      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", String(active));
    });

    target.querySelectorAll("[data-join-lang-panel]").forEach((panel) => {
      panel.hidden = panel.dataset.joinLangPanel !== lang;
    });
  };

  const renderJoinPage = () => {
    renderEach('[data-render="join-page"]', (target) => {
      const joinPage = data.joinPage;
      if (!joinPage) return;

      const toggle = renderJoinLanguageToggle();
      const koreanBlock = joinPage.korean
        ? renderJoinPageBlock(joinPage.korean, "join-page-block-ko")
        : renderJoinPageBlock(joinPage, "join-page-block-en");
      koreanBlock.dataset.joinLangPanel = joinPage.korean ? "ko" : "en";

      target.replaceChildren();
      target.append(toggle, koreanBlock);

      if (joinPage.korean) {
        const englishBlock = renderJoinPageBlock(joinPage, "join-page-block-en");
        englishBlock.dataset.joinLangPanel = "en";
        target.append(englishBlock);
      }

      toggle.addEventListener("click", (event) => {
        const button = event.target.closest("[data-join-lang]");
        if (!button) return;
        setJoinLanguage(target, button.dataset.joinLang);
      });

      setJoinLanguage(target, "ko");
    });
  };

  const projectFieldLabels = {
    ko: {
      role: "역할",
      period: "기간",
      fundingSource: "지원기관",
      program: "프로그램",
      title: "과제명",
    },
    en: {
      role: "Role",
      period: "Period",
      fundingSource: "Funding Source",
      program: "Program",
      title: "Title",
    },
  };

  const renderFundedProjectCard = (project, language) => {
    const contentKey = language === "ko" ? "korean" : "english";
    const content = project[contentKey];
    const labels = projectFieldLabels[language];
    const card = make("article", "funded-project-card");
    const copy = make("div", "funded-project-copy");
    copy.append(make("h2", null, content.heading));

    ["role", "period", "fundingSource", "program", "title"].forEach((field) => {
      if (!content[field]) return;
      const row = make("div", "funded-project-detail");
      row.append(make("strong", null, labels[field]), make("span", null, content[field]));
      copy.append(row);
    });

    const footer = make("div", "funded-project-footer");
    if (project.newsLinks?.length) {
      const newsLinks = make("div", "inline-links");
      project.newsLinks.forEach((href, index) => {
        const label = language === "ko"
          ? `관련 뉴스 ${index + 1} (새 탭에서 열림)`
          : `News ${index + 1} (opens in a new tab)`;
        const newsLink = link("", href, "project-link-icon");
        newsLink.setAttribute("aria-label", label);
        newsLink.title = "News";
        const icon = make("img");
        icon.src = "assets/icon/news_b.png";
        icon.alt = "";
        icon.setAttribute("aria-hidden", "true");
        newsLink.append(icon);
        newsLinks.append(newsLink);
      });
      footer.append(newsLinks);
    }

    const figure = make("figure", "funded-project-figure");
    const image = make("img");
    image.src = project.imageSrc;
    image.alt =
      (typeof project.imageAlt === "object" ? project.imageAlt?.[contentKey] : project.imageAlt) || content.heading;
    image.loading = "lazy";
    image.decoding = "async";
    figure.append(image);
    card.append(copy, figure);

    const partners = (project.partnerLogos || []).filter((partner) => partner?.src && partner?.name).slice(0, 7);
    if (partners.length) {
      const logos = make("div", "funded-project-partners");
      logos.setAttribute("role", "group");
      logos.setAttribute("aria-label", language === "ko" ? "협력기관" : "Collaborating organizations");
      partners.forEach((partner) => {
        const item = partner.href
          ? link("", partner.href, "funded-project-partner")
          : make("span", "funded-project-partner");
        if (partner.href) {
          item.target = "_blank";
          item.rel = "noopener noreferrer";
          item.setAttribute("aria-label", language === "ko"
            ? `${partner.name} 홈페이지 (새 탭에서 열림)`
            : `${partner.name} website (opens in a new tab)`);
        } else {
          item.tabIndex = 0;
        }
        const logo = make("img");
        logo.src = partner.src;
        logo.alt = partner.name;
        logo.loading = "lazy";
        logo.decoding = "async";
        const tooltip = make("span", "funded-project-partner-tooltip", partner.name);
        tooltip.setAttribute("aria-hidden", "true");
        item.append(logo, tooltip);
        logos.append(item);
      });
      footer.append(logos);
    }
    if (footer.children.length) card.append(footer);
    return card;
  };

  const fundedProjectStart = (project) => {
    const period = project.korean?.period || project.english?.period || "";
    const match = String(period).match(/(\d{4})(?:\.(\d{1,2}))?/);
    if (!match) return Number.POSITIVE_INFINITY;
    return Number(match[1]) * 12 + Number(match[2] || 1);
  };

  const sortedFundedProjects = () =>
    (data.fundedProjects || [])
      .map((project, index) => ({ project, index, start: fundedProjectStart(project) }))
      .sort((a, b) => a.start - b.start || a.index - b.index)
      .map(({ project }) => project);

  const renderFundedProjectPanel = (language) => {
    const panel = make("div", "funded-project-list");
    panel.dataset.projectLanguagePanel = language;
    panel.lang = language;
    sortedFundedProjects().forEach((project) => {
      const content = language === "ko" ? project.korean : project.english;
      if (content) panel.append(renderFundedProjectCard(project, language));
    });
    return panel;
  };

  const renderProjectLanguageToggle = () => {
    const toggle = make("div", "join-language-toggle project-language-toggle");
    toggle.setAttribute("role", "group");
    toggle.setAttribute("aria-label", "Projects page language");

    [
      ["ko", "KOR"],
      ["en", "ENG"],
    ].forEach(([language, label]) => {
      const button = make("button", null, label);
      button.type = "button";
      button.dataset.projectLanguage = language;
      toggle.append(button);
    });

    return toggle;
  };

  const setProjectLanguage = (target, language) => {
    target.dataset.activeLanguage = language;
    target.querySelectorAll("[data-project-language]").forEach((button) => {
      const active = button.dataset.projectLanguage === language;
      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    target.querySelectorAll("[data-project-language-panel]").forEach((panel) => {
      panel.hidden = panel.dataset.projectLanguagePanel !== language;
    });
  };

  const renderFundedProjects = () => {
    renderEach('[data-render="funded-projects"]', (target) => {
      const toggle = renderProjectLanguageToggle();
      target.replaceChildren(toggle, renderFundedProjectPanel("ko"), renderFundedProjectPanel("en"));
      toggle.addEventListener("click", (event) => {
        const button = event.target.closest("[data-project-language]");
        if (!button) return;
        setProjectLanguage(target, button.dataset.projectLanguage);
      });
      setProjectLanguage(target, "ko");
    });
  };

  const renderContact = () => {
    renderEach('[data-render="contact"]', (target) => {
      const contact = data.contactPage || data.contact;
      if (!contact) return;

      const panel = make("article", "contact-panel contact-info-panel");
      panel.append(make("h2", null, contact.title || "Contact Information"));

      const list = make("dl", "contact-list");
      [
        ["Email", contact.email],
        ["Phone", contact.phone],
        ["Address", contact.addressKr],
        ["Address", contact.addressEn],
      ].forEach(([term, description]) => {
        const item = make("div", "contact-item");
        const detail = make("dd");
        if (description instanceof Node) {
          detail.append(description);
        } else {
          detail.textContent = description;
        }
        item.append(make("dt", null, term), detail);
        list.append(item);
      });

      panel.append(list);
      target.append(panel);

      if (contact.mapEmbedSrc) {
        const mapPanel = make("div", "contact-map-panel");
        const iframe = make("iframe", "contact-map-frame");
        iframe.src = contact.mapEmbedSrc;
        iframe.title = contact.mapTitle || "RAIV Lab location";
        iframe.loading = "lazy";
        mapPanel.append(iframe);
        target.append(mapPanel);
      }
    });
  };

  Object.assign(site, {
    albumImages,
    renderAlbumSlider,
    renderAlbums,
    renderCalendar,
    renderRecruiting,
    renderRecruitingDetail,
    renderJoinItems,
    renderJoinPageBlock,
    renderJoinLanguageToggle,
    setJoinLanguage,
    renderJoinPage,
    renderFundedProjectCard,
    fundedProjectStart,
    sortedFundedProjects,
    renderFundedProjectPanel,
    renderProjectLanguageToggle,
    setProjectLanguage,
    renderFundedProjects,
    renderContact,
  });
})();
