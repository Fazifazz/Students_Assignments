/** Shared frame for the sign-in and registration forms, matching the Contact page card style. */
export default function AuthCard({ eyebrow, title, subtitle, children, footer }) {
  return (
    <section className="py-5">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-md-9 col-lg-6 col-xl-5">
            <div className="text-center mb-4">
              <div
                className="bg-primary text-white rounded-circle d-inline-flex align-items-center justify-content-center shadow-sm mb-3"
                style={{ width: 56, height: 56 }}
              >
                <i className="bi bi-house-heart-fill fs-4" aria-hidden="true"></i>
              </div>
              <span className="d-block text-uppercase text-primary fw-bold small" style={{ letterSpacing: 2 }}>{eyebrow}</span>
              <h1 className="fw-bold display-6 mt-2 mb-2">{title}</h1>
              {subtitle && <p className="text-muted mb-0">{subtitle}</p>}
            </div>
            <div className="bg-white rounded-4 shadow-sm p-4 p-md-5">{children}</div>
            {footer && <p className="text-center text-muted mt-4 mb-0">{footer}</p>}
          </div>
        </div>
      </div>
    </section>
  );
}
