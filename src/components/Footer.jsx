function Footer({ totalComments = 0, onResetData }) {
  function handleScrollTop() {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <footer className="footer">
      <div className="footer-inner">
        <p className="footer-copy">
          © 2026 | Letters Social Mini • {totalComments} bình luận • Dữ liệu tự động lưu trên trình duyệt
        </p>
        <div className="footer-actions">
          {onResetData && (
            <button
              type="button"
              className="btn-secondary btn-sm"
              onClick={onResetData}
            >
              ↺ Khôi phục dữ liệu mẫu
            </button>
          )}
          <button
            type="button"
            className="btn-secondary btn-sm"
            onClick={handleScrollTop}
          >
            ↑ Lên đầu trang
          </button>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
