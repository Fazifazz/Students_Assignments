const statuses = [
  'Order Placed',
  'Confirmed',
  'Packed',
  'Shipped',
  'Out for Delivery',
  'Delivered',
];

const isAdminView = window.location.pathname === '/admin';
const isCustomerView = window.location.pathname === '/customer';
const socket = io({
  query: { role: isAdminView ? 'admin' : 'customer' },
});
const connectionDot = document.getElementById('connection-dot');
const connectionLabel = document.getElementById('connection-label');
let orders = [];
let hasConnectedOnce = false;

function createTimeline(status) {
  const timeline = document.createElement('ol');
  const currentStage = statuses.indexOf(status);
  timeline.className = 'timeline';
  timeline.setAttribute('aria-label', 'Order status progress');

  statuses.forEach((stage, index) => {
    const item = document.createElement('li');
    const marker = document.createElement('span');
    const label = document.createElement('span');

    item.className = 'timeline-step';
    marker.className = 'timeline-marker';
    label.textContent = stage;

    if (index < currentStage) {
      item.classList.add('completed');
      marker.textContent = '✓';
    } else if (index === currentStage) {
      item.classList.add('current');
      item.setAttribute('aria-current', 'step');
    } else {
      item.classList.add('pending');
    }

    item.append(marker, label);
    timeline.append(item);
  });

  return timeline;
}

function createCustomerOrderCard(order) {
  const card = document.createElement('article');
  const heading = document.createElement('div');
  const orderId = document.createElement('h3');
  const liveBadge = document.createElement('span');
  const details = document.createElement('div');
  const product = document.createElement('div');
  const quantity = document.createElement('div');
  const statusBanner = document.createElement('div');
  const statusIcon = document.createElement('span');
  const statusCopy = document.createElement('div');
  const statusLabel = document.createElement('span');
  const statusValue = document.createElement('strong');
  const liveDot = document.createElement('span');
  const timelineHeading = document.createElement('div');
  const progressTitle = document.createElement('h4');
  const progressCount = document.createElement('span');
  const currentStage = statuses.indexOf(order.status);

  card.className = 'customer-order-card';
  heading.className = 'customer-order-heading';
  orderId.className = 'customer-order-id';
  orderId.textContent = order.orderId;
  liveBadge.className = 'live-badge';
  liveBadge.textContent = 'LIVE';
  heading.append(orderId, liveBadge);

  details.className = 'customer-order-details';
  product.className = 'customer-order-detail';
  quantity.className = 'customer-order-detail';
  product.append(createDetailLabel('Product'), createDetailValue(order.productName));
  quantity.append(createDetailLabel('Quantity'), createDetailValue(String(order.quantity)));
  details.append(product, quantity);

  statusBanner.className = 'status-banner';
  statusIcon.className = 'status-icon';
  statusIcon.setAttribute('aria-hidden', 'true');
  statusIcon.textContent = '↗';
  statusCopy.className = 'customer-status-copy';
  statusLabel.textContent = 'Current status';
  statusValue.textContent = order.status;
  statusCopy.append(statusLabel, statusValue);
  liveDot.className = 'status-live-dot';
  liveDot.setAttribute('aria-label', 'Live status');
  statusBanner.append(statusIcon, statusCopy, liveDot);

  timelineHeading.className = 'timeline-heading';
  progressTitle.textContent = 'Delivery progress';
  progressCount.textContent = `Step ${currentStage + 1} of ${statuses.length}`;
  timelineHeading.append(progressTitle, progressCount);

  card.append(heading, details, statusBanner, timelineHeading, createTimeline(order.status));
  return card;
}

function createDetailLabel(text) {
  const label = document.createElement('span');
  label.textContent = text;
  return label;
}

function createDetailValue(text) {
  const value = document.createElement('strong');
  value.textContent = text;
  return value;
}

function renderCustomerOrders() {
  const orderList = document.getElementById('customer-orders-list');
  const loadingMessage = document.getElementById('customer-loading');
  const errorMessage = document.getElementById('customer-error');

  orderList.replaceChildren();
  if (orders.length === 0) {
    const emptyState = document.createElement('p');
    emptyState.className = 'empty-state';
    emptyState.textContent = 'There are no orders to show yet.';
    orderList.append(emptyState);
  }

  orders.forEach((order) => {
    orderList.append(createCustomerOrderCard(order));
  });

  document.getElementById('customer-order-count').textContent =
    `${orders.length} ${orders.length === 1 ? 'order' : 'orders'}`;
  orderList.setAttribute('aria-busy', 'false');
  loadingMessage.hidden = true;
  errorMessage.hidden = true;
}

async function loadAdminOrders() {
  const tableBody = document.getElementById('orders-table-body');

  try {
    const response = await axios.get('/api/orders');
    renderAdminOrders(response.data.data);
  } catch (error) {
    tableBody.replaceChildren();
    const row = document.createElement('tr');
    const cell = document.createElement('td');
    cell.colSpan = 7;
    cell.className = 'empty-state';
    cell.textContent = 'Could not load orders. Please refresh and try again.';
    row.append(cell);
    tableBody.append(row);
    document.getElementById('order-count').textContent = '—';
    showAdminMessage({
      success: false,
      message:
        error.response && error.response.data
          ? error.response.data.message
          : 'Could not connect to the order service.',
    });
  }
}

async function loadCustomerOrders() {
  const loadingMessage = document.getElementById('customer-loading');
  const errorMessage = document.getElementById('customer-error');
  const orderList = document.getElementById('customer-orders-list');

  loadingMessage.hidden = false;
  errorMessage.hidden = true;
  orderList.setAttribute('aria-busy', 'true');

  try {
    const response = await axios.get('/api/orders/mine');
    orders = response.data.data.orders;
    document.getElementById('welcome-name').textContent =
      response.data.data.customerName;
    renderCustomerOrders();
  } catch (error) {
    loadingMessage.hidden = true;
    errorMessage.textContent =
      error.response && error.response.data
        ? error.response.data.message
        : 'Could not load your orders. Please try again.';
    errorMessage.hidden = false;
    orderList.setAttribute('aria-busy', 'false');
  }
}

function renderAdminOrders(updatedOrders) {
  const tableBody = document.getElementById('orders-table-body');
  const message = document.getElementById('admin-message');
  orders = updatedOrders;
  tableBody.replaceChildren();

  if (orders.length === 0) {
    const row = document.createElement('tr');
    const cell = document.createElement('td');
    cell.colSpan = 7;
    cell.className = 'empty-state';
    cell.textContent = 'There are no orders to show.';
    row.append(cell);
    tableBody.append(row);
  }

  orders.forEach((order) => {
    const row = document.createElement('tr');
    const values = [
      order.orderId,
      order.customerName,
      order.productName,
      String(order.quantity),
    ];

    values.forEach((value) => {
      const cell = document.createElement('td');
      cell.textContent = value;
      row.append(cell);
    });

    const currentStatusCell = document.createElement('td');
    const statusPill = document.createElement('span');
    statusPill.className = 'status-pill';
    statusPill.textContent = order.status;
    currentStatusCell.append(statusPill);
    row.append(currentStatusCell);

    const statusCell = document.createElement('td');
    const statusSelect = document.createElement('select');
    statusSelect.className = 'admin-status-select';
    statusSelect.setAttribute('aria-label', `New status for ${order.orderId}`);
    statuses.forEach((status) => {
      const option = document.createElement('option');
      option.value = status;
      option.textContent = status;
      statusSelect.append(option);
    });

    statusSelect.value = order.status;
    statusCell.append(statusSelect);
    row.append(statusCell);

    const actionCell = document.createElement('td');
    const updateButton = document.createElement('button');
    updateButton.type = 'button';
    updateButton.className = 'button button-primary row-update-button';
    updateButton.textContent = 'Update';
    updateButton.addEventListener('click', async () => {
      message.hidden = true;
      updateButton.disabled = true;

      try {
        const response = await axios.patch(
          `/api/orders/${encodeURIComponent(order.orderId)}`,
          { status: statusSelect.value },
        );
        showAdminMessage(response.data);
      } catch (error) {
        showAdminMessage({
          success: false,
          message:
            error.response && error.response.data
              ? error.response.data.message
              : 'Could not update the order. Please try again.',
        });
      } finally {
        updateButton.disabled = false;
      }
    });
    actionCell.append(updateButton);
    row.append(actionCell);
    tableBody.append(row);
  });

  document.getElementById('order-count').textContent =
    `${orders.length} ${orders.length === 1 ? 'order' : 'orders'}`;
}

function showAdminMessage(result) {
  const message = document.getElementById('admin-message');
  message.textContent = result.message;
  message.classList.toggle('is-success', result.success);
  message.classList.toggle('is-error', !result.success);
  message.hidden = false;
}

socket.on('connect', () => {
  connectionDot.classList.add('is-connected');
  connectionLabel.textContent = 'Live connection';

  if (isAdminView) {
    if (hasConnectedOnce) {
      loadAdminOrders();
    }
    socket.emit('get-orders');
  } else if (isCustomerView) {
    if (hasConnectedOnce) {
      loadCustomerOrders();
    }
    socket.emit('get-customer-orders');
  }
  hasConnectedOnce = true;
});

socket.on('disconnect', () => {
  connectionDot.classList.remove('is-connected');
  connectionLabel.textContent = 'Reconnecting';
});

socket.on('session-ended', () => {
  window.location.replace('/');
});

socket.on('connect_error', (error) => {
  connectionDot.classList.remove('is-connected');
  connectionLabel.textContent = 'Connection error';

  if (error.message === 'A valid dashboard session is required.') {
    window.location.replace(
      isAdminView ? '/admin?error=session' : '/?error=session',
    );
  }
});

if (isAdminView) {
  socket.on('admin-access-denied', () => {
    window.location.replace('/admin?error=session');
  });
  socket.on('orders-list', renderAdminOrders);
  socket.on('admin-update-result', showAdminMessage);
} else if (isCustomerView) {
  socket.on('customer-access-denied', () => {
    window.location.replace('/?error=session');
  });
  socket.on('order-status-updated', (updatedOrder) => {
    const orderIndex = orders.findIndex(
      (order) => order.orderId === updatedOrder.orderId,
    );

    if (orderIndex === -1) {
      return;
    }

    orders[orderIndex] = updatedOrder;
    renderCustomerOrders();
  });
}

if (isAdminView) {
  loadAdminOrders();
} else if (isCustomerView) {
  loadCustomerOrders();
}
