/**
 * WASTEWATER ISSUE REPORTING APP - Core Logic
 * Handles: Issue storage, retrieval, sorting, and status updates via localStorage
 */

class Issue {
  constructor(type, description, photo = null, location = null, reporter = 'Anonymous') {
    this.id = Date.now() + Math.random().toString(36).substr(2, 9);
    this.type = type; // 'pollution', 'leak', 'odor', 'blocked-drain'
    this.description = description;
    this.photo = photo; // Base64 string or null
    this.location = location || 'Not specified';
    this.reporter = reporter || 'Anonymous'; // Reporter name
    this.status = 'Reported'; // 'Reported', 'In Progress', 'Resolved'
    this.priority = this.calculatePriority(type);
    this.createdAt = new Date().toISOString();
  }

  calculatePriority(type) {
    const priorityMap = {
      pollution: 'High',
      leak: 'Medium',
      odor: 'Low',
      'blocked-drain': 'Low'
    };
    return priorityMap[type] || 'Low';
  }

  getPriorityNumber() {
    const priorityMap = { High: 1, Medium: 2, Low: 3 };
    return priorityMap[this.priority];
  }
}

/**
 * Storage Manager - All localStorage operations
 */
const Storage = {
  STORAGE_KEY: 'wastewater_issues',
  INIT_KEY: 'wastewater_initialized',

  // Initialize demo data on first run
  initializeDemoData() {
    if (localStorage.getItem(this.INIT_KEY)) return; // Already initialized
    
    const demoIssues = [
      {
        id: 'demo-1-' + Date.now(),
        type: 'pollution',
        description: 'Dark discoloration and unpleasant odor in Main Street storm drains. Appears to be sewage contamination.',
        photo: null,
        location: 'Main Street near City Hall',
        reporter: 'John Smith',
        status: 'In Progress',
        priority: 'High',
        createdAt: new Date(Date.now() - 2*24*60*60*1000).toISOString()
      },
      {
        id: 'demo-2-' + Date.now(),
        type: 'leak',
        description: 'Water actively leaking from underground pipe at Oak Park intersection. Road surface is wet and slippery.',
        photo: null,
        location: 'Oak Park & 5th Avenue',
        reporter: 'Maria Garcia',
        status: 'Reported',
        priority: 'Medium',
        createdAt: new Date(Date.now() - 12*60*60*1000).toISOString()
      },
      {
        id: 'demo-3-' + Date.now(),
        type: 'odor',
        description: 'Strong sewage smell emanating from manhole covers in residential area.',
        photo: null,
        location: 'Riverside Residential District',
        reporter: 'Ahmed Hassan',
        status: 'Resolved',
        priority: 'Low',
        createdAt: new Date(Date.now() - 5*24*60*60*1000).toISOString()
      },
      {
        id: 'demo-4-' + Date.now(),
        type: 'blocked-drain',
        description: 'Clogged drainage system causing water backup in parking lot after rain.',
        photo: null,
        location: 'Central Business District',
        reporter: 'Sarah Johnson',
        status: 'Reported',
        priority: 'Low',
        createdAt: new Date(Date.now() - 1*24*60*60*1000).toISOString()
      }
    ];
    
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(demoIssues));
    localStorage.setItem(this.INIT_KEY, 'true');
  },

  // Add new issue
  addIssue(issue) {
    const issues = this.getAllIssues();
    issues.push(issue);
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(issues));
    return issue;
  },

  // Get all issues
  getAllIssues() {
    const data = localStorage.getItem(this.STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  },

  // Get single issue by ID
  getIssueById(id) {
    const issues = this.getAllIssues();
    return issues.find(issue => issue.id === id);
  },

  // Update issue
  updateIssue(id, updates) {
    const issues = this.getAllIssues();
    const index = issues.findIndex(issue => issue.id === id);
    if (index !== -1) {
      issues[index] = { ...issues[index], ...updates };
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(issues));
      return issues[index];
    }
    return null;
  },

  // Delete issue
  deleteIssue(id) {
    const issues = this.getAllIssues();
    const filtered = issues.filter(issue => issue.id !== id);
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(filtered));
  },

  // Get issues sorted by priority (High → Medium → Low)
  getIssuesSortedByPriority() {
    const issues = this.getAllIssues();
    return issues.sort((a, b) => {
      const priorityA = { High: 1, Medium: 2, Low: 3 }[a.priority];
      const priorityB = { High: 1, Medium: 2, Low: 3 }[b.priority];
      return priorityA - priorityB;
    });
  },

  // Clear all data (for testing/reset)
  clearAll() {
    localStorage.removeItem(this.STORAGE_KEY);
  }
};

/**
 * UI Helper - Common UI operations
 */
const UI = {
  // Format date for display
  formatDate(isoString) {
    const date = new Date(isoString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  },

  // Get badge color based on priority
  getPriorityBadgeClass(priority) {
    const classMap = {
      High: 'badge bg-danger',
      Medium: 'badge bg-warning',
      Low: 'badge bg-success'
    };
    return classMap[priority] || 'badge bg-secondary';
  },

  // Get badge color based on status
  getStatusBadgeClass(status) {
    const classMap = {
      'Reported': 'badge bg-info',
      'In Progress': 'badge bg-primary',
      'Resolved': 'badge bg-success'
    };
    return classMap[status] || 'badge bg-secondary';
  },

  // Show toast notification
  showToast(message, type = 'success') {
    const toastHtml = `
      <div class="toast align-items-center text-white bg-${type === 'success' ? 'success' : 'danger'} border-0" role="alert">
        <div class="d-flex">
          <div class="toast-body">${message}</div>
          <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
        </div>
      </div>
    `;
    const toastContainer = document.getElementById('toast-container') || this.createToastContainer();
    toastContainer.insertAdjacentHTML('beforeend', toastHtml);
    const toastElements = toastContainer.querySelectorAll('.toast');
    const lastToast = toastElements[toastElements.length - 1];
    const toast = new bootstrap.Toast(lastToast);
    toast.show();
  },

  // Create toast container if it doesn't exist
  createToastContainer() {
    const container = document.createElement('div');
    container.id = 'toast-container';
    container.className = 'toast-container position-fixed bottom-0 end-0 p-3';
    document.body.appendChild(container);
    return container;
  }
};

// Initialize demo data on first run
document.addEventListener('DOMContentLoaded', () => {
  Storage.initializeDemoData();
});
