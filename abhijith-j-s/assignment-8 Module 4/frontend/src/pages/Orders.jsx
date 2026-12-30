import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { getErrorMessage, isRequestCanceled } from "../services/api.js";
import { fetchMyOrders } from "../services/orderService.js";
import { formatPrice } from "../utils/format.js";
import LoadingSpinner from "../components/LoadingSpinner.jsx";
import ErrorMessage from "../components/ErrorMessage.jsx";

const STEPS = [
  { status: "pending", label: "Order placed", icon: "bi-receipt" },
  { status: "shipped", label: "Shipped", icon: "bi-truck" },
  { status: "delivered", label: "Delivered", icon: "bi-house-check" },
];

const BADGES = {
  pending: "bg-warning-subtle text-warning-emphasis",
  shipped: "bg-info-subtle text-info-emphasis",
  delivered: "bg-success-subtle text-success-emphasis",
};

const dateFormat = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short" });
const orderNumber = (id) => String(id).slice(-8).toUpperCase();

function OrderProgress({ status }) {
  const current = Math.max(0, STEPS.findIndex((s) => s.status === status));
  return (
    <ol className="order-progress list-unstyled d-flex mb-4" aria-label={`Order status: ${status}`}>
      {STEPS.map((step, index) => (
        <li
          key={step.status}
          className={`order-step flex-fill text-center${index <= current ? " done" : ""}`}
          aria-current={index === current ? "step" : undefined}
        >
          <span className="order-step-icon d-inline-flex align-items-center justify-content-center rounded-circle mb-1">
            <i className={`bi ${step.icon}`} aria-hidden="true"></i>
          </span>
          <span className="d-block small">{step.label}</span>
        </li>
      ))}
    </ol>
  );
}

function OrderCard({ order, highlight }) {
  return (
    <article className={`bg-white rounded-4 shadow-sm p-4 mb-4${highlight ? " order-highlight" : ""}`}>
      <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-3">
        <div>
          <h2 className="h5 fw-bold mb-1">Order #{orderNumber(order.id ?? order._id)}</h2>
          <p className="small text-muted mb-0">Placed {dateFormat.format(new Date(order.createdAt))}</p>
        </div>
        <span className={`badge rounded-pill px-3 py-2 text-capitalize ${BADGES[order.status] || "bg-secondary"}`}>
          {order.status}
        </span>
      </div>

      <OrderProgress status={order.status} />

      <ul className="list-unstyled mb-0">
        {order.items.map((item, index) => (
          <li key={`${item.productId ?? item.name}-${index}`} className="d-flex align-items-center gap-3 py-2 border-top">
            {item.imageUrl ? (
              <img src={item.imageUrl} alt="" className="rounded-3 object-fit-cover flex-shrink-0" style={{ width: 56, height: 56 }} />
            ) : (
              <span className="rounded-3 bg-light flex-shrink-0" style={{ width: 56, height: 56 }}></span>
            )}
            <div className="flex-grow-1">
              {item.productId ? (
                <Link to={`/products/${encodeURIComponent(item.productId)}`} className="fw-semibold text-dark text-decoration-none">{item.name}</Link>
              ) : (
                <span className="fw-semibold">{item.name}</span>
              )}
              <div className="small text-muted">{item.quantity} × {formatPrice(item.price)}</div>
            </div>
            <div className="fw-semibold">{formatPrice(item.price * item.quantity)}</div>
          </li>
        ))}
      </ul>

      <dl className="border-top pt-3 mt-1 mb-0 ms-auto" style={{ maxWidth: 320 }}>
        <div className="d-flex justify-content-between small mb-1"><dt className="fw-normal text-muted">Subtotal</dt><dd>{formatPrice(order.subtotal)}</dd></div>
        <div className="d-flex justify-content-between small mb-1"><dt className="fw-normal text-muted">Tax</dt><dd>{formatPrice(order.tax)}</dd></div>
        <div className="d-flex justify-content-between small mb-2"><dt className="fw-normal text-muted">Shipping</dt><dd>{order.shipping === 0 ? "Free" : formatPrice(order.shipping)}</dd></div>
        <div className="d-flex justify-content-between fw-bold"><dt>Total</dt><dd className="text-primary">{formatPrice(order.totalAmount)}</dd></div>
      </dl>
    </article>
  );
}

export default function Orders() {
  const { user } = useAuth();
  const location = useLocation();
  const placedOrderId = location.state?.placedOrderId;
  const [state, setState] = useState({ orders: [], status: "loading", error: "" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setState((prev) => ({ ...prev, status: "loading", error: "" }));

    fetchMyOrders(controller.signal)
      .then((orders) => setState({ orders, status: "success", error: "" }))
      .catch((err) => {
        if (isRequestCanceled(err)) return;
        setState({ orders: [], status: "error", error: getErrorMessage(err, "We couldn't load your orders right now.") });
      });

    return () => controller.abort();
  }, [attempt]);

  return (
    <section className="py-5">
      <div className="container" style={{ maxWidth: 880 }}>
        <div className="mb-4">
          <span className="text-uppercase text-primary fw-bold fs-6" style={{ letterSpacing: 2 }}>Your account</span>
          <h1 className="fw-bold display-6 mt-2 mb-1">My Orders</h1>
          {user && <p className="text-muted mb-0">Signed in as {user.name} ({user.email})</p>}
        </div>

        {placedOrderId && (
          <div className="alert alert-success d-flex align-items-center gap-2" role="status">
            <i className="bi bi-check-circle-fill" aria-hidden="true"></i>
            <span>Thank you! Order #{orderNumber(placedOrderId)} has been placed. Its status will update here as it ships.</span>
          </div>
        )}

        {state.status === "loading" && <LoadingSpinner label="Loading your orders..." />}
        {state.status === "error" && <ErrorMessage message={state.error} onRetry={() => setAttempt((n) => n + 1)} />}

        {state.status === "success" && state.orders.length === 0 && (
          <div className="text-center py-5">
            <i className="bi bi-receipt fs-1 text-muted" aria-hidden="true"></i>
            <h2 className="h4 fw-bold mt-3">No orders yet</h2>
            <p className="text-muted mb-4">When you check out, your orders will appear here.</p>
            <Link to="/products" className="btn btn-warm-amber">Start Shopping</Link>
          </div>
        )}

        {state.status === "success" &&
          state.orders.map((order) => (
            <OrderCard key={order.id ?? order._id} order={order} highlight={(order.id ?? order._id) === placedOrderId} />
          ))}
      </div>
    </section>
  );
}
