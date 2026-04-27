/*
   1. FADE-IN KHI SCROLL
*/
function initScrollAnimations() {
  // Các element cần animate khi scroll vào view
  const targets = document.querySelectorAll(
    '.product-card, .section-header, .map-detail-row, .event-highlight, .page-hero'
  );

  // Cài delay stagger cho product cards
  document.querySelectorAll('.product-card').forEach((card, i) => {
    card.style.animationDelay = `${i * 0.08}s`;
  });

  // Tạo observer
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          // Không cần theo dõi nữa sau khi đã hiện
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1 } // Hiện khi 10% element vào viewport
  );

  targets.forEach((el) => {
    // Đặt trạng thái ban đầu (ẩn)
    el.style.opacity = '0';
    el.style.transform = 'translateY(20px)';
    el.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
    observer.observe(el);
  });
}

/* Khi element được thêm class in-view → hiện ra */
document.addEventListener('DOMContentLoaded', () => {
  // Thêm style động cho class in-view
  const style = document.createElement('style');
  style.textContent = `.in-view { opacity: 1 !important; transform: translateY(0) !important; }`;
  document.head.appendChild(style);

  initScrollAnimations();
});


/* 
   2. TOAST NOTIFICATION (Thêm vào giỏ)
*/
function showToast(message) {
  // Xóa toast cũ nếu còn
  const existing = document.querySelector('.toast');
  if (existing) existing.remove();

  // Tạo toast mới
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = `
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
         stroke="currentColor" stroke-width="2.5">
      <path d="M20 6L9 17l-5-5"/>
    </svg>
    ${message}
  `;
  document.body.appendChild(toast);

  // Tự động ẩn sau 2.5 giây
  setTimeout(() => {
    toast.classList.add('hide');
    setTimeout(() => toast.remove(), 350);
  }, 2500);
}


/* 
   THÊM VÀO GIỎ 
*/
function initAddToCart() {
  document.addEventListener('click', (e) => {
    // Kiểm tra nếu click vào nút thêm giỏ hàng
    const btn = e.target.closest('.btn-add-cart');
    if (!btn) return;

    const card = btn.closest('.product-card');
    const title = card?.querySelector('.product-title')?.textContent?.trim() || 'Sản phẩm';

    showToast(`Đã thêm "${title}" vào giỏ hàng`);
  });
}


/* 
   FILTER BUTTONS (Lọc sản phẩm)
*/
function initFilters() {
  const filterBtns = document.querySelectorAll('.filter-btn');
  if (!filterBtns.length) return;

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      // Bỏ active tất cả, set active cho cái được click
      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.dataset.filter;
      const cards = document.querySelectorAll('.product-card');
      let shown = 0;

      cards.forEach((card) => {
        const match = filter === 'all' || card.dataset.genre === filter;
        // Hiện/ẩn với transition
        if (match) {
          card.style.display = '';
          card.style.opacity = '0';
          card.style.transform = 'translateY(12px)';
          // Dùng requestAnimationFrame để transition hoạt động
          requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              card.style.opacity = '1';
              card.style.transform = 'translateY(0)';
            });
          });
          shown++;
        } else {
          card.style.opacity = '0';
          card.style.transform = 'translateY(12px)';
          setTimeout(() => {
            if (card.dataset.genre !== filter && filter !== 'all') {
              card.style.display = 'none';
            }
          }, 250);
        }
      });

      // Cập nhật số kết quả nếu có
      const countEl = document.querySelector('.result-count');
      if (countEl) {
        countEl.textContent = `${shown} sản phẩm`;
      }
    });
  });
}


/* 
   SEARCH — Lọc 
*/
function initSearch() {
  const searchInput = document.querySelector('.nav-search input');
  if (!searchInput) return;

  searchInput.addEventListener('input', (e) => {
    const query = e.target.value.toLowerCase().trim();
    const cards = document.querySelectorAll('.product-card');

    cards.forEach((card) => {
      const artist = card.querySelector('.product-artist')?.textContent?.toLowerCase() || '';
      const title  = card.querySelector('.product-title')?.textContent?.toLowerCase() || '';

      const match = !query || artist.includes(query) || title.includes(query);
      card.style.display = match ? '' : 'none';
    });
  });
}


/* 
   6. HOVER VINYL SPIN 
/*
function initVinylHover() {
  document.querySelectorAll('.product-cover').forEach((cover) => {
    cover.addEventListener('mouseenter', () => {
      cover.querySelector('.cover-vinyl-peek')?.classList.add('spinning');
    });
    cover.addEventListener('mouseleave', () => {
      cover.querySelector('.cover-vinyl-peek')?.classList.remove('spinning');
    });
  });
}


/* 
   7. NAV ACTIVE LINK — Highlight link đang active
 */
function initNavActive() {
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach((link) => {
    const href = link.getAttribute('href');
    if (href && currentPage.includes(href.replace('.html', ''))) {
      link.classList.add('nav-active');
    }
  });
}


/* KHỞI CHẠY TẤT CẢ KHI DOM SẴN SÀNG */
document.addEventListener('DOMContentLoaded', () => {
  initAddToCart();
  initFilters();
  initSearch();
  initVinylHover();
  initNavActive();
});
