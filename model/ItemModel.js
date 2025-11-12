class ItemModel {
    constructor() {
        this.items = [];
        this.itemCounter = 1;
    }

    generateItemId() {
        return `I${String(this.itemCounter).padStart(3, '0')}`;
    }

    addItem(item) {
        const newItem = {
            id: this.generateItemId(),
            ...item,
            createdAt: new Date().toISOString()
        };
        this.items.push(newItem);
        this.itemCounter++;
        return newItem;
    }

    updateItem(id, updatedData) {
        const index = this.items.findIndex(i => i.id === id);
        if (index !== -1) {
            this.items[index] = { ...this.items[index], ...updatedData };
            return this.items[index];
        }
        return null;
    }

    deleteItem(id) {
        const index = this.items.findIndex(i => i.id === id);
        if (index !== -1) {
            this.items.splice(index, 1);
            return true;
        }
        return false;
    }

    getItems() {
        return [...this.items];
    }

    getItemById(id) {
        return this.items.find(i => i.id === id);
    }
}
