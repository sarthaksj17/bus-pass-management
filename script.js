// Sample data
let passes = [
    {
        id: 'BP001',
        passenger: 'Alice Johnson',
        type: 'Monthly',
        route: 'Route A (City Center)',
        validFrom: '2024-01-01',
        validTo: '2024-01-31',
        status: 'active'
    },
    {
        id: 'BP002',
        passenger: 'Bob Smith',
        type: 'Student',
        route: 'Route B (Suburbs)',
        validFrom: '2024-01-15',
        validTo: '2024-02-14',
        status: 'active'
    },
    {
        id: 'BP003',
        passenger: 'Carol Davis',
        type: 'Quarterly',
        route: 'Route C (Airport)',
        validFrom: '2023-12-01',
        validTo: '2024-02-29',
        status: 'expiring'
    }
];

let currentUser = null;
let editingPassId = null;

// DOM elements
const pages = document.querySelectorAll('.page');
const loginForm = document.getElementById('loginForm');
const passForm = document.getElementById('passForm');
const profileForm = document.getElementById('profileForm');
const passModal = document.getElementById('passModal');
const passesTableBody = document.querySelector('#passesTable tbody');
const recentPassesList = document.getElementById('recentPassesList');

// Initialize app
document.addEventListener('DOMContentLoaded', function() {
    // Check if user is already logged in (localStorage)
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
        showPage('dashboard');
        loadDashboard();
    }
    
    // Event listeners
    loginForm.addEventListener('submit', handleLogin);
    passForm.addEventListener('submit', handlePassSubmit);
    profileForm.addEventListener('submit', handleProfileUpdate);
    
    // Set today's date as default for new passes
    document.getElementById('validFrom').valueAsDate = new Date();
});

// Demo login
function demoLogin() {
    currentUser = {
        id: 1,
        username: 'demo',
        name: 'Demo User',
        email: 'demo@buspass.com',
        phone: '+1 234 567 8900'
    };
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    showPage('dashboard');
    loadDashboard();
}

// Login handler
function handleLogin(e) {
    e.preventDefault();
    
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    
    // Demo credentials
    if (username === 'admin' && password === 'admin123') {
        currentUser = {
            id: 1,
            username: 'admin',
            name: 'Admin User',
            email: 'admin@buspass.com',
            phone: '+1 234 567 8900'
        };
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        showPage('dashboard');
        loadDashboard();
    } else {
        alert('Invalid credentials! Use: admin / admin123 or Demo Login');
    }
}

// Show page
function showPage(pageId) {
    pages.forEach(page => page.classList.remove('active'));
    document.getElementById(pageId + 'Page').classList.add('active');
    
    if (pageId === 'dashboard') {
        loadDashboard();
    } else if (pageId === 'passManagement') {
        loadPassesTable();
    } else if (pageId === 'profile') {
        loadProfile();
    }
}

// Load dashboard
function loadDashboard() {
    // Update user name in nav
    document.getElementById('userNameNav').textContent = currentUser.name;
    
    // Update stats
    const totalPasses = passes.length;
    const activePasses = passes.filter(p => p.status === 'active').length;
    const expiringSoon = passes.filter(p => p.status === 'expiring').length;
    
    document.getElementById('totalPasses').textContent = totalPasses;
    document.getElementById('activePasses').textContent = activePasses;
    document.getElementById('expiringSoon').textContent = expiringSoon;
    
    // Load recent passes
    loadRecentPasses();
}

// Load recent passes
function loadRecentPasses() {
    const recent = passes.slice(0, 3);
    recentPassesList.innerHTML = '';
    
    recent.forEach(pass => {
        const passItem = document.createElement('div');
        passItem.className = 'pass-item';
        passItem.innerHTML = `
            <div class="pass-info">
                <h4>${pass.passenger}</h4>
                <div class="pass-meta">${pass.type} - ${pass.route}</div>
            </div>
            <span class="status-badge status-${pass.status}">${pass.status.toUpperCase()}</span>
        `;
        recentPassesList.appendChild(passItem);
    });
}

// Load passes table
function loadPassesTable() {
    passesTableBody.innerHTML = '';
    
    passes.forEach(pass => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${pass.id}</td>
            <td>${pass.passenger}</td>
            <td>${pass.type}</td>
            <td>${pass.route}</td>
            <td>${formatDate(pass.validFrom)}</td>
            <td>${formatDate(pass.validTo)}</td>
            <td><span class="status ${pass.status}">${pass.status.toUpperCase()}</span></td>
            <td>
                <button class="btn-small btn-edit" onclick="editPass('${pass.id}')">
                    <i class="fas fa-edit"></i> Edit
                </button>
                <button class="btn-small btn-delete" onclick="deletePass('${pass.id}')">
                    <i class="fas fa-trash"></i> Delete
                </button>
            </td>
        `;
        passesTableBody.appendChild(row);
    });
}

// Show add pass modal
function showAddPassModal() {
    editingPassId = null;
    document.getElementById('modalTitle').textContent = 'Add New Pass';
    passForm.reset();
    document.getElementById('validFrom').valueAsDate = new Date();
    passModal.classList.add('active');
}

// Edit pass
function editPass(id) {
    const pass = passes.find(p => p.id === id);
    if (pass) {
        editingPassId = id;
        document.getElementById('modalTitle').textContent = 'Edit Pass';
        document.getElementById('passengerName').value = pass.passenger;
        document.getElementById('passType').value = pass.type;
        document.getElementById('route').value = pass.route;
        document.getElementById('validFrom').value = pass.validFrom;
        document.getElementById('validTo').value = pass.validTo;
        passModal.classList.add('active');
    }
}

// Handle pass form submit
function handlePassSubmit(e) {
    e.preventDefault();
    
    const passData = {
        id: editingPassId || 'BP' + String(passes.length + 1).padStart(3, '0'),
        passenger: document.getElementById('passengerName').value,
        type: document.getElementById('passType').value,
        route: document.getElementById('route').value,
        validFrom: document.getElementById('validFrom').value,
        validTo: document.getElementById('validTo').value,
        status: calculateStatus(document.getElementById('validFrom').value, document.getElementById('validTo').value)
    };
    
    if (editingPassId) {
        const index = passes.findIndex(p => p.id === editingPassId);
        passes[index] = passData;
    } else {
        passes.push(passData);
    }
    
    closeModal();
    loadPassesTable();
    if (document.getElementById('dashboardPage').classList.contains('active')) {
        loadDashboard();
    }
}

// Delete pass
function deletePass(id) {
    if (confirm('Are you sure you want to delete this pass?')) {
        passes = passes.filter(p => p.id !== id);
        loadPassesTable();
        loadDashboard();
    }
}

// Close modal
function closeModal() {
    passModal.classList.remove('active');
}

// Calculate pass status
function calculateStatus(fromDate, toDate) {
    const today = new Date();
    const to = new Date(toDate);
    const diffTime = to - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) return 'expired';
    if (diffDays <= 7) return 'expiring';
    return 'active';
}

// Load profile
function loadProfile() {
    document.getElementById('editName').value = currentUser.name;
    document.getElementById('editEmail').value = currentUser.email;
    document.getElementById('editPhone').value = currentUser.phone;
    document.getElementById('profileName').textContent = currentUser.name;
    document.getElementById('profileEmail').textContent = currentUser.email;
}

// Handle profile update
function handleProfileUpdate(e) {
    e.preventDefault();
    
    currentUser.name = document.getElementById('editName').value;
    currentUser.email = document.getElementById('editEmail').value;
    currentUser.phone = document.getElementById('editPhone').value;
    
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    
    alert('Profile updated successfully!');
    document.getElementById('profileName').textContent = currentUser.name;
    document.getElementById('profileEmail').textContent = currentUser.email;
    document.getElementById('userNameNav').textContent = currentUser.name;
}

// Logout
function logout() {
    currentUser = null;
    localStorage.removeItem('currentUser');
    showPage('loginPage');
    loginForm.reset();
}

// Format date
function formatDate(dateString) {
    return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

// Close modal on outside click
window.onclick = function(event) {
    if (event.target === passModal) {
        closeModal();
    }
}// Load data from JSON file
async function loadData() {
    try {
        const response = await fetch('data.json');
        const data = await response.json();
        
        // Initialize global data
        window.appData = data;
        passes = data.passes;
        
        console.log('Data loaded successfully:', data);
    } catch (error) {
        console.warn('Could not load data.json, using fallback data');
        // Fallback to original sample data
        passes = [
            // ... original sample data from previous script
        ];
    }
}

// Update the DOMContentLoaded event listener
document.addEventListener('DOMContentLoaded', async function() {
    await loadData(); // Load data first
    
    // Rest of the initialization code...
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
        showPage('dashboard');
        loadDashboard();
    }
    
    // Event listeners...
});