class ItemController {
    constructor(model) {
        this.model = model;
    }

    addItem(itemData) {
        if (!this.validateItem(itemData)) {
            return { success: false, message: 'Please fill all required fields' };
        }
        const item = this.model.addItem(itemData);
        return { success: true, data: item };
    }

    updateItem(id, itemData) {
        if (!this.validateItem(itemData)) {
            return { success: false, message: 'Please fill all required fields' };
        }
        const item = this.model.updateItem(id, itemData);
        if (item) {
            return { success: true, data: item };
        }
        return { success: false, message: 'Item not found' };
    }

    deleteItem(id) {
        const success = this.model.deleteItem(id);
        return { success, message: success ? 'Item deleted' : 'Item not found' };
    }

    validateItem(data) {
        return data.code && data.name && data.price > 0 && data.quantity >= 0;
    }
}
