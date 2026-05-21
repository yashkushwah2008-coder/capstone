// Default Initial Data
const defaultRooms = [
  { id: '101', name: 'Room 101', type: 'AC', capacity: 2, occupied: 2, price: 6000, status: 'full' },
  { id: '102', name: 'Room 102', type: 'Non-AC', capacity: 3, occupied: 2, price: 4000, status: 'available' },
  { id: '103', name: 'Room 103', type: 'AC', capacity: 2, occupied: 1, price: 6000, status: 'available' },
  { id: '104', name: 'Room 104', type: 'Non-AC', capacity: 4, occupied: 0, price: 3500, status: 'empty' },
  { id: '201', name: 'Room 201', type: 'AC', capacity: 2, occupied: 1, price: 6500, status: 'available' },
  { id: '202', name: 'Room 202', type: 'Non-AC', capacity: 3, occupied: 3, price: 4200, status: 'full' },
  { id: '203', name: 'Room 203', type: 'AC', capacity: 2, occupied: 0, price: 6500, status: 'empty' }
];

const defaultStudents = [
  { id: 'st-101', name: 'Aarav Mehta', email: 'aarav.mehta@example.com', phone: '+91 98765 43210', roomId: '101', joinDate: '2026-01-15', avatarClass: 'avatar-1' },
  { id: 'st-102', name: 'Ananya Sharma', email: 'ananya.s@example.com', phone: '+91 91234 56789', roomId: '101', joinDate: '2026-02-10', avatarClass: 'avatar-2' },
  { id: 'st-103', name: 'Kabir Singhania', email: 'kabir.s@example.com', phone: '+91 99887 76655', roomId: '102', joinDate: '2026-03-01', avatarClass: 'avatar-3' },
  { id: 'st-104', name: 'Diya Patel', email: 'diya.p@example.com', phone: '+91 94455 66778', roomId: '102', joinDate: '2026-03-12', avatarClass: 'avatar-4' },
  { id: 'st-105', name: 'Rohan Deshmukh', email: 'rohan.d@example.com', phone: '+91 92233 44556', roomId: '103', joinDate: '2026-04-05', avatarClass: 'avatar-5' },
  { id: 'st-106', name: 'Isha Verma', email: 'isha.v@example.com', phone: '+91 95566 77889', roomId: '201', joinDate: '2026-04-18', avatarClass: 'avatar-1' },
  { id: 'st-107', name: 'Dev Bajwa', email: 'dev.bajwa@example.com', phone: '+91 98877 66554', roomId: '202', joinDate: '2026-04-20', avatarClass: 'avatar-2' },
  { id: 'st-108', name: 'Meera Nair', email: 'meera.nair@example.com', phone: '+91 91122 33445', roomId: '202', joinDate: '2026-05-02', avatarClass: 'avatar-3' },
  { id: 'st-109', name: 'Aditya Roy', email: 'aditya.r@example.com', phone: '+91 93344 55667', roomId: '202', joinDate: '2026-05-10', avatarClass: 'avatar-4' }
];

const defaultFees = [
  { id: 'fee-101', studentId: 'st-101', studentName: 'Aarav Mehta', amount: 6000, dueDate: '2026-05-05', status: 'Paid', paidDate: '2026-05-04' },
  { id: 'fee-102', studentId: 'st-102', studentName: 'Ananya Sharma', amount: 6000, dueDate: '2026-05-05', status: 'Paid', paidDate: '2026-05-05' },
  { id: 'fee-103', studentId: 'st-103', studentName: 'Kabir Singhania', amount: 4000, dueDate: '2026-05-05', status: 'Paid', paidDate: '2026-05-05' },
  { id: 'fee-104', studentId: 'st-104', studentName: 'Diya Patel', amount: 4000, dueDate: '2026-05-05', status: 'Unpaid', paidDate: '' },
  { id: 'fee-105', studentId: 'st-105', studentName: 'Rohan Deshmukh', amount: 6000, dueDate: '2026-05-05', status: 'Unpaid', paidDate: '' },
  { id: 'fee-106', studentId: 'st-106', studentName: 'Isha Verma', amount: 6500, dueDate: '2026-05-05', status: 'Paid', paidDate: '2026-05-03' },
  { id: 'fee-107', studentId: 'st-107', studentName: 'Dev Bajwa', amount: 4200, dueDate: '2026-05-05', status: 'Unpaid', paidDate: '' }
];

const defaultActivities = [
  { id: 'act-1', text: 'Student <strong>Meera Nair</strong> checked into Room <strong>202</strong>.', type: 'success', time: '1 day ago' },
  { id: 'act-2', text: 'Payment of <strong>₹6,500</strong> received from <strong>Isha Verma</strong>.', type: 'info', time: '2 days ago' },
  { id: 'act-3', text: 'Room <strong>203</strong> marked as maintenance completed.', type: 'success', time: '3 days ago' },
  { id: 'act-4', text: 'Payment reminder sent to student <strong>Diya Patel</strong>.', type: 'warning', time: '4 days ago' }
];

// Helper to initialize and retrieve local storage data
const db = {
  getRooms() {
    if (!localStorage.getItem('hms_rooms')) {
      localStorage.setItem('hms_rooms', JSON.stringify(defaultRooms));
    }
    return JSON.parse(localStorage.getItem('hms_rooms'));
  },
  
  saveRooms(rooms) {
    localStorage.setItem('hms_rooms', JSON.stringify(rooms));
  },
  
  getStudents() {
    if (!localStorage.getItem('hms_students')) {
      localStorage.setItem('hms_students', JSON.stringify(defaultStudents));
    }
    return JSON.parse(localStorage.getItem('hms_students'));
  },
  
  saveStudents(students) {
    localStorage.setItem('hms_students', JSON.stringify(students));
  },
  
  getFees() {
    if (!localStorage.getItem('hms_fees')) {
      localStorage.setItem('hms_fees', JSON.stringify(defaultFees));
    }
    return JSON.parse(localStorage.getItem('hms_fees'));
  },
  
  saveFees(fees) {
    localStorage.setItem('hms_fees', JSON.stringify(fees));
  },
  
  getActivities() {
    if (!localStorage.getItem('hms_activities')) {
      localStorage.setItem('hms_activities', JSON.stringify(defaultActivities));
    }
    return JSON.parse(localStorage.getItem('hms_activities'));
  },
  
  saveActivities(activities) {
    localStorage.setItem('hms_activities', JSON.stringify(activities));
  },

  addActivity(text, type = 'info') {
    const activities = this.getActivities();
    const newAct = {
      id: 'act-' + Date.now(),
      text,
      type,
      time: 'Just now'
    };
    activities.unshift(newAct);
    // Keep max 15 activities
    if (activities.length > 15) activities.pop();
    this.saveActivities(activities);
  },

  // Recalculate room occupancy and status based on students
  recalculateRooms() {
    const rooms = this.getRooms();
    const students = this.getStudents();
    
    rooms.forEach(room => {
      const roomStudents = students.filter(s => s.roomId === room.id);
      room.occupied = roomStudents.length;
      if (room.occupied === 0) {
        room.status = 'empty';
      } else if (room.occupied >= room.capacity) {
        room.status = 'full';
      } else {
        room.status = 'available';
      }
    });
    
    this.saveRooms(rooms);
  }
};
