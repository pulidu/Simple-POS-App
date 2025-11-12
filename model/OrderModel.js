// -------------------- ORDER MODEL --------------------
class OrderModel {
    constructor() {
        this.orders = [];
        this.orderIdCounter = 1;
    }

    generateOrderId() {
        return `O${String(this.orderIdCounter++).padStart(3, '0')}`;
    }

    placeOrder(orderData, itemModel) {
        // Map items to ensure structure
        const orderItems = orderData.items.map(i => ({
            itemId: i.itemId,
            itemCode: i.itemCode,
            itemName: i.itemName,
            price: i.price,
            quantity: i.quantity
        }));

        // Calculate total
        const total = orderItems.reduce((sum, i) => sum + i.price * i.quantity, 0);

        // Create order object
        const order = {
            id: this.generateOrderId(),
            customerId: orderData.customerId,
            items: orderItems,
            total: total,
            orderDate: new Date().toISOString()
        };

        // Reduce stock
        orderItems.forEach(orderItem => {
            const item = itemModel.getItemById(orderItem.itemId);
            if (item) item.quantity -= orderItem.quantity;
        });

        // Save order
        this.orders.push(order);

        return order;
    }

    getOrders() {
        return [...this.orders];
    }
}

// -------------------- ORDER CONTROLLER --------------------
class OrderController {
    constructor(orderModel, customerModel, itemModel) {
        this.orderModel = orderModel;
        this.customerModel = customerModel;
        this.itemModel = itemModel;
    }

    placeOrder(orderData) {
        if (!orderData.customerId || !orderData.items || orderData.items.length === 0) {
            return { success: false, message: 'Please select customer and items' };
        }

        // Validate stock
        for (let orderItem of orderData.items) {
            const item = this.itemModel.getItemById(orderItem.itemId);
            if (!item) {
                return { success: false, message: `Item not found: ${orderItem.itemName}` };
            }
            if (item.quantity < orderItem.quantity) {
                return { success: false, message: `Insufficient stock for ${item.name}` };
            }
        }

        // Place order
        const order = this.orderModel.placeOrder(orderData, this.itemModel);
        return { success: true, data: order };
    }

    getOrders() {
        return this.orderModel.getOrders();
    }
}
