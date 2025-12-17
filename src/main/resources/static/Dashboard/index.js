const API_BASE = '/api';

// DOM Elements
const loadEmployeesBtn = document.getElementById('load-employees');
const employeeList = document.getElementById('employee-list');
const getEmployeeBtn = document.getElementById('get-employee');
const employeeIdInput = document.getElementById('employee-id');
const employeeDetails = document.getElementById('employee-details');
const addForm = document.getElementById('add-form');
const updateForm = document.getElementById('update-form');
const deleteBtn = document.getElementById('delete-employee-btn');
const deleteIdInput = document.getElementById('delete-id');

// Helper function to make API calls
async function apiCall(url, options = {}) {
    try {
        const fetchOptions = {
            ...options,
            credentials: 'include' // <--- Sends JSESSIONID Cookie
        };

        const response = await fetch(url, fetchOptions);

        // 1. Handle Session Expiry (Redirect to Log in)
        if (response.status === 401 || response.status === 403) {
            alert("Session expired. Please login again.");
            window.location.href = '../Login/index.html';
            return null;
        }

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Error ${response.status}: ${errorText}`);
        }

        // 2. Handle Empty Responses (DELETE usually returns no content)
        const contentLength = response.headers.get("content-length");
        if (response.status === 204 || (contentLength && contentLength === "0")) {
            return true;
        }

        return await response.json();
    } catch (error) {
        alert(`API Error: ${error.message}`);
        return null;
    }
}


// See All Employees (GET /api/employees)
loadEmployeesBtn.addEventListener('click', async () => {
    const employees = await apiCall(`${API_BASE}/employees`);
    if (employees && Array.isArray(employees)) {
        // FIXED: Use firstName and lastName instead of 'name' and 'department'
        employeeList.innerHTML = employees.map(emp =>
            `<li>
                <strong>ID:</strong> ${emp.id} | 
                <strong>Name:</strong> ${emp.firstName} ${emp.lastName} | 
                <strong>Email:</strong> ${emp.email}
            </li>`
        ).join('');
    } else {
        employeeList.innerHTML = '<li>No employees found.</li>';
    }
});

// Get Employee by ID (GET /api/employees/{id})
getEmployeeBtn.addEventListener('click', async () => {
    const id = employeeIdInput.value;
    if (!id) return alert('Please enter an ID');

    const emp = await apiCall(`${API_BASE}/employees/${id}`);
    if (emp) {
        // FIXED: Display correct fields
        employeeDetails.innerHTML = `
            <p><strong>ID:</strong> ${emp.id}</p>
            <p><strong>First Name:</strong> ${emp.firstName}</p>
            <p><strong>Last Name:</strong> ${emp.lastName}</p>
            <p><strong>Email:</strong> ${emp.email}</p>
        `;
    } else {
        employeeDetails.innerHTML = '<p>Employee not found.</p>';
    }
});

// Add New Employee (POST /api/employees)
addForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    // FIXED: Get values from the new HTML IDs
    const firstName = document.getElementById('add-firstName').value;
    const lastName = document.getElementById('add-lastName').value;
    const email = document.getElementById('add-email').value;

    const newEmployee = await apiCall(`${API_BASE}/employees`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        // FIXED: Send correct JSON structure
        body: JSON.stringify({ firstName, lastName, email })
    });

    if (newEmployee) {
        alert('Employee added successfully!');
        addForm.reset();
        loadEmployeesBtn.click(); // Auto-refresh list
    }
});

// Update Existing Employee (PUT /api/employees/{id})
updateForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('update-id').value;
    // FIXED: Get values from the new HTML IDs
    const firstName = document.getElementById('update-firstName').value;
    const lastName = document.getElementById('update-lastName').value;
    const email = document.getElementById('update-email').value;

    const updatedEmployee = await apiCall(`${API_BASE}/employees/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        // FIXED: Send correct JSON structure
        body: JSON.stringify({ id, firstName, lastName, email })
    });

    if (updatedEmployee) {
        alert('Employee updated successfully!');
        updateForm.reset();
        loadEmployeesBtn.click(); // Auto-refresh list
    }
});

// Delete Employee (DELETE /api/employees/{id})
deleteBtn.addEventListener('click', async () => {
    const id = deleteIdInput.value;
    if (!id) return alert('Please enter an ID');

    if (!confirm("Are you sure you want to delete this employee?")) return;

    const result = await apiCall(`${API_BASE}/employees/${id}`, { method: 'DELETE' });
    if (result) {
        alert('Employee deleted successfully!');
        deleteIdInput.value = '';
        loadEmployeesBtn.click(); // Auto-refresh list
    }
});