class CustomerController {
    constructor(model) {
        this.model = model;
    }

    addCustomer(customerData) {
        if (!this.validateCustomer(customerData)) {
            return { success: false, message: 'Please fill all required fields' };
        }
        const customer = this.model.addCustomer(customerData);
        return { success: true, data: customer };
    }

    updateCustomer(id, customerData) {
        if (!this.validateCustomer(customerData)) {
            return { success: false, message: 'Please fill all required fields' };
        }
        const customer = this.model.updateCustomer(id, customerData);
        if (customer) {
            return { success: true, data: customer };
        }
        return { success: false, message: 'Customer not found' };
    }

    deleteCustomer(id) {
        const success = this.model.deleteCustomer(id);
        return { success, message: success ? 'Customer deleted' : 'Customer not found' };
    }

    validateCustomer(data) {
        return data.name && data.contact && data.address;
    }
}
