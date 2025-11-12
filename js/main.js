class POSView {
    constructor(database) {
        this.db = database;
        this.cart = [];
        this.editingCustomerId = null;
        this.editingItemId = null;
        this.initializeEventListeners();
    }

    initializeEventListeners() {
        // Login
        $('#loginForm').on('submit', (e) => this.handleLoginSubmit(e));
        $('#logoutBtn').on('click', () => this.handleLogout());

        // Navigation
        $('.nav-link').on('click', (e) => this.handleTabChange(e));

        // Customer
        $('#customerForm').on('submit', (e) => this.handleCustomerSubmit(e));
        $('#customerCancelBtn').on('click', () => this.cancelCustomerEdit());
        $('#customerSearch').on('input', (e) => this.filterCustomers(e.target.value));

        // Item
        $('#itemForm').on('submit', (e) => this.handleItemSubmit(e));
        $('#itemCancelBtn').on('click', () => this.cancelItemEdit());
        $('#itemSearch').on('input', (e) => this.filterItems(e.target.value));

        // Order
        $('#addToCartBtn').on('click', () => this.handleAddToCart());
        $('#placeOrderBtn').on('click', () => this.handlePlaceOrder());
    }

    showAlert(message, type = 'success') {
        const alertHtml = `
            <div class="alert alert-${type} alert-dismissible alert-custom">
                <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
                ${message}
            </div>
        `;
        $('#alertContainer').append(alertHtml);
        setTimeout(() => {
            $('#alertContainer .alert').first().fadeOut(() => $(this).remove());
        }, 3000);
    }

    handleLoginSubmit(e) {
        e.preventDefault();
        const username = $('#loginUsername').val();
        const password = $('#loginPassword').val();

        if (this.db.authController.login(username, password)) {
            $('#loginPage').hide();
            $('#mainApp').show();
            this.loadAllData();
            this.showAlert('Welcome to POS System!');
        } else {
            this.showAlert('Invalid credentials', 'danger');
        }
    }

    handleLogout() {
        this.db.authController.logout();
        $('#mainApp').hide();
        $('#loginPage').show();
        $('#loginUsername').val('');
        $('#loginPassword').val('');
    }

    handleTabChange(e) {
        e.preventDefault();
        const tab = $(e.currentTarget).data('tab');

        $('.nav-link').removeClass('active');
        $(e.currentTarget).addClass('active');

        $('.tab-content').addClass('hidden');
        $(`#${tab}Tab`).removeClass('hidden');

        if (tab === 'order') this.loadOrderData();
        if (tab === 'history') this.renderOrderHistory();
    }

    loadAllData() {
        this.renderCustomers();
        this.renderItems();
        this.loadOrderData();
    }

    loadOrderData() {
        this.populateCustomerSelect();
        this.populateItemSelect();
    }

    /* ------------------ CUSTOMER ------------------ */
    renderCustomers(searchTerm = '') {
        const customers = this.db.customerModel.getCustomers();
        const filtered = customers.filter(c => c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                               c.contact.includes(searchTerm));
        let html = '';
        if (filtered.length === 0) {
            html = '<tr><td colspan="5" class="text-center text-muted">No customers found</td></tr>';
        } else {
            filtered.forEach(c => {
                html += `
                    <tr>
                        <td>${c.id}</td>
                        <td>${c.name}</td>
                        <td>${c.contact}</td>
                        <td>${c.address}</td>
                        <td>
                            <button class="btn btn-sm btn-primary" onclick="posView.editCustomer('${c.id}')">
                                <i class="fas fa-edit"></i>
                            </button>
                            <button class="btn btn-sm btn-danger" onclick="posView.deleteCustomer('${c.id}')">
                                <i class="fas fa-trash"></i>
                            </button>
                        </td>
                    </tr>
                `;
            });
        }
        $('#customerTableBody').html(html);
        this.populateCustomerSelect();
    }

    filterCustomers(searchTerm) {
        this.renderCustomers(searchTerm);
    }

    handleCustomerSubmit(e) {
        e.preventDefault();
        const data = {
            name: $('#customerName').val(),
            contact: $('#customerContact').val(),
            address: $('#customerAddress').val()
        };
        let result;
        if (this.editingCustomerId) {
            result = this.db.customerController.updateCustomer(this.editingCustomerId, data);
        } else {
            result = this.db.customerController.addCustomer(data);
        }
        if (result.success) {
            this.showAlert(this.editingCustomerId ? 'Customer updated!' : 'Customer added!');
            this.resetCustomerForm();
            this.renderCustomers();
        } else {
            this.showAlert(result.message, 'danger');
        }
    }

    editCustomer(id) {
        const c = this.db.customerModel.getCustomerById(id);
        if (!c) return;
        this.editingCustomerId = id;
        $('#customerName').val(c.name);
        $('#customerContact').val(c.contact);
        $('#customerAddress').val(c.address);
        $('#customerFormTitle').html('Edit Customer');
        $('#customerSubmitBtn').html('Update Customer');
        $('#customerCancelBtn').removeClass('hidden');
    }

    deleteCustomer(id) {
        if (confirm('Are you sure?')) {
            const res = this.db.customerController.deleteCustomer(id);
            if (res.success) {
                this.showAlert('Customer deleted!');
                this.renderCustomers();
            }
        }
    }

    cancelCustomerEdit() {
        this.resetCustomerForm();
    }

    resetCustomerForm() {
        this.editingCustomerId = null;
        $('#customerForm')[0].reset();
        $('#customerFormTitle').html('Add Customer');
        $('#customerSubmitBtn').html('Add Customer');
        $('#customerCancelBtn').addClass('hidden');
    }

    populateCustomerSelect() {
        const customers = this.db.customerModel.getCustomers();
        let html = '<option value="">-- Select Customer --</option>';
        customers.forEach(c => {
            html += `<option value="${c.id}">${c.name} - ${c.contact}</option>`;
        });
        $('#orderCustomer').html(html);
    }

    /* ------------------ ITEM ------------------ */
    renderItems(searchTerm = '') {
        const items = this.db.itemModel.getItems();
        const filtered = items.filter(i => i.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                            i.code.toLowerCase().includes(searchTerm.toLowerCase()));
        let html = '';
        if (filtered.length === 0) {
            html = '<tr><td colspan="6" class="text-center text-muted">No items found</td></tr>';
        } else {
            filtered.forEach(i => {
                let badge = 'badge-stock-high';
                if (i.quantity === 0) badge = 'badge-stock-low';
                else if (i.quantity < 10) badge = 'badge-stock-medium';

                html += `
                    <tr>
                        <td>${i.id}</td>
                        <td>${i.code}</td>
                        <td>${i.name}</td>
                        <td>${i.price.toFixed(2)}</td>
                        <td><span class="badge ${badge}">${i.quantity}</span></td>
                        <td>
                            <button class="btn btn-sm btn-primary" onclick="posView.editItem('${i.id}')">
                                <i class="fas fa-edit"></i>
                            </button>
                            <button class="btn btn-sm btn-danger" onclick="posView.deleteItem('${i.id}')">
                                <i class="fas fa-trash"></i>
                            </button>
                        </td>
                    </tr>
                `;
            });
        }
        $('#itemTableBody').html(html);
        this.populateItemSelect();
    }

    filterItems(searchTerm) {
        this.renderItems(searchTerm);
    }

    handleItemSubmit(e) {
        e.preventDefault();
        const data = {
            code: $('#itemCode').val(),
            name: $('#itemName').val(),
            price: parseFloat($('#itemPrice').val()),
            quantity: parseInt($('#itemQuantity').val())
        };
        let res;
        if (this.editingItemId) res = this.db.itemController.updateItem(this.editingItemId, data);
        else res = this.db.itemController.addItem(data);

        if (res.success) {
            this.showAlert(this.editingItemId ? 'Item updated!' : 'Item added!');
            this.resetItemForm();
            this.renderItems();
        } else {
            this.showAlert(res.message, 'danger');
        }
    }

    editItem(id) {
        const i = this.db.itemModel.getItemById(id);
        if (!i) return;
        this.editingItemId = id;
        $('#itemCode').val(i.code);
        $('#itemName').val(i.name);
        $('#itemPrice').val(i.price);
        $('#itemQuantity').val(i.quantity);
        $('#itemFormTitle').html('Edit Item');
        $('#itemSubmitBtn').html('Update Item');
        $('#itemCancelBtn').removeClass('hidden');
    }

    deleteItem(id) {
        if (confirm('Are you sure?')) {
            const res = this.db.itemController.deleteItem(id);
            if (res.success) {
                this.showAlert('Item deleted!');
                this.renderItems();
            }
        }
    }

    cancelItemEdit() {
        this.resetItemForm();
    }

    resetItemForm() {
        this.editingItemId = null;
        $('#itemForm')[0].reset();
        $('#itemFormTitle').html('Add Item');
        $('#itemSubmitBtn').html('Add Item');
        $('#itemCancelBtn').addClass('hidden');
    }

    populateItemSelect() {
        const items = this.db.itemModel.getItems().filter(i => i.quantity > 0);
        let html = '<option value="">-- Select Item --</option>';
        items.forEach(i => {
            html += `<option value="${i.id}">${i.name} - Rs ${i.price.toFixed(2)} (Stock: ${i.quantity})</option>`;
        });
        $('#orderItem').html(html);
    }

    /* ------------------ CART & ORDER ------------------ */
    handleAddToCart() {
        const itemId = $('#orderItem').val();
        const quantity = parseInt($('#orderQuantity').val());

        if (!itemId || quantity <= 0) {
            this.showAlert('Please select item and quantity', 'warning');
            return;
        }

        const item = this.db.itemModel.getItemById(itemId);
        if (!item) return;

        if (item.quantity < quantity) {
            this.showAlert('Insufficient stock!', 'danger');
            return;
        }

        const index = this.cart.findIndex(c => c.itemId === itemId);
        if (index >= 0) this.cart[index].quantity += quantity;
        else this.cart.push({ 
            itemId: item.id, itemCode: item.code, itemName: item.name,
            price: item.price, quantity: quantity 
        });

        $('#orderItem').val('');
        $('#orderQuantity').val(1);
        this.renderCart();
    }

    renderCart() {
        if (this.cart.length === 0) {
            $('#cartItems').html('<p class="text-muted text-center py-4">No items in cart</p>');
        } else {
            let html = '';
            this.cart.forEach((c, idx) => {
                html += `
                    <div class="cart-item">
                        <div class="d-flex justify-content-between align-items-center">
                            <div class="flex-grow-1">
                                <h6>${c.itemName}</h6>
                                <small>Rs ${c.price.toFixed(2)} × ${c.quantity} = Rs ${(c.price*c.quantity).toFixed(2)}</small>
                            </div>
                            <button class="btn btn-sm btn-danger" onclick="posView.removeFromCart(${idx})">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    </div>
                `;
            });
            $('#cartItems').html(html);
        }
        this.updateOrderSummary();
    }

    removeFromCart(idx) {
        this.cart.splice(idx, 1);
        this.renderCart();
    }

    updateOrderSummary() {
        const total = this.cart.reduce((sum, c) => sum + (c.price*c.quantity), 0);
        $('#summaryItems').text(this.cart.length);
        $('#summarySubtotal').text('Rs ' + total.toFixed(2));
        $('#summaryTotal').text('Rs ' + total.toFixed(2));
    }

    handlePlaceOrder() {
        const customerId = $('#orderCustomer').val();
        if (!customerId) { this.showAlert('Select a customer', 'warning'); return; }
        if (this.cart.length === 0) { this.showAlert('Add items to cart', 'warning'); return; }

        const orderData = {
            customerId: customerId,
            items: [...this.cart]
        };
        const res = this.db.orderController.placeOrder(orderData);
        if (res.success) {
            this.showAlert('Order placed successfully!', 'success');
            this.cart = [];
            $('#orderCustomer').val('');
            this.renderCart();
            this.renderItems();
        } else {
            this.showAlert(res.message, 'danger');
        }
    }

    renderOrderHistory() {
        const orders = this.db.orderModel.getOrders();
        if (orders.length === 0) {
            $('#orderHistoryContainer').html('<p class="text-muted text-center py-4">No orders yet</p>');
            return;
        }

        let html = '';
        orders.slice().reverse().forEach(o => {
            const customer = this.db.customerModel.getCustomerById(o.customerId);
            const date = new Date(o.orderDate).toLocaleString();
            html += `<div class="card card-custom mb-3">
                        <div class="card-body">
                            <h5>Order #${o.id} - ${customer?.name || 'N/A'} (${date})</h5>
                            <p>Total: Rs ${o.total.toFixed(2)}</p>
                            <ul>`;
            o.items.forEach(i => {
                html += `<li>${i.itemName} x ${i.quantity} = Rs ${(i.price*i.quantity).toFixed(2)}</li>`;
            });
            html += `</ul></div></div>`;
        });
        $('#orderHistoryContainer').html(html);
    }
}

// Initialize
let posView;
$(document).ready(() => {
    const db = new Database();
    posView = new POSView(db);
    window.posView = posView;
});
