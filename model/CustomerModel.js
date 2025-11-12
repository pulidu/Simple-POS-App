class CustomerModel {
    constructor() {
        this.customers = [];
        this.customerCounter = 1;
    }

    generateCustomerId() {
        return `C${String(this.customerCounter).padStart(3, '0')}`;
    }

    addCustomer(customer) {
        const newCustomer = {
            id: this.generateCustomerId(),
            ...customer,
            createdAt: new Date().toISOString()
        };
        this.customers.push(newCustomer);
        this.customerCounter++;
        return newCustomer;
    }

    updateCustomer(id, updatedData) {
        const index = this.customers.findIndex(c => c.id === id);
        if (index !== -1) {
            this.customers[index] = { ...this.customers[index], ...updatedData };
            return this.customers[index];
        }
        return null;
    }

    deleteCustomer(id) {
        const index = this.customers.findIndex(c => c.id === id);
        if (index !== -1) {
            this.customers.splice(index, 1);
            return true;
        }
        return false;
    }

    getCustomers() {
        return [...this.customers];
    }

    getCustomerById(id) {
        return this.customers.find(c => c.id === id);
    }
}
