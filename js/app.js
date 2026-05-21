document.addEventListener('DOMContentLoaded', () => {
  // --- STATE VARIABLES ---
  let currentView = 'dashboard';
  let roomFilter = 'all';
  let studentFilter = 'all';
  let feeFilter = 'all';
  let searchQuery = '';

  // --- UI ELEMENT SELECTORS ---
  const headerTitle = document.getElementById('header-title');
  const headerSubtitle = document.getElementById('header-subtitle');
  const sidebarItems = document.querySelectorAll('.sidebar-menu-item');
  const viewPanels = document.querySelectorAll('.view-panel');
  const globalSearch = document.getElementById('global-search');

  // Dashboard Stats
  const statTotalStudents = document.getElementById('stat-total-students');
  const statOccupancyRate = document.getElementById('stat-occupancy-rate');
  const statOccupancyPercent = document.getElementById('stat-occupancy-percent');
  const statCollectedFees = document.getElementById('stat-collected-fees');
  const statCollectedPercent = document.getElementById('stat-collected-percent');
  const statPendingFees = document.getElementById('stat-pending-fees');
  const statPendingCount = document.getElementById('stat-pending-count');
  const occupancyChart = document.getElementById('occupancy-chart');
  const activityLogContainer = document.getElementById('activity-log-container');
  const clearActivityBtn = document.getElementById('clear-activity-btn');

  // Rooms View
  const roomsGridContainer = document.getElementById('rooms-grid-container');
  const addRoomBtn = document.getElementById('add-room-btn');
  const roomFilterButtons = document.querySelectorAll('[data-room-filter]');

  // Students View
  const studentsTableBody = document.getElementById('students-table-body');
  const addStudentBtn = document.getElementById('add-student-btn');
  const studentFilterButtons = document.querySelectorAll('[data-student-filter]');
  const studentRoomSelect = document.getElementById('student-room-field');

  // Fees View
  const feesTableBody = document.getElementById('fees-table-body');
  const generateFeesBtn = document.getElementById('generate-fees-btn');
  const feeFilterButtons = document.querySelectorAll('[data-fee-filter]');

  // Settings
  const resetSystemBtn = document.getElementById('reset-system-btn');
  const settingsTimeVal = document.getElementById('settings-time-val');

  // Modals & Forms
  const modalRoom = document.getElementById('modal-room');
  const formRoom = document.getElementById('form-room');
  const roomIdField = document.getElementById('room-id-field');
  const roomNameField = document.getElementById('room-name-field');
  const roomTypeField = document.getElementById('room-type-field');
  const roomCapacityField = document.getElementById('room-capacity-field');
  const roomPriceField = document.getElementById('room-price-field');
  const roomModalTitle = document.getElementById('room-modal-title');

  const modalStudent = document.getElementById('modal-student');
  const formStudent = document.getElementById('form-student');
  const studentIdField = document.getElementById('student-id-field');
  const studentNameField = document.getElementById('student-name-field');
  const studentEmailField = document.getElementById('student-email-field');
  const studentPhoneField = document.getElementById('student-phone-field');
  const studentRoomField = document.getElementById('student-room-field');
  const studentDateField = document.getElementById('student-date-field');
  const studentModalTitle = document.getElementById('student-modal-title');

  const modalPayment = document.getElementById('modal-payment');
  const formPayment = document.getElementById('form-payment');
  const paymentFeeId = document.getElementById('payment-fee-id');
  const paymentStudentName = document.getElementById('payment-student-name');
  const paymentAmount = document.getElementById('payment-amount');
  const paymentDateField = document.getElementById('payment-date-field');

  // --- INITIALIZATION ---
  function init() {
    db.recalculateRooms();
    renderCurrentView();
    setupEventListeners();
    
    // Set default date fields to today's date
    const today = new Date().toISOString().split('T')[0];
    if (studentDateField) studentDateField.value = today;
    if (paymentDateField) paymentDateField.value = today;
    if (settingsTimeVal) settingsTimeVal.textContent = today;
  }

  // --- NAVIGATION CONTROLLER ---
  function setupEventListeners() {
    // View switching
    sidebarItems.forEach(item => {
      item.addEventListener('click', (e) => {
        e.preventDefault();
        const targetView = item.getAttribute('data-view');
        
        // Remove active class
        sidebarItems.forEach(i => i.classList.remove('active'));
        viewPanels.forEach(p => p.classList.remove('active'));
        
        // Add active class
        item.classList.add('active');
        const targetPanel = document.getElementById(`view-${targetView}`);
        if (targetPanel) targetPanel.classList.add('active');
        
        currentView = targetView;
        searchQuery = '';
        globalSearch.value = '';
        
        updateHeaderInfo(targetView);
        renderCurrentView();
      });
    });

    // Close Modals handler
    document.querySelectorAll('[data-close-modal]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        closeAllModals();
      });
    });

    // Outside modal click closure
    document.querySelectorAll('.modal').forEach(modal => {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) closeAllModals();
      });
    });

    // Global Search Keyup
    globalSearch.addEventListener('input', (e) => {
      searchQuery = e.target.value.toLowerCase();
      renderCurrentView();
    });

    // Room Filters
    roomFilterButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        roomFilterButtons.forEach(b => b.classList.remove('active-filter', 'btn-primary'));
        roomFilterButtons.forEach(b => b.classList.add('btn-secondary'));
        
        btn.classList.remove('btn-secondary');
        btn.classList.add('active-filter', 'btn-primary');
        roomFilter = btn.getAttribute('data-room-filter');
        renderRooms();
      });
    });

    // Student Filters
    studentFilterButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        studentFilterButtons.forEach(b => b.classList.remove('active-filter', 'btn-primary'));
        studentFilterButtons.forEach(b => b.classList.add('btn-secondary'));
        
        btn.classList.remove('btn-secondary');
        btn.classList.add('active-filter', 'btn-primary');
        studentFilter = btn.getAttribute('data-student-filter');
        renderStudents();
      });
    });

    // Fee Filters
    feeFilterButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        feeFilterButtons.forEach(b => b.classList.remove('active-filter', 'btn-primary'));
        feeFilterButtons.forEach(b => b.classList.add('btn-secondary'));
        
        btn.classList.remove('btn-secondary');
        btn.classList.add('active-filter', 'btn-primary');
        feeFilter = btn.getAttribute('data-fee-filter');
        renderFees();
      });
    });

    // Add triggers
    addRoomBtn.addEventListener('click', () => openRoomModal());
    addStudentBtn.addEventListener('click', () => openStudentModal());
    clearActivityBtn.addEventListener('click', () => {
      db.saveActivities([]);
      renderDashboard();
    });

    // Submit Forms
    formRoom.addEventListener('submit', handleRoomSubmit);
    formStudent.addEventListener('submit', handleStudentSubmit);
    formPayment.addEventListener('submit', handlePaymentSubmit);

    // Generate monthly invoices trigger
    generateFeesBtn.addEventListener('click', handleGenerateMonthlyFees);

    // Reset System trigger
    resetSystemBtn.addEventListener('click', () => {
      if (confirm('Are you sure you want to reset the database? All custom modifications will be lost.')) {
        localStorage.removeItem('hms_rooms');
        localStorage.removeItem('hms_students');
        localStorage.removeItem('hms_fees');
        localStorage.removeItem('hms_activities');
        db.recalculateRooms();
        db.addActivity('Database details reset to setup defaults.', 'info');
        renderCurrentView();
        alert('Database restore complete!');
      }
    });
  }

  function updateHeaderInfo(view) {
    const titles = {
      dashboard: { title: 'Dashboard Overview', sub: 'Welcome back, warden. Here is your hostel overview.' },
      rooms: { title: 'Room Directory', sub: 'Manage hostel accommodations, prices, and occupancy levels.' },
      students: { title: 'Student Directory', sub: 'Manage hosteller registrations, profiles, and assignments.' },
      fees: { title: 'Fee Ledger', sub: 'Track residential dues, record payments, and print invoices.' },
      settings: { title: 'Portal Settings', sub: 'Customize configuration settings, pricing values, and restore backups.' }
    };
    
    headerTitle.textContent = titles[view].title;
    headerSubtitle.textContent = titles[view].sub;
  }

  // --- RENDER CONTROLLERS ---
  function renderCurrentView() {
    if (currentView === 'dashboard') renderDashboard();
    else if (currentView === 'rooms') renderRooms();
    else if (currentView === 'students') renderStudents();
    else if (currentView === 'fees') renderFees();
  }

  // --- DASHBOARD RENDERER ---
  function renderDashboard() {
    const rooms = db.getRooms();
    const students = db.getStudents();
    const fees = db.getFees();
    const activities = db.getActivities();

    // Stats calculations
    const totalStudentsCount = students.length;
    statTotalStudents.textContent = totalStudentsCount;

    const totalBeds = rooms.reduce((acc, r) => acc + r.capacity, 0);
    const occupiedBeds = rooms.reduce((acc, r) => acc + r.occupied, 0);
    statOccupancyRate.textContent = `${occupiedBeds}/${totalBeds}`;
    const occupancyPercent = totalBeds > 0 ? Math.round((occupiedBeds / totalBeds) * 100) : 0;
    statOccupancyPercent.textContent = `${occupancyPercent}% occupancy rate`;

    const paidFees = fees.filter(f => f.status === 'Paid').reduce((acc, f) => acc + f.amount, 0);
    const unpaidFees = fees.filter(f => f.status === 'Unpaid').reduce((acc, f) => acc + f.amount, 0);
    const totalDues = paidFees + unpaidFees;
    
    statCollectedFees.textContent = `₹${paidFees.toLocaleString('en-IN')}`;
    const collectPercent = totalDues > 0 ? Math.round((paidFees / totalDues) * 100) : 0;
    statCollectedPercent.textContent = `${collectPercent}% collection rate`;

    statPendingFees.textContent = `₹${unpaidFees.toLocaleString('en-IN')}`;
    const unpaidStudentsCount = fees.filter(f => f.status === 'Unpaid').length;
    statPendingCount.textContent = `${unpaidStudentsCount} outstanding invoices`;

    // Render Mini Bar Chart
    occupancyChart.innerHTML = '';
    rooms.forEach(room => {
      const rate = room.capacity > 0 ? (room.occupied / room.capacity) * 100 : 0;
      
      const barWrapper = document.createElement('div');
      barWrapper.className = 'chart-bar-wrapper';
      
      const bar = document.createElement('div');
      bar.className = 'chart-bar';
      bar.style.height = `${Math.max(rate, 6)}%`; // Minimum 6% to show small indicator
      
      // Gradient adjustments based on occupancy
      if (room.occupied === 0) {
        bar.style.background = 'rgba(255,255,255,0.05)';
      }
      
      const tooltip = document.createElement('div');
      tooltip.className = 'chart-tooltip';
      tooltip.innerHTML = `<strong>${room.name}</strong><br>${room.occupied}/${room.capacity} beds (${Math.round(rate)}%)`;
      bar.appendChild(tooltip);

      const label = document.createElement('div');
      label.className = 'chart-label';
      label.textContent = room.name.replace('Room ', '');

      barWrapper.appendChild(bar);
      barWrapper.appendChild(label);
      occupancyChart.appendChild(barWrapper);
    });

    // Render Recent Activities
    activityLogContainer.innerHTML = '';
    if (activities.length === 0) {
      activityLogContainer.innerHTML = '<div style="text-align: center; color: var(--text-muted); font-size: 13px; padding: 20px 0;">No recent activity logs.</div>';
      return;
    }
    
    activities.forEach(act => {
      const item = document.createElement('div');
      item.className = 'activity-item';
      
      let iconColor = 'info';
      let iconSvg = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>`;
      
      if (act.type === 'success') {
        iconColor = 'success';
        iconSvg = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg>`;
      } else if (act.type === 'warning') {
        iconColor = 'warning';
        iconSvg = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>`;
      }

      item.innerHTML = `
        <div class="activity-icon-box ${iconColor}">
          ${iconSvg}
        </div>
        <div class="activity-details">
          <div class="activity-text">${act.text}</div>
          <div class="activity-time">${act.time}</div>
        </div>
      `;
      activityLogContainer.appendChild(item);
    });
  }

  // --- ROOMS VIEW RENDERER ---
  function renderRooms() {
    const rooms = db.getRooms();
    const students = db.getStudents();
    
    // Filter rooms
    let filteredRooms = rooms.filter(room => {
      if (roomFilter === 'available') return room.status === 'available' || room.status === 'empty';
      if (roomFilter === 'full') return room.status === 'full';
      if (roomFilter === 'empty') return room.status === 'empty';
      return true;
    });

    // Global Search Filter
    if (searchQuery) {
      filteredRooms = filteredRooms.filter(room => 
        room.name.toLowerCase().includes(searchQuery) ||
        room.type.toLowerCase().includes(searchQuery)
      );
    }

    roomsGridContainer.innerHTML = '';
    
    if (filteredRooms.length === 0) {
      roomsGridContainer.innerHTML = '<div style="grid-column: 1 / -1; text-align: center; color: var(--text-muted); padding: 40px;">No rooms found matching search/filter.</div>';
      return;
    }

    filteredRooms.forEach(room => {
      const card = document.createElement('div');
      card.className = 'room-card';

      // Badge calculations
      let badgeClass = 'badge-success';
      let badgeText = 'Empty';
      if (room.status === 'full') {
        badgeClass = 'badge-danger';
        badgeText = 'Full';
      } else if (room.status === 'available') {
        badgeClass = 'badge-warning';
        badgeText = 'Available';
      }

      // Bed Dots generator
      let bedDots = '';
      for (let i = 0; i < room.capacity; i++) {
        if (i < room.occupied) {
          bedDots += '<span class="bed-dot occupied"></span>';
        } else {
          bedDots += '<span class="bed-dot empty"></span>';
        }
      }

      // Find occupants name
      const roomOccupants = students.filter(s => s.roomId === room.id).map(s => s.name).join(', ') || 'None';

      card.innerHTML = `
        <div>
          <span class="badge ${badgeClass} room-badge">${badgeText}</span>
          <div class="room-name">${room.name}</div>
          <div class="room-type">${room.type} Room</div>
          
          <div class="room-details">
            <div class="room-detail-item">
              <span class="room-detail-label">Rent Cost</span>
              <span class="room-detail-value">₹${room.price.toLocaleString('en-IN')}/mo</span>
            </div>
            <div class="room-detail-item">
              <span class="room-detail-label">Beds Setup</span>
              <div class="beds-indicator-container">
                ${bedDots}
                <span style="font-size:11px; color:var(--text-muted); margin-left: 4px;">(${room.occupied}/${room.capacity})</span>
              </div>
            </div>
            <div class="room-detail-item" style="flex-direction: column; align-items: flex-start; gap: 4px; border-top: 1px solid rgba(255,255,255,0.03); padding-top: 8px;">
              <span class="room-detail-label">Current Occupants</span>
              <span class="room-detail-value" style="font-size: 12px; font-weight: 500; color: var(--text-muted); word-break: break-all;">${roomOccupants}</span>
            </div>
          </div>
        </div>
        
        <div class="room-actions">
          <button class="btn btn-secondary edit-room-btn-action" data-id="${room.id}">Edit Info</button>
          <button class="btn btn-danger delete-room-btn-action" data-id="${room.id}">Delete</button>
        </div>
      `;

      roomsGridContainer.appendChild(card);
    });

    // Bind item actions
    document.querySelectorAll('.edit-room-btn-action').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        openRoomModal(btn.getAttribute('data-id'));
      });
    });

    document.querySelectorAll('.delete-room-btn-action').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        handleDeleteRoom(btn.getAttribute('data-id'));
      });
    });
  }

  // --- STUDENTS VIEW RENDERER ---
  function renderStudents() {
    const students = db.getStudents();
    const rooms = db.getRooms();

    // Filters
    let filteredStudents = students.filter(student => {
      if (studentFilter === 'assigned') return !!student.roomId;
      if (studentFilter === 'unassigned') return !student.roomId;
      return true;
    });

    // Search query Filter
    if (searchQuery) {
      filteredStudents = filteredStudents.filter(student => 
        student.name.toLowerCase().includes(searchQuery) ||
        student.email.toLowerCase().includes(searchQuery) ||
        student.phone.toLowerCase().includes(searchQuery) ||
        (student.roomId && student.roomId.toLowerCase().includes(searchQuery))
      );
    }

    studentsTableBody.innerHTML = '';
    
    if (filteredStudents.length === 0) {
      studentsTableBody.innerHTML = '<tr><td colspan="6" style="text-align: center; color: var(--text-muted); padding: 40px;">No hostellers found.</td></tr>';
      return;
    }

    filteredStudents.forEach(student => {
      const room = rooms.find(r => r.id === student.roomId);
      const roomName = room ? room.name : `<span class="text-danger">Unassigned</span>`;
      
      const initials = student.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();

      const row = document.createElement('tr');
      row.innerHTML = `
        <td>
          <div style="display: flex; align-items: center; gap: 12px;">
            <div class="student-avatar ${student.avatarClass || 'avatar-1'}">${initials}</div>
            <div style="font-weight: 600;">${student.name}</div>
          </div>
        </td>
        <td>${student.email}</td>
        <td>${student.phone}</td>
        <td>${roomName}</td>
        <td>${student.joinDate}</td>
        <td style="text-align: right;">
          <div style="display: flex; gap: 8px; justify-content: flex-end;">
            <button class="btn btn-secondary edit-student-btn-action" data-id="${student.id}" style="padding: 6px 12px; font-size: 12px;">Edit</button>
            <button class="btn btn-danger check-out-btn-action" data-id="${student.id}" style="padding: 6px 12px; font-size: 12px;">Check-Out</button>
          </div>
        </td>
      `;

      studentsTableBody.appendChild(row);
    });

    // Bind actions
    document.querySelectorAll('.edit-student-btn-action').forEach(btn => {
      btn.addEventListener('click', () => openStudentModal(btn.getAttribute('data-id')));
    });

    document.querySelectorAll('.check-out-btn-action').forEach(btn => {
      btn.addEventListener('click', () => handleStudentCheckout(btn.getAttribute('data-id')));
    });
  }

  // --- FEES VIEW RENDERER ---
  function renderFees() {
    const fees = db.getFees();

    // Filters
    let filteredFees = fees.filter(fee => {
      if (feeFilter === 'Paid') return fee.status === 'Paid';
      if (feeFilter === 'Unpaid') return fee.status === 'Unpaid';
      return true;
    });

    // Search query Filter
    if (searchQuery) {
      filteredFees = filteredFees.filter(fee => 
        fee.studentName.toLowerCase().includes(searchQuery) ||
        fee.id.toLowerCase().includes(searchQuery)
      );
    }

    feesTableBody.innerHTML = '';

    if (filteredFees.length === 0) {
      feesTableBody.innerHTML = '<tr><td colspan="7" style="text-align: center; color: var(--text-muted); padding: 40px;">No billing records found.</td></tr>';
      return;
    }

    filteredFees.forEach(fee => {
      const badgeClass = fee.status === 'Paid' ? 'badge-success' : 'badge-danger';
      const paidDateDisplay = fee.paidDate ? fee.paidDate : `<span style="color:var(--text-muted); font-size:12px;">—</span>`;

      // Action buttons builder
      let actionButtons = '';
      if (fee.status === 'Unpaid') {
        actionButtons = `<button class="btn btn-primary collect-fee-btn-action" data-id="${fee.id}" style="padding: 6px 12px; font-size: 12px;">Collect Payment</button>`;
      } else {
        actionButtons = `<button class="btn btn-secondary print-receipt-btn-action" data-id="${fee.id}" style="padding: 6px 12px; font-size: 12px;">Receipt</button>`;
      }

      const row = document.createElement('tr');
      row.innerHTML = `
        <td style="font-family: monospace; font-weight: 600;">${fee.id}</td>
        <td style="font-weight:600;">${fee.studentName}</td>
        <td>₹${fee.amount.toLocaleString('en-IN')}</td>
        <td>${fee.dueDate}</td>
        <td><span class="badge ${badgeClass}">${fee.status}</span></td>
        <td>${paidDateDisplay}</td>
        <td style="text-align: right;">
          <div style="display: flex; gap: 8px; justify-content: flex-end;">
            ${actionButtons}
          </div>
        </td>
      `;

      feesTableBody.appendChild(row);
    });

    // Bind actions
    document.querySelectorAll('.collect-fee-btn-action').forEach(btn => {
      btn.addEventListener('click', () => openPaymentModal(btn.getAttribute('data-id')));
    });

    document.querySelectorAll('.print-receipt-btn-action').forEach(btn => {
      btn.addEventListener('click', () => handlePrintReceipt(btn.getAttribute('data-id')));
    });
  }

  // --- MODALS ACTIONS & CONTROLS ---
  function closeAllModals() {
    document.querySelectorAll('.modal').forEach(modal => modal.classList.remove('active'));
    formRoom.reset();
    formStudent.reset();
    formPayment.reset();
  }

  // Room Modal Open
  function openRoomModal(id = null) {
    if (id) {
      // Edit mode
      const rooms = db.getRooms();
      const room = rooms.find(r => r.id === id);
      if (!room) return;

      roomModalTitle.textContent = 'Edit Room Details';
      roomIdField.value = room.id;
      roomNameField.value = room.name;
      roomTypeField.value = room.type;
      roomCapacityField.value = room.capacity;
      roomPriceField.value = room.price;
    } else {
      // Add mode
      roomModalTitle.textContent = 'Create Room';
      roomIdField.value = '';
    }
    modalRoom.classList.add('active');
  }

  // Student Modal Open
  function openStudentModal(id = null) {
    // Populate available rooms dropdown
    const rooms = db.getRooms();
    studentRoomSelect.innerHTML = '<option value="">-- Select Available Room --</option>';
    
    rooms.forEach(r => {
      if (r.status !== 'full' || (id && db.getStudents().find(s => s.id === id)?.roomId === r.id)) {
        const availableBeds = r.capacity - r.occupied;
        studentRoomSelect.innerHTML += `<option value="${r.id}">${r.name} (${r.type} - ₹${r.price}/mo) - ${availableBeds} beds free</option>`;
      }
    });

    if (id) {
      // Edit mode
      const students = db.getStudents();
      const student = students.find(s => s.id === id);
      if (!student) return;

      studentModalTitle.textContent = 'Modify Student Details';
      studentIdField.value = student.id;
      studentNameField.value = student.name;
      studentEmailField.value = student.email;
      studentPhoneField.value = student.phone;
      studentRoomField.value = student.roomId || '';
      studentDateField.value = student.joinDate;
    } else {
      // Add mode
      studentModalTitle.textContent = 'Register New Student';
      studentIdField.value = '';
      studentDateField.value = new Date().toISOString().split('T')[0];
    }
    modalStudent.classList.add('active');
  }

  // Payment Modal Open
  function openPaymentModal(feeId) {
    const fees = db.getFees();
    const fee = fees.find(f => f.id === feeId);
    if (!fee) return;

    paymentFeeId.value = fee.id;
    paymentStudentName.value = fee.studentName;
    paymentAmount.value = `₹${fee.amount.toLocaleString('en-IN')}`;
    paymentDateField.value = new Date().toISOString().split('T')[0];
    modalPayment.classList.add('active');
  }

  // --- FORM SUBMIT HANDLERS ---
  function handleRoomSubmit(e) {
    e.preventDefault();
    const id = roomIdField.value;
    const rooms = db.getRooms();
    
    const roomData = {
      id: id || 'rm-' + Date.now(),
      name: roomNameField.value,
      type: roomTypeField.value,
      capacity: parseInt(roomCapacityField.value),
      price: parseInt(roomPriceField.value),
      occupied: id ? (rooms.find(r => r.id === id)?.occupied || 0) : 0,
      status: 'empty'
    };

    // Calculate initial status
    if (roomData.occupied === 0) roomData.status = 'empty';
    else if (roomData.occupied >= roomData.capacity) roomData.status = 'full';
    else roomData.status = 'available';

    if (id) {
      // Update room
      const index = rooms.findIndex(r => r.id === id);
      rooms[index] = roomData;
      db.saveRooms(rooms);
      db.addActivity(`Room <strong>${roomData.name}</strong> details updated.`, 'info');
    } else {
      // Insert room
      rooms.push(roomData);
      db.saveRooms(rooms);
      db.addActivity(`New room <strong>${roomData.name}</strong> added to system.`, 'success');
    }

    db.recalculateRooms();
    closeAllModals();
    renderCurrentView();
  }

  function handleStudentSubmit(e) {
    e.preventDefault();
    const id = studentIdField.value;
    const students = db.getStudents();
    const rooms = db.getRooms();
    const prevRoomId = id ? (students.find(s => s.id === id)?.roomId || '') : '';
    const newRoomId = studentRoomField.value;

    // Check capacity limit if assigned room changed
    if (newRoomId && newRoomId !== prevRoomId) {
      const targetRoom = rooms.find(r => r.id === newRoomId);
      if (targetRoom && targetRoom.occupied >= targetRoom.capacity) {
        alert('Error: The selected room has no available beds!');
        return;
      }
    }

    const avatars = ['avatar-1', 'avatar-2', 'avatar-3', 'avatar-4', 'avatar-5'];
    const randomAvatar = avatars[Math.floor(Math.random() * avatars.length)];

    const studentData = {
      id: id || 'st-' + Date.now(),
      name: studentNameField.value,
      email: studentEmailField.value,
      phone: studentPhoneField.value,
      roomId: newRoomId || null,
      joinDate: studentDateField.value,
      avatarClass: id ? (students.find(s => s.id === id)?.avatarClass || randomAvatar) : randomAvatar
    };

    if (id) {
      const index = students.findIndex(s => s.id === id);
      students[index] = studentData;
      db.saveStudents(students);
      db.addActivity(`Student <strong>${studentData.name}</strong> record updated.`, 'info');
    } else {
      students.push(studentData);
      db.saveStudents(students);
      db.addActivity(`Registered resident <strong>${studentData.name}</strong> successfully.`, 'success');
      
      // Auto-generate invoice if checked in and room assigned
      if (newRoomId) {
        const room = rooms.find(r => r.id === newRoomId);
        const fees = db.getFees();
        const newInvoice = {
          id: 'INV-' + Math.floor(100000 + Math.random() * 900000),
          studentId: studentData.id,
          studentName: studentData.name,
          amount: room ? room.price : 4000,
          dueDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 10 days due
          status: 'Unpaid',
          paidDate: ''
        };
        fees.push(newInvoice);
        db.saveFees(fees);
        db.addActivity(`First payment Invoice <strong>${newInvoice.id}</strong> issued to <strong>${studentData.name}</strong>.`, 'warning');
      }
    }

    db.recalculateRooms();
    closeAllModals();
    renderCurrentView();
  }

  function handlePaymentSubmit(e) {
    e.preventDefault();
    const feeId = paymentFeeId.value;
    const date = paymentDateField.value;
    const fees = db.getFees();
    const index = fees.findIndex(f => f.id === feeId);
    
    if (index !== -1) {
      fees[index].status = 'Paid';
      fees[index].paidDate = date;
      db.saveFees(fees);
      db.addActivity(`Invoice <strong>${feeId}</strong> payment verified for <strong>${fees[index].studentName}</strong>.`, 'success');
    }

    closeAllModals();
    renderCurrentView();
  }

  // Delete Room Action
  function handleDeleteRoom(roomId) {
    const students = db.getStudents();
    const hostellersInRoom = students.filter(s => s.roomId === roomId);

    if (hostellersInRoom.length > 0) {
      alert(`Cannot delete room. Student(s) [${hostellersInRoom.map(s => s.name).join(', ')}] are currently checked into this room.`);
      return;
    }

    if (confirm('Are you sure you want to delete this room setup?')) {
      const rooms = db.getRooms();
      const name = rooms.find(r => r.id === roomId)?.name || 'Room';
      const updatedRooms = rooms.filter(r => r.id !== roomId);
      db.saveRooms(updatedRooms);
      db.addActivity(`Room <strong>${name}</strong> deleted from registry.`, 'warning');
      renderRooms();
    }
  }

  // Check out Student Action
  function handleStudentCheckout(studentId) {
    const students = db.getStudents();
    const student = students.find(s => s.id === studentId);
    if (!student) return;

    if (confirm(`Check-out ${student.name}? This will unassign them from their room.`)) {
      student.roomId = null;
      db.saveStudents(students);
      db.recalculateRooms();
      db.addActivity(`Resident <strong>${student.name}</strong> checked out of the hostel.`, 'warning');
      renderStudents();
    }
  }

  // Monthly fees invoice generator
  function handleGenerateMonthlyFees() {
    const students = db.getStudents();
    const rooms = db.getRooms();
    const fees = db.getFees();
    
    const assignedStudents = students.filter(s => !!s.roomId);
    if (assignedStudents.length === 0) {
      alert('No students are currently checked into any rooms.');
      return;
    }

    let invoicesGenerated = 0;
    const currentMonth = new Date().toLocaleString('default', { month: 'long', year: 'numeric' });

    assignedStudents.forEach(st => {
      // Look up room details
      const room = rooms.find(r => r.id === st.roomId);
      if (!room) return;

      // Check if student has unpaid invoice generated recently (simple rule: skip duplicates)
      const hasUnpaid = fees.some(f => f.studentId === st.id && f.status === 'Unpaid');
      
      if (!hasUnpaid) {
        const newInvoice = {
          id: 'INV-' + Math.floor(100000 + Math.random() * 900000),
          studentId: st.id,
          studentName: st.name,
          amount: room.price,
          dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 7 days from now
          status: 'Unpaid',
          paidDate: ''
        };
        fees.push(newInvoice);
        invoicesGenerated++;
      }
    });

    if (invoicesGenerated > 0) {
      db.saveFees(fees);
      db.addActivity(`Successfully generated ${invoicesGenerated} billing invoices for ${currentMonth}.`, 'info');
      renderFees();
      alert(`Success! Generated ${invoicesGenerated} monthly rent invoices.`);
    } else {
      alert('All active residents already have invoices or pending billing balances.');
    }
  }

  // Print Invoice / Transaction Receipt Action
  function handlePrintReceipt(feeId) {
    const fees = db.getFees();
    const fee = fees.find(f => f.id === feeId);
    if (!fee) return;

    // Open a styled receipt popup window to show print layouts
    const printWindow = window.open('', '_blank', 'width=600,height=600');
    
    const html = `
      <html>
      <head>
        <title>Receipt - Invoice ${fee.id}</title>
        <style>
          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; color: #333; padding: 30px; line-height: 1.6; }
          .receipt-container { border: 1px solid #ddd; padding: 30px; border-radius: 8px; max-width: 500px; margin: 0 auto; box-shadow: 0 4px 12px rgba(0,0,0,0.05); }
          .header { text-align: center; border-bottom: 2px dashed #ddd; padding-bottom: 20px; margin-bottom: 20px; }
          .logo { font-size: 24px; font-weight: bold; color: #6366f1; text-transform: uppercase; margin-bottom: 5px; }
          .subtitle { font-size: 12px; color: #666; }
          .receipt-title { font-size: 18px; font-weight: bold; text-align: center; margin-bottom: 20px; text-transform: uppercase; letter-spacing: 1px; }
          .detail-row { display: flex; justify-content: space-between; margin-bottom: 12px; font-size: 14px; }
          .label { color: #666; }
          .value { font-weight: 600; }
          .amount-box { background-color: #f3f4f6; padding: 15px; border-radius: 6px; text-align: center; margin: 20px 0; border: 1px solid #e5e7eb; }
          .amount-val { font-size: 24px; font-weight: 800; color: #10b981; }
          .footer { text-align: center; margin-top: 30px; border-top: 1px solid #eee; padding-top: 20px; font-size: 11px; color: #999; }
          @media print {
            body { padding: 0; }
            .receipt-container { border: none; box-shadow: none; }
            .print-btn { display: none; }
          }
          .print-btn { display: block; width: 100%; text-align: center; padding: 10px; background-color: #6366f1; color: white; border: none; border-radius: 6px; font-weight: bold; cursor: pointer; margin-top: 20px; text-decoration: none; }
          .print-btn:hover { background-color: #4f46e5; }
        </style>
      </head>
      <body>
        <div class="receipt-container">
          <div class="header">
            <div class="logo">Aether Premium Hostel</div>
            <div class="subtitle">100 Wardens Street, Cyber City</div>
            <div class="subtitle">Phone: +91 12345 67890 | email: billing@aetherhostel.com</div>
          </div>
          
          <div class="receipt-title">Payment Receipt</div>
          
          <div class="detail-row">
            <span class="label">Invoice Reference:</span>
            <span class="value">${fee.id}</span>
          </div>
          <div class="detail-row">
            <span class="label">Student Name:</span>
            <span class="value">${fee.studentName}</span>
          </div>
          <div class="detail-row">
            <span class="label">Billing Cycle:</span>
            <span class="value">Monthly Rent Dues</span>
          </div>
          <div class="detail-row">
            <span class="label">Due Date:</span>
            <span class="value">${fee.dueDate}</span>
          </div>
          <div class="detail-row">
            <span class="label">Transaction Date:</span>
            <span class="value">${fee.paidDate || 'N/A'}</span>
          </div>
          <div class="detail-row">
            <span class="label">Status:</span>
            <span class="value" style="color: #10b981;">SUCCESSFULLY PAID</span>
          </div>
          
          <div class="amount-box">
            <div class="label" style="font-size: 12px; margin-bottom: 5px;">AMOUNT PAID</div>
            <div class="amount-val">₹${fee.amount.toLocaleString('en-IN')}</div>
          </div>
          
          <div class="footer">
            Thank you for your payment! Keep this copy for your records.<br>
            Computer generated invoice. No signature required.
          </div>
          
          <button class="print-btn" onclick="window.print()">Print Receipt</button>
        </div>
      </body>
      </html>
    `;
    
    printWindow.document.write(html);
    printWindow.document.close();
  }

  // --- RUN APP ---
  init();
});
