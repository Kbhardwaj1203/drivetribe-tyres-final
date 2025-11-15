const API_BASE_URL = window.API_BASE_URL.replace(/\/$/, '');
const endpoints = {
  login: `${API_BASE_URL}/auth/login`,
  products: `${API_BASE_URL}/products`,
  contacts: `${API_BASE_URL}/contacts`
};

const state = {
  token: localStorage.getItem('dt_admin_token') || null,
  user: localStorage.getItem('dt_admin_user') ? JSON.parse(localStorage.getItem('dt_admin_user')) : null,
  products: [],
  contacts: [],
  pagination: {
    products: { page: 1, limit: 10, total: 0 },
    contacts: { page: 1, limit: 10, total: 0 }
  },
  editingProductId: null,
  searchTerm: '',
  showFeaturedOnly: false
};

const dom = {
  authView: document.getElementById('authView'),
  dashboard: document.getElementById('dashboard'),
  loginForm: document.getElementById('loginForm'),
  loginStatus: document.getElementById('loginStatus'),
  logoutBtn: document.getElementById('logoutBtn'),
  userBadge: document.getElementById('userBadge'),
  toast: document.getElementById('toast'),
  navItems: Array.from(document.querySelectorAll('.nav-item')),
  panels: Array.from(document.querySelectorAll('.panel')),
  viewTitle: document.getElementById('viewTitle'),
  viewSubtitle: document.getElementById('viewSubtitle'),
  productTableBody: document.getElementById('productTableBody'),
  productSearch: document.getElementById('productSearch'),
  refreshProducts: document.getElementById('refreshProducts'),
  productForm: document.getElementById('productForm'),
  productFormTitle: document.getElementById('productFormTitle'),
  productFormSubtitle: document.getElementById('productFormSubtitle'),
  productSubmitBtn: document.getElementById('productSubmitBtn'),
  productFormStatus: document.getElementById('productFormStatus'),
  resetProductForm: document.getElementById('resetProductForm'),
  contactsTableBody: document.getElementById('contactTableBody'),
  refreshContacts: document.getElementById('refreshContacts'),
  exportContacts: document.getElementById('exportContacts')
};

const productFields = {
  id: document.getElementById('productId'),
  is_featured: document.getElementById('productFeatured'),
  title: document.getElementById('productTitle'),
  description: document.getElementById('productDescription'),
  width: document.getElementById('productWidth'),
  size: document.getElementById('productSize'),
  aspect_ratio: document.getElementById('productAspect'),
  rim_size: document.getElementById('productRim'),
  load_index: document.getElementById('productLoad'),
  speed_index: document.getElementById('productSpeed'),
  warranty: document.getElementById('productWarranty'),
  brand: document.getElementById('productBrand'),
  category: document.getElementById('productCategory'),
  vehicle_brand: document.getElementById('productVehicleBrand'),
  price: document.getElementById('productPrice'),
  image_url: document.getElementById('productImage')
};

function setAuthState(token, user) {
  state.token = token;
  state.user = user;
  if (token && user) {
    localStorage.setItem('dt_admin_token', token);
    localStorage.setItem('dt_admin_user', JSON.stringify(user));
  } else {
    localStorage.removeItem('dt_admin_token');
    localStorage.removeItem('dt_admin_user');
  }
}

function showToast(message, variant = 'info') {
  if (!dom.toast) return;
  dom.toast.textContent = message;
  dom.toast.className = `toast visible ${variant}`;
  setTimeout(() => {
    dom.toast.classList.remove('visible');
  }, 2600);
}

async function apiFetch(url, options = {}) {
  const headers = options.headers || {};
  if (state.token) {
    headers.Authorization = `Bearer ${state.token}`;
  }

  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...headers
    }
  });

  if (response.status === 401) {
    setAuthState(null, null);
    renderAuthState();
    throw new Error('Session expired. Please login again.');
  }

  if (options.method === 'DELETE' || response.status === 204) {
    return { message: 'Deleted' };
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || 'Request failed');
  }
  return data;
}

function renderAuthState() {
  if (state.token && state.user) {
    dom.authView.classList.add('hidden');
    dom.dashboard.classList.remove('hidden');
    dom.userBadge.textContent = state.user.name || state.user.email || 'Admin';
    loadProducts();
    loadContacts();
  } else {
    dom.dashboard.classList.add('hidden');
    dom.authView.classList.remove('hidden');
    dom.loginForm.reset();
  }
}

function switchView(targetId) {
  dom.panels.forEach(panel => {
    panel.classList.toggle('active', panel.id === targetId);
  });
  dom.navItems.forEach(item => {
    item.classList.toggle('active', item.dataset.target === targetId);
  });

  const viewCopy = {
    productsListView: {
      title: 'Product List',
      subtitle: 'Monitor inventory and keep tyre listings fresh.'
    },
    productFormView: {
      title: state.editingProductId ? 'Edit Product' : 'Add Product',
      subtitle: state.editingProductId
        ? 'Update tyre specifications, pricing, and availability.'
        : 'Enter detailed specifications for each tyre variant.'
    },
    contactsView: {
      title: 'Contact Messages',
      subtitle: 'Keep track of customer enquiries and export them to Excel.'
    }
  };

  const copy = viewCopy[targetId];
  if (copy) {
    dom.viewTitle.textContent = copy.title;
    dom.viewSubtitle.textContent = copy.subtitle;
  }
}

function renderProductTable() {
  if (!dom.productTableBody) return;

  if (!state.products.length) {
    dom.productTableBody.innerHTML = '<tr><td colspan="7" class="empty">No products found.</td></tr>';
    return;
  }

  const rows = state.products.map(product => {
    const updatedAt = product.updated_at || product.created_at;
    const formattedDate = updatedAt ? new Date(updatedAt).toLocaleString() : '—';
    const isFeatured = product.is_featured === true || product.is_featured === 1 || product.is_featured === '1';
    return `
      <tr data-id="${product.id}">
        <td>${product.title} ${isFeatured ? '<span style="color: #ff5e00; font-weight: bold;">★</span>' : ''}</td>
        <td><span class="badge brand-${product.brand}">${product.brand}</span></td>
        <td>${product.category}</td>
        <td>${product.size} / ${product.width}</td>
        <td>₹ ${Number(product.price).toLocaleString('en-IN')}</td>
        <td>${formattedDate}</td>
        <td>
          <div class="table-actions">
            <button class="ghost-btn" data-action="edit">Edit</button>
            <button class="ghost-btn" data-action="delete">Delete</button>
          </div>
        </td>
      </tr>
    `;
  });

  dom.productTableBody.innerHTML = rows.join('');
}

function renderContactsTable() {
  if (!dom.contactsTableBody) return;

  if (!state.contacts.length) {
    dom.contactsTableBody.innerHTML = '<tr><td colspan="6" class="empty">No messages yet.</td></tr>';
    return;
  }

  const rows = state.contacts.map(entry => {
    const createdAt = entry.created_at ? new Date(entry.created_at).toLocaleString() : '—';
    return `
      <tr data-id="${entry.id}">
        <td>${entry.name}</td>
        <td>${entry.email}</td>
        <td>${entry.phone}</td>
        <td class="contact-message">${entry.message}</td>
        <td>${createdAt}</td>
        <td>
          <div class="table-actions">
            <button class="ghost-btn" data-action="remove">Delete</button>
          </div>
        </td>
      </tr>
    `;
  });

  dom.contactsTableBody.innerHTML = rows.join('');
}

function fillProductForm(product) {
  // Set product ID
  if (productFields.id) {
    productFields.id.value = product.id || '';
  }
  
  // Set editing state
  state.editingProductId = product.id ? String(product.id) : null;
  
  // Fill all form fields
  Object.entries(productFields).forEach(([key, input]) => {
    if (!input) return;
    
    if (key === 'id') {
      // Already handled above
      return;
    } else if (key === 'is_featured') {
      // Handle checkbox - MySQL BOOLEAN can be 0/1, true/false, or Buffer
      if (input && input.type === 'checkbox') {
        const featuredValue = product.is_featured;
        // Handle all possible boolean representations from MySQL
        // MySQL can return: true/false, 1/0, '1'/'0', Buffer objects, or null/undefined
        let isChecked = false;
        
        if (featuredValue === true || featuredValue === 1) {
          isChecked = true;
        } else if (featuredValue === '1' || featuredValue === 'true') {
          isChecked = true;
        } else if (featuredValue === false || featuredValue === 0 || featuredValue === '0' || featuredValue === 'false' || featuredValue === null || featuredValue === undefined) {
          isChecked = false;
        } else if (typeof featuredValue === 'object' && featuredValue) {
          // Handle Buffer objects (MySQL sometimes returns booleans as Buffers)
          if (Buffer.isBuffer && Buffer.isBuffer(featuredValue)) {
            isChecked = featuredValue[0] === 1;
          } else if (Array.isArray(featuredValue)) {
            isChecked = featuredValue[0] === 1;
          }
        }
        
        input.checked = isChecked;
        console.log('Featured checkbox set - Value:', featuredValue, 'Type:', typeof featuredValue, 'Checked:', isChecked);
      }
    } else if (key === 'image_url') {
      // For image file input, we don't set a value (file inputs can't have programmatic values)
      // But we can show current image preview
      const currentImagePreview = document.getElementById('currentImagePreview');
      const currentImage = document.getElementById('currentImage');
      if (product.image_url && currentImagePreview && currentImage) {
        const API_BASE = (window.API_BASE_URL || '').replace(/\/api$/, '') || 'https://backend.drivetribetyres.com';
        let imageUrl = product.image_url;
        if (!imageUrl.startsWith('http')) {
          imageUrl = `${API_BASE}${imageUrl.startsWith('/') ? '' : '/'}${imageUrl}`;
        }
        currentImage.src = imageUrl;
        currentImagePreview.style.display = 'block';
      } else if (currentImagePreview) {
        currentImagePreview.style.display = 'none';
      }
    } else {
      // Set value for regular inputs and selects
      const value = product[key] ?? '';
      if (input.type === 'select-one') {
        input.value = value;
      } else {
        input.value = value;
      }
    }
  });
  
  // Update form UI
  dom.productFormTitle.textContent = 'Edit Product';
  dom.productFormSubtitle.textContent = 'Update tyre specifications, pricing, and availability.';
  dom.productSubmitBtn.textContent = 'Update Product';
  dom.productFormStatus.textContent = '';
  
  // Make image field optional when editing
  if (productFields.image_url) {
    productFields.image_url.removeAttribute('required');
  }
}

function resetProductForm() {
  dom.productForm.reset();
  if (productFields.id) {
    productFields.id.value = '';
  }
  state.editingProductId = null;
  dom.productFormTitle.textContent = 'Add New Product';
  dom.productFormSubtitle.textContent = 'Enter detailed specifications for each tyre variant.';
  dom.productSubmitBtn.textContent = 'Save Product';
  dom.productFormStatus.textContent = '';
  
  // Hide current image preview
  const currentImagePreview = document.getElementById('currentImagePreview');
  if (currentImagePreview) {
    currentImagePreview.style.display = 'none';
  }
}

async function loadProducts() {
  try {
    const params = new URLSearchParams({
      page: state.pagination.products.page,
      limit: state.pagination.products.limit,
      search: state.searchTerm
    });
    
    // Add featured filter if enabled
    if (state.showFeaturedOnly) {
      params.append('featured', 'true');
    }
    
    const data = await apiFetch(`${endpoints.products}?${params.toString()}`);
    state.products = data.items;
    state.pagination.products.total = data.total;
    renderProductTable();
  } catch (error) {
    showToast(error.message || 'Failed to load products', 'error');
    dom.productTableBody.innerHTML = '<tr><td colspan="7" class="empty">Failed to load data.</td></tr>';
  }
}

async function loadContacts() {
  try {
    const params = new URLSearchParams({
      page: state.pagination.contacts.page,
      limit: state.pagination.contacts.limit
    });
    const data = await apiFetch(`${endpoints.contacts}?${params.toString()}`);
    state.contacts = data.items;
    state.pagination.contacts.total = data.total;
    renderContactsTable();
  } catch (error) {
    showToast(error.message || 'Failed to load messages', 'error');
    dom.contactsTableBody.innerHTML = '<tr><td colspan="6" class="empty">Failed to load data.</td></tr>';
  }
}

dom.loginForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  dom.loginStatus.textContent = 'Signing in...';
  dom.loginStatus.className = 'form-status';

  const payload = {
    email: dom.loginForm.email.value.trim(),
    password: dom.loginForm.password.value
  };

  try {
    const data = await apiFetch(endpoints.login, {
      method: 'POST',
      body: JSON.stringify(payload)
    });

    setAuthState(data.token, data.user);
    renderAuthState();
    showToast('Welcome back!');
  } catch (error) {
    dom.loginStatus.textContent = error.message || 'Login failed';
    dom.loginStatus.classList.add('error');
  }
});

dom.logoutBtn?.addEventListener('click', () => {
  setAuthState(null, null);
  renderAuthState();
  showToast('You have been logged out.');
});

dom.navItems.forEach(item => {
  item.addEventListener('click', () => {
    const target = item.dataset.target;
    switchView(target);
  });
});

dom.refreshProducts?.addEventListener('click', () => {
  loadProducts();
  showToast('Products refreshed');
});

dom.refreshContacts?.addEventListener('click', () => {
  loadContacts();
  showToast('Messages refreshed');
});

dom.exportContacts?.addEventListener('click', async () => {
  if (!state.token) {
    showToast('Login required', 'error');
    return;
  }
  try {
    const response = await fetch(`${endpoints.contacts}/export/excel`, {
      headers: {
        Authorization: `Bearer ${state.token}`
      }
    });

    if (!response.ok) {
      throw new Error('Failed to export data');
    }

    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'contact-messages.xlsx');
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
    showToast('Excel exported successfully');
  } catch (error) {
    showToast(error.message || 'Export failed', 'error');
  }
});

dom.productTableBody?.addEventListener('click', async (event) => {
  const button = event.target.closest('button');
  if (!button) return;

  const row = event.target.closest('tr');
  const productId = row?.dataset.id;
  if (!productId) return;

  const action = button.dataset.action;
  if (action === 'edit') {
    // Fetch full product details from API to ensure we have complete data including is_featured
    try {
      const product = await apiFetch(`${endpoints.products}/${productId}`);
      if (product) {
        // Ensure we're in edit mode
        state.editingProductId = String(product.id);
        // Log product data for debugging
        console.log('Editing product (from API):', product);
        console.log('is_featured value:', product.is_featured, 'Type:', typeof product.is_featured);
        fillProductForm(product);
        switchView('productFormView');
        
        // Force checkbox update after a brief delay to ensure DOM is ready
        setTimeout(() => {
          const checkbox = productFields.is_featured;
          if (checkbox) {
            const featuredValue = product.is_featured;
            // Handle all possible boolean representations from MySQL
            let isChecked = false;
            
            if (featuredValue === true || featuredValue === 1) {
              isChecked = true;
            } else if (featuredValue === '1' || featuredValue === 'true') {
              isChecked = true;
            } else if (featuredValue === false || featuredValue === 0 || featuredValue === '0' || featuredValue === 'false' || featuredValue === null || featuredValue === undefined) {
              isChecked = false;
            } else if (typeof featuredValue === 'object' && featuredValue) {
              // Handle array-like objects
              if (Array.isArray(featuredValue)) {
                isChecked = featuredValue[0] === 1;
              }
            }
            
            checkbox.checked = isChecked;
            console.log('Featured checkbox forced update - Value:', featuredValue, 'Type:', typeof featuredValue, 'Checked:', checkbox.checked);
          } else {
            console.error('Featured checkbox element not found!');
          }
        }, 300);
      } else {
        showToast('Product not found', 'error');
      }
    } catch (error) {
      console.error('Error loading product for edit:', error);
      showToast('Failed to load product details: ' + (error.message || 'Unknown error'), 'error');
    }
  }

  if (action === 'delete') {
    if (!confirm('Delete this product permanently?')) return;
    try {
      await apiFetch(`${endpoints.products}/${productId}`, { method: 'DELETE' });
      showToast('Product deleted', 'success');
      loadProducts();
    } catch (error) {
      showToast(error.message || 'Deletion failed', 'error');
    }
  }
});

dom.contactsTableBody?.addEventListener('click', async (event) => {
  const button = event.target.closest('button');
  if (!button) return;

  const row = event.target.closest('tr');
  const contactId = row?.dataset.id;
  if (!contactId) return;

  if (button.dataset.action === 'remove') {
    if (!confirm('Delete this contact entry?')) return;
    try {
      await apiFetch(`${endpoints.contacts}/${contactId}`, { method: 'DELETE' });
      showToast('Entry deleted', 'success');
      loadContacts();
    } catch (error) {
      showToast(error.message || 'Deletion failed', 'error');
    }
  }
});

dom.productForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  
  const isEditing = state.editingProductId && state.editingProductId !== '';
  dom.productFormStatus.textContent = isEditing ? 'Updating product...' : 'Creating product...';
  dom.productFormStatus.className = 'form-status';

  const formData = new FormData(dom.productForm);
  
  // Ensure price is a number
  const priceValue = formData.get('price');
  if (priceValue) {
    formData.set('price', Number(priceValue));
  }
  
  // Handle featured checkbox - check if checkbox is checked
  const featuredCheckbox = productFields.is_featured;
  if (featuredCheckbox) {
    formData.set('is_featured', featuredCheckbox.checked ? '1' : '0');
  } else {
    // Fallback: check formData
    if (!formData.get('is_featured')) {
      formData.set('is_featured', '0');
    } else {
      formData.set('is_featured', '1');
    }
  }
  
  // When editing, if no new image is uploaded, don't include image field
  // (backend will keep existing image)
  const imageFile = formData.get('image');
  if (isEditing && (!imageFile || !imageFile.name || imageFile.size === 0)) {
    formData.delete('image');
  }

  const method = isEditing ? 'PUT' : 'POST';
  const productId = isEditing ? state.editingProductId : null;
  const url = isEditing
    ? `${endpoints.products}/${productId}`
    : endpoints.products;

  try {
    const headers = {};
    if (state.token) {
      headers.Authorization = `Bearer ${state.token}`;
    }
    // Don't set Content-Type for FormData - browser sets it automatically with boundary

    const response = await fetch(url, {
      method,
      headers,
      body: formData
    });

    if (response.status === 401) {
      setAuthState(null, null);
      renderAuthState();
      throw new Error('Session expired. Please login again.');
    }

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      // Handle validation errors
      if (data.errors && Array.isArray(data.errors)) {
        const errorMessages = data.errors.map(err => err.msg || err.message).join(', ');
        throw new Error(errorMessages || 'Validation failed');
      }
      throw new Error(data.message || 'Request failed');
    }

    showToast(isEditing ? 'Product updated successfully' : 'Product created successfully', 'success');
    resetProductForm();
    switchView('productsListView');
    loadProducts();
  } catch (error) {
    dom.productFormStatus.textContent = error.message || 'Something went wrong';
    dom.productFormStatus.classList.add('error');
    console.error('Form submission error:', error);
  }
});

dom.resetProductForm?.addEventListener('click', () => {
  resetProductForm();
  showToast('Form cleared');
});

dom.productSearch?.addEventListener('input', (event) => {
  state.searchTerm = event.target.value.trim();
  loadProducts();
});

// Toggle featured products filter
const toggleFeaturedFilter = document.getElementById('toggleFeaturedFilter');
const featuredFilterText = document.getElementById('featuredFilterText');

if (toggleFeaturedFilter && featuredFilterText) {
  toggleFeaturedFilter.addEventListener('click', () => {
    state.showFeaturedOnly = !state.showFeaturedOnly;
    state.pagination.products.page = 1; // Reset to first page
    featuredFilterText.textContent = state.showFeaturedOnly ? 'Show All' : 'Show Featured Only';
    loadProducts();
    showToast(state.showFeaturedOnly ? 'Showing featured products only' : 'Showing all products');
  });
}

renderAuthState();