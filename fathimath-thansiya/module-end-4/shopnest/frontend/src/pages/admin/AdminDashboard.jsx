import { useCallback, useMemo, useState } from "react";
import {
  deleteContactMessage,
  deleteAdminProduct,
  fetchAdminOrders,
  fetchAdminProducts,
  fetchAdminStats,
  fetchContactMessages,
  updateAdminProduct,
  updateOrderStatus,
} from "../../api/AdminApi";
import useAdminData from "../../hooks/useAdminData";
import { formatCurrency } from "../../utils/format";
import Spinner from "../../components/Spinner";
import ErrorState from "../../components/ErrorState";
import "./Admin.css";

const TABS = [
  { id: "overview", label: "Overview" },
  { id: "orders", label: "Orders" },
  { id: "products", label: "Products" },
  { id: "messages", label: "Messages" },
];

const STATUS_LABELS = {
  pending: "Pending",
  shipped: "Shipped",
  delivered: "Delivered",
};

export default function AdminDashboard() {
  const [tab, setTab] = useState("overview");

  return (
    <div className="page container admin-page">
      <header className="page__header">
        <h1 className="page__title">Admin dashboard</h1>
        <p className="page__subtitle">
          Orders, stock and customer messages for ShopNest.
        </p>
      </header>

      <nav className="admin-tabs" aria-label="Dashboard sections">
        {TABS.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`admin-tab ${tab === item.id ? "admin-tab--active" : ""}`}
            aria-current={tab === item.id ? "page" : undefined}
            onClick={() => setTab(item.id)}
          >
            {item.label}
          </button>
        ))}
      </nav>

      {tab === "overview" && <OverviewPanel />}
      {tab === "orders" && <OrdersPanel />}
      {tab === "products" && <ProductsPanel />}
      {tab === "messages" && <MessagesPanel />}
    </div>
  );
}

/** Revenue, order counts and the most recent activity. */
function OverviewPanel() {
  const params = useMemo(() => ({}), []);
  const fetcher = useCallback(
    (query, signal) => fetchAdminStats({ signal }),
    [],
  );
  const { data, error, loading, refetch } = useAdminData(fetcher, params);

  if (loading) return <Spinner label="Loading the dashboard" size={40} />;
  if (error) return <ErrorState message={error} onRetry={refetch} />;
  if (!data) return null;

  const cards = [
    { label: "Revenue", value: formatCurrency(data.revenue) },
    { label: "Orders", value: data.orderCount },
    {
      label: "Average order",
      value: formatCurrency(data.averageOrderValue),
    },
    { label: "Customers", value: data.customerCount },
    { label: "Products", value: data.productCount },
    { label: "Units sold", value: data.unitsSold },
  ];

  return (
    <>
      <div className="admin-stats">
        {cards.map((card) => (
          <div key={card.label} className="admin-stat">
            <span className="admin-stat-label">{card.label}</span>
            <strong className="admin-stat-value">{card.value}</strong>
          </div>
        ))}
      </div>

      <div className="admin-columns">
        <section className="admin-panel" aria-labelledby="status-heading">
          <h2 id="status-heading">Orders by status</h2>

          <ul className="admin-status-list">
            {Object.entries(data.ordersByStatus).map(([status, count]) => (
              <li key={status}>
                <span className={`order-status order-status--${status}`}>
                  {STATUS_LABELS[status] ?? status}
                </span>
                <strong>{count}</strong>
              </li>
            ))}
          </ul>

          {data.lowStock > 0 && (
            <p className="admin-note">
              {data.lowStock} {data.lowStock === 1 ? "product is" : "products are"}{" "}
              running low on stock.
            </p>
          )}
        </section>

        <section className="admin-panel" aria-labelledby="recent-heading">
          <h2 id="recent-heading">Recent orders</h2>

          <ul className="admin-list">
            {data.recentOrders.map((order) => (
              <li key={order._id}>
                <span>
                  #{String(order._id).slice(-6).toUpperCase()} ·{" "}
                  {order.userId?.name ?? "Guest"}
                </span>
                <strong>{formatCurrency(order.totalAmount)}</strong>
              </li>
            ))}
          </ul>
        </section>

        <section className="admin-panel" aria-labelledby="top-heading">
          <h2 id="top-heading">Best sellers</h2>

          <ul className="admin-list">
            {data.topProducts.map((product) => (
              <li key={product.name}>
                <span>{product.name}</span>
                <strong>
                  {product.units} units · {formatCurrency(product.revenue)}
                </strong>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}

/** Every order, with a status the admin can change. */
function OrdersPanel() {
  const [status, setStatus] = useState("all");
  const [term, setTerm] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pendingId, setPendingId] = useState(null);
  const [actionError, setActionError] = useState(null);

  const params = useMemo(
    () => ({ status, q: search, page, limit: 10 }),
    [status, search, page],
  );

  const fetcher = useCallback(
    (query, signal) => fetchAdminOrders({ ...query, signal }),
    [],
  );

  const { data, error, loading, refetch } = useAdminData(fetcher, params);

  const submitSearch = (event) => {
    event.preventDefault();
    setPage(1);
    setSearch(term.trim());
  };

  const changeStatus = async (order, nextStatus) => {
    if (nextStatus === order.status) return;

    setPendingId(order._id);
    setActionError(null);

    try {
      await updateOrderStatus(order._id, nextStatus);
      refetch();
    } catch (err) {
      setActionError(err.message ?? "Could not update the order status.");
    } finally {
      setPendingId(null);
    }
  };

  return (
    <section className="admin-panel" aria-labelledby="orders-heading">
      <h2 id="orders-heading">Orders</h2>

      <div className="admin-filters">
        <label className="admin-filter">
          <span>Status</span>
          <select
            value={status}
            onChange={(event) => {
              setPage(1);
              setStatus(event.target.value);
            }}
          >
            <option value="all">All</option>
            <option value="pending">Pending</option>
            <option value="shipped">Shipped</option>
            <option value="delivered">Delivered</option>
          </select>
        </label>

        <form className="admin-filter" onSubmit={submitSearch}>
          <span>Search</span>
          <div className="admin-search">
            <input
              type="search"
              value={term}
              onChange={(event) => setTerm(event.target.value)}
              placeholder="Customer, email or product"
            />
            <button type="submit" className="button button--outline">
              Search
            </button>
          </div>
        </form>
      </div>

      {actionError && (
        <div className="form-alert form-alert--error" role="alert">
          {actionError}
        </div>
      )}

      {loading && <Spinner label="Loading orders" />}

      {error && <ErrorState message={error} onRetry={refetch} />}

      {data && (
        <>
          {data.orders.length === 0 ? (
            <p className="admin-empty">No orders match these filters.</p>
          ) : (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th scope="col">Order</th>
                    <th scope="col">Customer</th>
                    <th scope="col">Items</th>
                    <th scope="col">Total</th>
                    <th scope="col">Placed</th>
                    <th scope="col">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {data.orders.map((order) => (
                    <tr key={order._id}>
                      <td>
                        #{String(order._id).slice(-6).toUpperCase()}
                      </td>
                      <td>
                        <span className="admin-cell-strong">
                          {order.userId?.name ?? "Guest"}
                        </span>
                        <span className="admin-cell-sub">
                          {order.userId?.email}
                        </span>
                      </td>
                      <td>
                        <ul className="admin-items">
                          {order.items.map((item) => (
                            <li key={`${item.product ?? item.name}`}>
                              {item.quantity} × {item.name}
                            </li>
                          ))}
                        </ul>
                      </td>
                      <td>{formatCurrency(order.totalAmount)}</td>
                      <td>
                        {new Date(order.createdAt).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </td>
                      <td>
                        <select
                          className="admin-status-select"
                          value={order.status}
                          disabled={pendingId === order._id}
                          aria-label={`Status for order ${order._id}`}
                          onChange={(event) =>
                            changeStatus(order, event.target.value)
                          }
                        >
                          <option value="pending">Pending</option>
                          <option value="shipped">Shipped</option>
                          <option value="delivered">Delivered</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="admin-pagination">
            <span>
              Page {data.page} of {data.pages} · {data.total} orders
            </span>
            <div className="admin-pagination-actions">
              <button
                type="button"
                className="button button--outline"
                disabled={data.page <= 1}
                onClick={() => setPage((value) => value - 1)}
              >
                Previous
              </button>
              <button
                type="button"
                className="button button--outline"
                disabled={data.page >= data.pages}
                onClick={() => setPage((value) => value + 1)}
              >
                Next
              </button>
            </div>
          </div>
        </>
      )}
    </section>
  );
}

/** The catalogue with its live stock, plus inline price and stock edits. */
function ProductsPanel() {
  const [editing, setEditing] = useState(null);
  const [draft, setDraft] = useState({ price: "", stock: "" });
  const [pendingId, setPendingId] = useState(null);
  const [actionError, setActionError] = useState(null);
  const [notice, setNotice] = useState(null);

  const params = useMemo(() => ({ limit: 50 }), []);

  const fetcher = useCallback(
    (query, signal) => fetchAdminProducts({ ...query, signal }),
    [],
  );

  const { data, error, loading, refetch } = useAdminData(fetcher, params);

  const startEdit = (product) => {
    setEditing(product.id);
    setDraft({
      price: String(product.price ?? ""),
      stock: String(product.stock ?? ""),
    });
    setActionError(null);
  };

  const saveEdit = async (event) => {
    event.preventDefault();

    const price = Number(draft.price);
    const stock = Number(draft.stock);

    if (!Number.isFinite(price) || price < 0) {
      setActionError("Enter a price of zero or more.");
      return;
    }

    if (!Number.isInteger(stock) || stock < 0) {
      setActionError("Stock must be a whole number of zero or more.");
      return;
    }

    setPendingId(editing);
    setActionError(null);

    try {
      await updateAdminProduct(editing, { price, stock });
      setEditing(null);
      setNotice("Product updated.");
      refetch();
    } catch (err) {
      setActionError(err.message ?? "Could not update the product.");
    } finally {
      setPendingId(null);
    }
  };

  const removeProduct = async (product) => {
    const confirmed = window.confirm(
      `Delete "${product.name}"? It cannot be undone.`,
    );

    if (!confirmed) return;

    setPendingId(product.id);
    setActionError(null);

    try {
      await deleteAdminProduct(product.id);
      setNotice(`"${product.name}" was deleted.`);
      refetch();
    } catch (err) {
      setActionError(err.message ?? "Could not delete the product.");
    } finally {
      setPendingId(null);
    }
  };

  return (
    <section className="admin-panel" aria-labelledby="products-heading">
      <h2 id="products-heading">Products</h2>

      {notice && (
        <div className="form-alert form-alert--success" role="status">
          {notice}
        </div>
      )}

      {actionError && (
        <div className="form-alert form-alert--error" role="alert">
          {actionError}
        </div>
      )}

      {loading && <Spinner label="Loading products" />}

      {error && <ErrorState message={error} onRetry={refetch} />}

      {data && (
        <>
          {data.products.length === 0 ? (
            <p className="admin-empty">No products in the catalogue.</p>
          ) : (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th scope="col">Product</th>
                    <th scope="col">Category</th>
                    <th scope="col">Price</th>
                    <th scope="col">Stock</th>
                    <th scope="col">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {data.products.map((product) => (
                    <tr key={product.id}>
                      <td>
                        <span className="admin-cell-strong">{product.name}</span>
                        {product.badge && (
                          <span className="admin-cell-sub">{product.badge}</span>
                        )}
                      </td>
                      <td>{product.category}</td>
                      <td>{formatCurrency(product.price)}</td>
                      <td>
                        {product.stock <= 5 ? (
                          <span className="admin-stock-low">{product.stock}</span>
                        ) : (
                          product.stock
                        )}
                      </td>
                      <td>
                        {editing === product.id ? (
                          <form
                            className="admin-edit"
                            onSubmit={saveEdit}
                          >
                            <input
                              type="number"
                              min="0"
                              step="1"
                              value={draft.price}
                              aria-label={`Price for ${product.name}`}
                              onChange={(event) =>
                                setDraft((current) => ({
                                  ...current,
                                  price: event.target.value,
                                }))
                              }
                            />
                            <input
                              type="number"
                              min="0"
                              step="1"
                              value={draft.stock}
                              aria-label={`Stock for ${product.name}`}
                              onChange={(event) =>
                                setDraft((current) => ({
                                  ...current,
                                  stock: event.target.value,
                                }))
                              }
                            />
                            <button
                              type="submit"
                              className="button button--primary"
                              disabled={pendingId === product.id}
                            >
                              Save
                            </button>
                            <button
                              type="button"
                              className="button button--ghost"
                              onClick={() => setEditing(null)}
                            >
                              Cancel
                            </button>
                          </form>
                        ) : (
                          <div className="admin-actions">
                            <button
                              type="button"
                              className="button button--outline"
                              onClick={() => startEdit(product)}
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              className="button button--ghost"
                              disabled={pendingId === product.id}
                              onClick={() => removeProduct(product)}
                            >
                              Delete
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <p className="admin-note">
            Showing {data.products.length} of {data.total} products.
          </p>
        </>
      )}
    </section>
  );
}

/** Messages left through the contact form. */
function MessagesPanel() {
  const [pendingId, setPendingId] = useState(null);
  const [actionError, setActionError] = useState(null);

  const params = useMemo(() => ({}), []);

  const fetcher = useCallback(
    (query, signal) => fetchContactMessages({ signal }),
    [],
  );

  const { data, error, loading, refetch } = useAdminData(fetcher, params);

  const removeMessage = async (message) => {
    const confirmed = window.confirm(
      `Delete the message from ${message.name}?`,
    );

    if (!confirmed) return;

    setPendingId(message._id);
    setActionError(null);

    try {
      await deleteContactMessage(message._id);
      refetch();
    } catch (err) {
      setActionError(err.message ?? "Could not delete the message.");
    } finally {
      setPendingId(null);
    }
  };

  return (
    <section className="admin-panel" aria-labelledby="messages-heading">
      <h2 id="messages-heading">Messages</h2>

      {actionError && (
        <div className="form-alert form-alert--error" role="alert">
          {actionError}
        </div>
      )}

      {loading && <Spinner label="Loading messages" />}

      {error && <ErrorState message={error} onRetry={refetch} />}

      {data && (
        <>
          {data.length === 0 ? (
            <p className="admin-empty">No messages yet.</p>
          ) : (
            <ul className="admin-messages">
              {data.map((message) => (
                <li key={message._id} className="admin-message">
                  <div className="admin-message-head">
                    <span className="admin-cell-strong">{message.name}</span>
                    <a href={`mailto:${message.email}`}>{message.email}</a>
                    <span className="admin-cell-sub">
                      {new Date(message.createdAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </span>
                    <button
                      type="button"
                      className="button button--ghost"
                      disabled={pendingId === message._id}
                      onClick={() => removeMessage(message)}
                    >
                      Delete
                    </button>
                  </div>

                  {message.subject && (
                    <p className="admin-message-subject">{message.subject}</p>
                  )}

                  <p className="admin-message-body">{message.message}</p>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </section>
  );
}
