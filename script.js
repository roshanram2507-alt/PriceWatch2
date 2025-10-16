// DOM Elements
const loginPage = document.getElementById('loginPage');
const officerDashboard = document.getElementById('officerDashboard');
const userDashboard = document.getElementById('userDashboard');
const loginButton = document.getElementById('loginButton');
const userBtn = document.getElementById('userBtn');
const clientBtn = document.getElementById('clientBtn');
const logoutBtn = document.getElementById('logoutBtn');
const userLogoutBtn = document.getElementById('userLogoutBtn');
const notificationToast = document.getElementById('notificationToast');
const generatePO = document.getElementById('generatePO');
const submitRequest = document.getElementById('submitRequest');
const clearAllNotifications = document.getElementById('clearAllNotifications');
const clearUserNotifications = document.getElementById('clearUserNotifications');

// Global data storage
let userOrders = JSON.parse(localStorage.getItem('userOrders')) || [];
let materials = JSON.parse(localStorage.getItem('materials')) || [
    {
        id: 1,
        name: 'Steel',
        price: 114,
        originalPrice: 120,
        available: 4500,
        reorderLevel: 2000,
        status: 'low-price',
        discount: 5
    },
    {
        id: 2,
        name: 'Copper',
        price: 655,
        originalPrice: 680,
        available: 1200,
        reorderLevel: 1500,
        status: 'low-price',
        discount: 3.7
    },
    {
        id: 3,
        name: 'Aluminum',
        price: 215,
        originalPrice: 220,
        available: 800,
        reorderLevel: 1200,
        status: 'low-price',
        discount: 2.3
    },
    {
        id: 4,
        name: 'Plastic',
        price: 84,
        originalPrice: 85,
        available: 3500,
        reorderLevel: 1800,
        status: 'normal',
        discount: 0
    },
    {
        id: 5,
        name: 'Stainless Steel',
        price: 185,
        originalPrice: 200,
        available: 2200,
        reorderLevel: 1000,
        status: 'discount',
        discount: 7.5
    }
];

let notifications = JSON.parse(localStorage.getItem('notifications')) || [
    {
        id: 1,
        title: 'New User Order',
        message: 'Priya Sharma has placed an order for 1000kg of Steel',
        type: 'info',
        timestamp: new Date().toISOString(),
        read: false,
        userType: 'officer'
    },
    {
        id: 2,
        title: 'Price Drop Alert',
        message: 'Steel prices have dropped by 5%. Great time to buy!',
        type: 'success',
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        read: false,
        userType: 'user'
    }
];

// Save initial data to localStorage
localStorage.setItem('materials', JSON.stringify(materials));
localStorage.setItem('notifications', JSON.stringify(notifications));

// Login functionality
loginButton.addEventListener('click', function() {
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    
    if (username && password) {
        // Check user type and redirect accordingly
        if (userBtn.classList.contains('active')) {
            // Factory User login
            loginPage.classList.remove('active');
            userDashboard.classList.add('active');
            showToast('Login Successful', 'Welcome to SmartProcure User Dashboard!');
            initializeUserDashboard();
        } else {
            // Procurement Officer login
            loginPage.classList.remove('active');
            officerDashboard.classList.add('active');
            showToast('Login Successful', 'Welcome to SmartProcure Officer Dashboard!');
            initializeOfficerDashboard();
        }
    } else {
        showToast('Login Failed', 'Please enter both username and password.', 'error');
    }
});

// User type selection
userBtn.addEventListener('click', function() {
    userBtn.classList.add('active');
    clientBtn.classList.remove('active');
});

clientBtn.addEventListener('click', function() {
    clientBtn.classList.add('active');
    userBtn.classList.remove('active');
});

// Logout functionality
logoutBtn.addEventListener('click', function() {
    officerDashboard.classList.remove('active');
    loginPage.classList.add('active');
    showToast('Logged Out', 'You have been successfully logged out.');
});

userLogoutBtn.addEventListener('click', function() {
    userDashboard.classList.remove('active');
    loginPage.classList.add('active');
    showToast('Logged Out', 'You have been successfully logged out.');
});

// Show toast notification
function showToast(title, message, type = 'success') {
    const toastTitle = document.getElementById('toastTitle');
    const toastMessage = document.getElementById('toastMessage');
    
    toastTitle.textContent = title;
    toastMessage.textContent = message;
    
    // Set color based on type
    if (type === 'error') {
        notificationToast.style.borderLeftColor = 'var(--accent)';
        notificationToast.querySelector('i').style.color = 'var(--accent)';
    } else if (type === 'warning') {
        notificationToast.style.borderLeftColor = 'var(--warning)';
        notificationToast.querySelector('i').style.color = 'var(--warning)';
    } else {
        notificationToast.style.borderLeftColor = 'var(--success)';
        notificationToast.querySelector('i').style.color = 'var(--success)';
    }
    
    notificationToast.classList.add('show');
    
    setTimeout(() => {
        notificationToast.classList.remove('show');
    }, 5000);
}

// Close toast
document.getElementById('closeToast').addEventListener('click', function() {
    notificationToast.classList.remove('show');
});

// Initialize Officer Dashboard
function initializeOfficerDashboard() {
    // Initialize charts
    initializeCharts();
    
    // Set up tab navigation
    setupTabNavigation('.sidebar-menu li', '.tab-content');
    
    // Set delivery date to 3 days from now by default
    const deliveryInput = document.getElementById('delivery');
    const today = new Date();
    const threeDaysLater = new Date(today);
    threeDaysLater.setDate(today.getDate() + 3);
    deliveryInput.value = threeDaysLater.toISOString().split('T')[0];
    
    // Material selection for price prediction
    const materialBtns = document.querySelectorAll('.material-btn');
    materialBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            materialBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            updateChart(this.dataset.material);
        });
    });
    
    // Generate Purchase Order
    generatePO.addEventListener('click', function() {
        const material = document.getElementById('material').value;
        const quantity = document.getElementById('quantity').value;
        const delivery = document.getElementById('delivery').value;
        const supplier = document.getElementById('supplier').options[document.getElementById('supplier').selectedIndex].text;
        
        if (material && quantity && delivery && supplier) {
            showToast('Purchase Order Generated', 
                     `PO for ${quantity}kg of ${material} from ${supplier} has been created!`);
        } else {
            showToast('Error', 'Please fill all fields to generate purchase order.', 'error');
        }
    });
    
    // Load user orders
    loadOfficerOrders();
    
    // Load notifications
    loadOfficerNotifications();
    
    // Set up order filters
    setupOrderFilters();
    
    // Clear notifications
    clearAllNotifications.addEventListener('click', function() {
        clearNotifications('officer');
    });
    
    // Simulate notifications for officer
    setTimeout(() => {
        showToast('Price Alert', 'Copper prices have dropped by 2.1%. Good time to purchase.');
    }, 8000);
    
    setTimeout(() => {
        showToast('Inventory Alert', 'Aluminum stock is running low. Consider reordering.', 'warning');
    }, 15000);
}

// Initialize User Dashboard
function initializeUserDashboard() {
    // Set up tab navigation
    setupTabNavigation('.sidebar-menu li', '.tab-content');
    
    // Submit request button
    submitRequest.addEventListener('click', function() {
        const material = document.getElementById('userMaterial').value;
        const quantity = document.getElementById('userQuantity').value;
        const urgency = document.getElementById('userUrgency').value;
        
        if (material && quantity) {
            // Create new order
            const newOrder = {
                id: 'ORD-' + Date.now(),
                material: material,
                quantity: parseInt(quantity),
                urgency: urgency,
                status: 'pending',
                date: new Date().toLocaleDateString(),
                requestedBy: 'Priya Sharma'
            };
            
            userOrders.push(newOrder);
            localStorage.setItem('userOrders', JSON.stringify(userOrders));
            
            // Create notification for officer
            const newNotification = {
                id: Date.now(),
                title: 'New User Order',
                message: `Priya Sharma has placed an order for ${quantity}kg of ${material}`,
                type: 'info',
                timestamp: new Date().toISOString(),
                read: false,
                userType: 'officer'
            };
            
            notifications.push(newNotification);
            localStorage.setItem('notifications', JSON.stringify(notifications));
            
            showToast('Request Submitted', 
                     `Your request for ${quantity}kg of ${material} has been submitted to procurement.`);
            
            // Update pending orders count
            updatePendingOrdersCount();
            
            // Reset form
            document.getElementById('userQuantity').value = '';
            document.getElementById('userMaterial').value = '';
        } else {
            showToast('Error', 'Please select material and enter quantity.', 'error');
        }
    });
    
    // Load materials and alerts
    loadMaterials();
    loadLowPriceAlerts();
    loadUserOrders();
    loadUserNotifications();
    
    // Set up material filters
    setupMaterialFilters();
    
    // Clear notifications
    clearUserNotifications.addEventListener('click', function() {
        clearNotifications('user');
    });
    
    // Update pending orders count
    updatePendingOrdersCount();
    
    // Simulate low price notifications for user
    setTimeout(() => {
        showToast('Special Offer', 'Steel prices have dropped by 5.2%! Limited time offer.', 'success');
    }, 5000);
    
    setTimeout(() => {
        showToast('Discount Available', 'Copper Corp is offering 7% discount on bulk orders.', 'success');
    }, 12000);
}

// Setup tab navigation
function setupTabNavigation(menuSelector, contentSelector) {
    const menuItems = document.querySelectorAll(menuSelector);
    const tabContents = document.querySelectorAll(contentSelector);
    
    menuItems.forEach(item => {
        // Skip logout button
        if (item.id.includes('logout')) return;
        
        item.addEventListener('click', function() {
            const tabId = this.getAttribute('data-tab');
            
            // Update active menu item
            menuItems.forEach(i => i.classList.remove('active'));
            this.classList.add('active');
            
            // Show corresponding tab content
            tabContents.forEach(content => {
                content.classList.remove('active');
                if (content.id === tabId) {
                    content.classList.add('active');
                    
                    // Refresh data when switching to specific tabs
                    if (tabId === 'userOrders' && userDashboard.classList.contains('active')) {
                        loadUserOrders();
                    } else if (tabId === 'userOrders' && officerDashboard.classList.contains('active')) {
                        loadOfficerOrders();
                    } else if (tabId === 'notifications' && officerDashboard.classList.contains('active')) {
                        loadOfficerNotifications();
                    } else if (tabId === 'userNotifications' && userDashboard.classList.contains('active')) {
                        loadUserNotifications();
                    }
                }
            });
        });
    });
}

// Initialize charts for officer dashboard
function initializeCharts() {
    const priceCtx = document.getElementById('priceChart').getContext('2d');
    const stockCtx = document.getElementById('stockChart').getContext('2d');
    const analyticsCtx = document.getElementById('analyticsChart').getContext('2d');
    
    // Price Prediction Chart
    priceChart = new Chart(priceCtx, {
        type: 'line',
        data: {
            labels: ['Day 1', 'Day 2', 'Day 3', 'Day 4', 'Day 5', 'Day 6', 'Day 7'],
            datasets: [{
                label: 'Actual Price',
                data: [120, 125, 118, 122, 119, 117, 115],
                borderColor: '#3498db',
                backgroundColor: 'rgba(52, 152, 219, 0.1)',
                tension: 0.4,
                fill: true
            }, {
                label: 'Predicted Price',
                data: [115, 113, 112, 110, 109, 111, 114],
                borderColor: '#e74c3c',
                borderDash: [5, 5],
                backgroundColor: 'transparent',
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                title: {
                    display: true,
                    text: 'Steel Price Trend (₹ per kg)'
                },
                tooltip: {
                    mode: 'index',
                    intersect: false
                }
            },
            scales: {
                y: {
                    beginAtZero: false,
                    title: {
                        display: true,
                        text: 'Price (₹)'
                    }
                }
            }
        }
    });
    
    // Stock Management Chart
    stockChart = new Chart(stockCtx, {
        type: 'bar',
        data: {
            labels: ['Steel', 'Copper', 'Aluminum', 'Plastic'],
            datasets: [{
                label: 'Current Stock (kg)',
                data: [4500, 2200, 1800, 3500],
                backgroundColor: [
                    'rgba(52, 152, 219, 0.7)',
                    'rgba(46, 204, 113, 0.7)',
                    'rgba(243, 156, 18, 0.7)',
                    'rgba(155, 89, 182, 0.7)'
                ],
                borderColor: [
                    '#3498db',
                    '#2ecc71',
                    '#f39c12',
                    '#9b59b6'
                ],
                borderWidth: 1
            }, {
                label: 'Reorder Level (kg)',
                data: [2000, 1500, 1200, 1800],
                backgroundColor: 'rgba(231, 76, 60, 0.3)',
                borderColor: '#e74c3c',
                borderWidth: 1,
                type: 'line',
                fill: false
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                title: {
                    display: true,
                    text: 'Material Stock Levels'
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    title: {
                        display: true,
                        text: 'Quantity (kg)'
                    }
                }
            }
        }
    });
    
    // Analytics Chart
    analyticsChart = new Chart(analyticsCtx, {
        type: 'bar',
        data: {
            labels: ['Steel', 'Copper', 'Aluminum', 'Plastic'],
            datasets: [{
                label: 'Current Price (₹/kg)',
                data: [120, 680, 220, 85],
                backgroundColor: 'rgba(52, 152, 219, 0.7)',
                borderColor: '#3498db',
                borderWidth: 1
            }, {
                label: '7-Day Forecast (₹/kg)',
                data: [114, 655, 215, 84],
                backgroundColor: 'rgba(46, 204, 113, 0.7)',
                borderColor: '#2ecc71',
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                title: {
                    display: true,
                    text: 'Material Price Comparison'
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    title: {
                        display: true,
                        text: 'Price (₹)'
                    }
                }
            }
        }
    });
}

// Update chart based on material selection
function updateChart(material) {
    let actualData, predictedData, title;
    
    switch(material) {
        case 'steel':
            actualData = [120, 125, 118, 122, 119, 117, 115];
            predictedData = [115, 113, 112, 110, 109, 111, 114];
            title = 'Steel Price Trend (₹ per kg)';
            break;
        case 'copper':
            actualData = [680, 675, 670, 665, 660, 655, 650];
            predictedData = [650, 645, 640, 638, 642, 648, 655];
            title = 'Copper Price Trend (₹ per kg)';
            break;
        case 'aluminum':
            actualData = [220, 218, 215, 212, 210, 208, 205];
            predictedData = [205, 203, 202, 204, 208, 212, 215];
            title = 'Aluminum Price Trend (₹ per kg)';
            break;
        case 'plastic':
            actualData = [85, 84, 83, 82, 81, 80, 79];
            predictedData = [79, 78, 77, 78, 80, 82, 84];
            title = 'Plastic Price Trend (₹ per kg)';
            break;
    }
    
    priceChart.data.datasets[0].data = actualData;
    priceChart.data.datasets[1].data = predictedData;
    priceChart.options.plugins.title.text = title;
    priceChart.update();
    
    // Update recommendation based on material
    updateRecommendation(material);
}

// Update recommendation based on material
function updateRecommendation(material) {
    const recommendation = document.querySelector('.recommendation');
    const icon = recommendation.querySelector('i');
    const h3 = recommendation.querySelector('h3');
    const p = recommendation.querySelector('p');
    
    if (material === 'steel') {
        recommendation.className = 'recommendation buy-now';
        icon.className = 'fas fa-check-circle';
        icon.style.color = 'var(--success)';
        h3.textContent = 'Buy Now Recommendation';
        p.textContent = 'Prices expected to rise by 4.2% in the next 7 days. Purchase now to maximize savings.';
    } else if (material === 'copper') {
        recommendation.className = 'recommendation wait';
        icon.className = 'fas fa-clock';
        icon.style.color = 'var(--warning)';
        h3.textContent = 'Wait Recommendation';
        p.textContent = 'Prices expected to drop by 2.5% in the next 3 days. Consider delaying purchase.';
    } else {
        recommendation.className = 'recommendation monitor';
        icon.className = 'fas fa-exclamation-triangle';
        icon.style.color = 'var(--accent)';
        h3.textContent = 'Monitor Closely';
        p.textContent = 'Prices are volatile. Monitor market for 1-2 days before making a decision.';
    }
}

// Load materials for user
function loadMaterials() {
    const materialsGrid = document.getElementById('materialsGrid');
    materialsGrid.innerHTML = '';
    
    materials.forEach(material => {
        const materialCard = document.createElement('div');
        materialCard.className = `material-card ${material.status}`;
        
        const discountBadge = material.discount > 0 ? 
            `<span class="discount-badge">${material.discount}% OFF</span>` : '';
        
        const originalPrice = material.originalPrice && material.originalPrice > material.price ? 
            `<span class="original-price">₹${material.originalPrice}/kg</span>` : '';
        
        materialCard.innerHTML = `
            <div class="material-header">
                <h3>${material.name}</h3>
                <div>
                    ${originalPrice}
                    <span class="price">₹${material.price}/kg</span>
                    ${discountBadge}
                </div>
            </div>
            <div class="material-info">
                <p><i class="fas fa-box"></i> Available: ${material.available.toLocaleString()} kg</p>
                <p><i class="fas ${material.price < material.originalPrice ? 'fa-trend-down' : 'fa-trend-up'}"></i> 
                   ${material.price < material.originalPrice ? 'Price down' : 'Price up'} ${material.discount}%</p>
            </div>
            <button class="btn-primary" onclick="orderMaterial(${material.id})">Request Order</button>
        `;
        
        materialsGrid.appendChild(materialCard);
    });
}

// Load low price alerts for user
function loadLowPriceAlerts() {
    const lowPriceAlerts = document.getElementById('lowPriceAlerts');
    lowPriceAlerts.innerHTML = '';
    
    const lowPriceMaterials = materials.filter(m => m.status === 'low-price' || m.status === 'discount');
    
    if (lowPriceMaterials.length === 0) {
        lowPriceAlerts.innerHTML = '<p>No low price alerts at the moment.</p>';
        return;
    }
    
    lowPriceMaterials.forEach(material => {
        const alertItem = document.createElement('div');
        alertItem.className = 'alert-item positive';
        
        alertItem.innerHTML = `
            <i class="fas fa-arrow-down"></i>
            <div>
                <h4>${material.name} Price Drop</h4>
                <p>${material.name} prices have dropped by ${material.discount}%. Current price: ₹${material.price}/kg</p>
                <span class="alert-time">Just now</span>
            </div>
        `;
        
        lowPriceAlerts.appendChild(alertItem);
    });
}

// Load user orders
function loadUserOrders() {
    const userOrdersList = document.getElementById('userOrdersList');
    userOrdersList.innerHTML = '';
    
    if (userOrders.length === 0) {
        userOrdersList.innerHTML = '<p>No orders found.</p>';
        return;
    }
    
    // Filter orders for current user (in a real app, this would be based on actual user ID)
    const userSpecificOrders = userOrders.filter(order => order.requestedBy === 'Priya Sharma');
    
    userSpecificOrders.forEach(order => {
        const orderItem = document.createElement('div');
        orderItem.className = `order-item ${order.status}`;
        
        orderItem.innerHTML = `
            <div class="order-header">
                <span class="order-id">${order.id}</span>
                <span class="order-status status-${order.status}">${order.status.charAt(0).toUpperCase() + order.status.slice(1)}</span>
            </div>
            <div class="order-details">
                <div class="order-detail">
                    <span class="order-label">Material</span>
                    <span class="order-value">${order.material}</span>
                </div>
                <div class="order-detail">
                    <span class="order-label">Quantity</span>
                    <span class="order-value">${order.quantity} kg</span>
                </div>
                <div class="order-detail">
                    <span class="order-label">Urgency</span>
                    <span class="order-value">${order.urgency}</span>
                </div>
                <div class="order-detail">
                    <span class="order-label">Date</span>
                    <span class="order-value">${order.date}</span>
                </div>
            </div>
        `;
        
        userOrdersList.appendChild(orderItem);
    });
}

// Load officer orders
function loadOfficerOrders() {
    const officerOrdersList = document.getElementById('officerOrdersList');
    officerOrdersList.innerHTML = '';
    
    if (userOrders.length === 0) {
        officerOrdersList.innerHTML = '<p>No user orders found.</p>';
        return;
    }
    
    userOrders.forEach(order => {
        const orderItem = document.createElement('div');
        orderItem.className = `order-item ${order.status}`;
        
        orderItem.innerHTML = `
            <div class="order-header">
                <span class="order-id">${order.id}</span>
                <span class="order-status status-${order.status}">${order.status.charAt(0).toUpperCase() + order.status.slice(1)}</span>
            </div>
            <div class="order-details">
                <div class="order-detail">
                    <span class="order-label">Requested By</span>
                    <span class="order-value">${order.requestedBy}</span>
                </div>
                <div class="order-detail">
                    <span class="order-label">Material</span>
                    <span class="order-value">${order.material}</span>
                </div>
                <div class="order-detail">
                    <span class="order-label">Quantity</span>
                    <span class="order-value">${order.quantity} kg</span>
                </div>
                <div class="order-detail">
                    <span class="order-label">Urgency</span>
                    <span class="order-value">${order.urgency}</span>
                </div>
                <div class="order-detail">
                    <span class="order-label">Date</span>
                    <span class="order-value">${order.date}</span>
                </div>
            </div>
            <div class="order-actions">
                ${order.status === 'pending' ? `
                    <button class="btn-small btn-success" onclick="updateOrderStatus('${order.id}', 'approved')">Approve</button>
                    <button class="btn-small btn-danger" onclick="updateOrderStatus('${order.id}', 'rejected')">Reject</button>
                ` : ''}
            </div>
        `;
        
        officerOrdersList.appendChild(orderItem);
    });
}

// Load officer notifications
function loadOfficerNotifications() {
    const officerNotificationsList = document.getElementById('officerNotificationsList');
    officerNotificationsList.innerHTML = '';
    
    const officerNotifications = notifications.filter(notification => 
        notification.userType === 'officer'
    );
    
    if (officerNotifications.length === 0) {
        officerNotificationsList.innerHTML = '<p>No notifications found.</p>';
        return;
    }
    
    officerNotifications.forEach(notification => {
        const notificationItem = document.createElement('div');
        notificationItem.className = `notification-item ${notification.read ? '' : 'unread'}`;
        
        const timeAgo = getTimeAgo(notification.timestamp);
        
        notificationItem.innerHTML = `
            <div class="notification-icon">
                <i class="fas fa-bell"></i>
            </div>
            <div class="notification-content">
                <h4>${notification.title}</h4>
                <p>${notification.message}</p>
                <span class="notification-time">${timeAgo}</span>
            </div>
        `;
        
        officerNotificationsList.appendChild(notificationItem);
    });
}

// Load user notifications
function loadUserNotifications() {
    const userNotificationsList = document.getElementById('userNotificationsList');
    userNotificationsList.innerHTML = '';
    
    const userNotifications = notifications.filter(notification => 
        notification.userType === 'user'
    );
    
    if (userNotifications.length === 0) {
        userNotificationsList.innerHTML = '<p>No notifications found.</p>';
        return;
    }
    
    userNotifications.forEach(notification => {
        const notificationItem = document.createElement('div');
        notificationItem.className = `notification-item ${notification.read ? '' : 'unread'}`;
        
        const timeAgo = getTimeAgo(notification.timestamp);
        
        notificationItem.innerHTML = `
            <div class="notification-icon">
                <i class="fas fa-bell"></i>
            </div>
            <div class="notification-content">
                <h4>${notification.title}</h4>
                <p>${notification.message}</p>
                <span class="notification-time">${timeAgo}</span>
            </div>
        `;
        
        userNotificationsList.appendChild(notificationItem);
    });
}

// Update order status
function updateOrderStatus(orderId, status) {
    const orderIndex = userOrders.findIndex(order => order.id === orderId);
    
    if (orderIndex !== -1) {
        userOrders[orderIndex].status = status;
        localStorage.setItem('userOrders', JSON.stringify(userOrders));
        
        // Create notification for user
        const order = userOrders[orderIndex];
        const newNotification = {
            id: Date.now(),
            title: `Order ${status.charAt(0).toUpperCase() + status.slice(1)}`,
            message: `Your order ${orderId} for ${order.quantity}kg of ${order.material} has been ${status}`,
            type: status === 'approved' ? 'success' : 'warning',
            timestamp: new Date().toISOString(),
            read: false,
            userType: 'user'
        };
        
        notifications.push(newNotification);
        localStorage.setItem('notifications', JSON.stringify(notifications));
        
        showToast('Order Updated', `Order ${orderId} has been ${status}.`);
        
        // Reload orders
        loadOfficerOrders();
        
        // If user is logged in, update their view too
        if (userDashboard.classList.contains('active')) {
            loadUserOrders();
            loadUserNotifications();
            updatePendingOrdersCount();
        }
    }
}

// Order material directly from materials grid
function orderMaterial(materialId) {
    const material = materials.find(m => m.id === materialId);
    
    if (material) {
        // Create new order
        const newOrder = {
            id: 'ORD-' + Date.now(),
            material: material.name,
            quantity: 1000, // Default quantity
            urgency: 'normal',
            status: 'pending',
            date: new Date().toLocaleDateString(),
            requestedBy: 'Priya Sharma'
        };
        
        userOrders.push(newOrder);
        localStorage.setItem('userOrders', JSON.stringify(userOrders));
        
        // Create notification for officer
        const newNotification = {
            id: Date.now(),
            title: 'New User Order',
            message: `Priya Sharma has placed an order for 1000kg of ${material.name}`,
            type: 'info',
            timestamp: new Date().toISOString(),
            read: false,
            userType: 'officer'
        };
        
        notifications.push(newNotification);
        localStorage.setItem('notifications', JSON.stringify(notifications));
        
        showToast('Order Requested', 
                 `Your request for ${material.name} has been submitted to procurement.`);
        
        // Update pending orders count
        updatePendingOrdersCount();
    }
}

// Update pending orders count
function updatePendingOrdersCount() {
    const pendingOrders = userOrders.filter(order => 
        order.status === 'pending' && order.requestedBy === 'Priya Sharma'
    );
    
    document.getElementById('pendingOrdersCount').textContent = pendingOrders.length;
}

// Setup order filters for officer
function setupOrderFilters() {
    const filterBtns = document.querySelectorAll('#userOrders .filter-btn');
    
    filterBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            // Update active filter
            filterBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            
            const filter = this.getAttribute('data-filter');
            filterOrders(filter);
        });
    });
}

// Filter orders based on selection
function filterOrders(filter) {
    const orderItems = document.querySelectorAll('#officerOrdersList .order-item');
    
    orderItems.forEach(item => {
        if (filter === 'all') {
            item.style.display = 'block';
        } else {
            if (item.classList.contains(filter)) {
                item.style.display = 'block';
            } else {
                item.style.display = 'none';
            }
        }
    });
}

// Setup material filters for user
function setupMaterialFilters() {
    const filterBtns = document.querySelectorAll('#userMaterials .filter-btn');
    
    filterBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            // Update active filter
            filterBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            
            const filter = this.getAttribute('data-filter');
            filterMaterials(filter);
        });
    });
}

// Filter materials based on selection
function filterMaterials(filter) {
    const materialCards = document.querySelectorAll('#materialsGrid .material-card');
    
    materialCards.forEach(card => {
        if (filter === 'all') {
            card.style.display = 'block';
        } else {
            if (card.classList.contains(filter)) {
                card.style.display = 'block';
            } else {
                card.style.display = 'none';
            }
        }
    });
}

// Clear notifications
function clearNotifications(userType) {
    notifications = notifications.filter(notification => notification.userType !== userType);
    localStorage.setItem('notifications', JSON.stringify(notifications));
    
    if (userType === 'officer') {
        loadOfficerNotifications();
        showToast('Notifications Cleared', 'All notifications have been cleared.');
    } else {
        loadUserNotifications();
        showToast('Notifications Cleared', 'All notifications have been cleared.');
    }
}

// Get time ago string
function getTimeAgo(timestamp) {
    const now = new Date();
    const past = new Date(timestamp);
    const diffInSeconds = Math.floor((now - past) / 1000);
    
    if (diffInSeconds < 60) {
        return 'Just now';
    } else if (diffInSeconds < 3600) {
        const minutes = Math.floor(diffInSeconds / 60);
        return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
    } else if (diffInSeconds < 86400) {
        const hours = Math.floor(diffInSeconds / 3600);
        return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    } else {
        const days = Math.floor(diffInSeconds / 86400);
        return `${days} day${days > 1 ? 's' : ''} ago`;
    }
}

// Add keyboard event for login (Enter key)
document.getElementById('password').addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        loginButton.click();
    }
});