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
            if (!item || item.quantity < orderItem.quantity) {
                return { success: false, message: `Insufficient stock for ${item?.name || 'item'}` };
            }
        }

        const order = this.orderModel.placeOrder(orderData, this.itemModel);
        return { success: true, data: order };
    }
}
