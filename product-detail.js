(function () {
  const slug = new URLSearchParams(window.location.search).get("slug") || window.PRODUCT_SLUG;
  const catalog = window.PRODUCT_CATALOG || [];
  const product = catalog.find((item) => item.slug === slug);

  if (!product) {
    document.body.innerHTML = "<p style='padding:32px;font-family:IBM Plex Sans,sans-serif;'>Không tìm thấy sản phẩm.</p>";
    return;
  }

  const formatPrice = (value) => value.toLocaleString("vi-VN") + " ₫";
  const description = product.description || `${product.name} là một phát hành nổi bật của ${product.artist}, phù hợp cho người yêu nhạc và người sưu tầm ${product.format.toLowerCase()}.`;
  const hasTracklist = Array.isArray(product.tracklist) && product.tracklist.length > 0;

  document.title = `${product.name} | ${product.artist}`;

  document.body.innerHTML = `
    <nav>
      <a class="nav-logo" href="index.html">
        <span class="logo-dot"></span>
        re-record
      </a>

      <ul class="nav-links">
        <li><a href="index.html">TRANG CHỦ</a></li>
        <li><a ${product.format === "Vinyl" ? 'class="nav-active"' : ""} href="DiaThan.html">VINYL</a></li>
        <li><a ${product.format === "Cassette" ? 'class="nav-active"' : ""} href="cassette.html">CASSETTE</a></li>
        <li><a href="forourcollectors.html">BLOG</a></li>
      </ul>
    </nav>

    <div class="page-wrap">
      <div class="detail-container">
        <div class="detail-image">
          <img src="${product.image}" alt="${product.name} - ${product.artist}">
        </div>

        <div class="detail-content">
          <h1 class="detail-title">${product.name}</h1>
          <p class="detail-artist">${product.artist}</p>
          <p class="detail-type">${product.format}</p>
          <p class="detail-price">${formatPrice(product.price)}</p>

          <div class="detail-actions">
            <button type="button" data-add-to-cart="${product.slug}">Thêm vào giỏ</button>
          </div>
        </div>
      </div>

      <section class="detail-section">
        <h2>Mô tả</h2>
        <div class="section-body">
          <p>${description}</p>
        </div>
      </section>

      <section class="detail-section">
        <h2>Thông tin đĩa</h2>
        <div class="section-body info-grid">
          <p><b>Thể loại:</b> ${product.genre}</p>
          <p><b>Năm sản xuất:</b> ${product.year}</p>
          <p><b>Hãng phát hành:</b> ${product.label}</p>
          <p><b>Quốc gia:</b> ${product.country}</p>
        </div>
      </section>

      ${hasTracklist ? `
      <section class="detail-section">
        <h2>Tracklist</h2>
        <div class="section-body">
          <ul class="tracklist">
            ${product.tracklist.map((track) => `<li>${track}</li>`).join("")}
          </ul>
        </div>
      </section>` : ""}
    </div>

    <div class="footer-bottom">
      <nav class="footer-nav">
        <a href="#">Chính sách bảo mật</a>
        <a href="#">Điều khoản</a>
        <a href="#">Giao hàng</a>
        <a href="#">Đổi trả</a>
      </nav>
    </div>
  `;
})();
