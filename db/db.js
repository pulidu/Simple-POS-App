// Database initialization and sample data
class Database {
    constructor() {
        this.customerModel = new CustomerModel();
        this.itemModel = new ItemModel();
        this.orderModel = new OrderModel();
        this.authController = new AuthController();
        
        this.customerController = new CustomerController(this.customerModel);
        this.itemController = new ItemController(this.itemModel);
        this.orderController = new OrderController(
            this.orderModel, 
            this.customerModel, 
            this.itemModel
        );
        
        this.initializeSampleData();
    }

    initializeSampleData() {
        // Add sample customers
        this.customerController.addCustomer({
            // name: 'John Doe',
            // contact: '0771234567',
            // address: '123 Main St, Colombo'
        });

        this.customerController.addCustomer({
            // name: 'Jane Smith',
            // contact: '0779876543',
            // address: '456 Park Ave, Negombo'
        });

        // Add sample items
        this.itemController.addItem({
            // code: 'ITM001',
            // name: 'Laptop',
            // price: 899.99,
            // quantity: 10
        });

        this.itemController.addItem({
            // code: 'ITM002',
            // name: 'Mouse',
            // price: 25.50,
            // quantity: 50
        });

        this.itemController.addItem({
            // code: 'ITM003',
            // name: 'Keyboard',
            // price: 45.00,
            // quantity: 30
        });

        this.itemController.addItem({
            // code: 'ITM004',
            // name: 'Monitor',
            // price: 299.99,
            // quantity: 15
        });

        this.itemController.addItem({
            // code: 'ITM005',
            // name: 'USB Cable',
            // price: 5.99,
            // quantity: 100
        });
    }
}