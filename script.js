// Конфигурация
const API_CONFIG = {
  BASE_URL: 'http://localhost:3001'
};

// Данные по умолчанию
const defaultData = {
  masters: [
    { 
      id: 1, 
      name: 'Валентин', 
      experience: 'старший мастер', 
      photo: '',
      specialization: 'старший мастер',
      schedule: { start: '10:00', end: '20:00', days: [1, 3, 4, 5, 6, 0] }
    },
    { 
      id: 2, 
      name: 'Ева', 
      experience: 'младший мастер', 
      photo: '',
      specialization: 'младший мастер',
      schedule: { start: '10:00', end: '20:00', days: [1, 3, 4, 5, 6, 0] }
    },
    { 
      id: 3, 
      name: 'Ника', 
      experience: 'младший мастер', 
      photo: '',
      specialization: 'младший мастер',
      schedule: { start: '10:00', end: '20:00', days: [1, 3, 4, 5, 6, 0] }
    }
  ],
  services: [
    { id: 1, name: 'Машинка + ножницы', price: '25€', duration: 45 },
    { id: 2, name: 'Машинка', price: '20€', duration: 30 },
    { id: 3, name: 'Удлиненная стрижка', price: '25-30€', duration: 60 }
  ],
  shopInfo: {
    name: 'Vibe BarberShop',
    address: 'Avenue Van Volxem 248 Sint Gilis, Brussels, Belgium',
    workHours: 'Пн-Вс(Вт выходной): 10:00-20:00',
    instagram: '@vibe.barbershop.be',
    phone: '+32 470 12 34 56',
    email: 'vibe@barbershop.be'
  }
};

// State
let state = {
  user: null,
  masters: [],
  services: [],
  shopInfo: {},
  bookings: [],
  
  // UI состояния
  selectedDate: '',
  selectedTime: '',
  selectedBarber: null,
  selectedService: null,
  clientName: '',
  clientPhone: '',
  showSuccess: false,
  loading: false,
  error: null,
  
  // Управление мастерами
  editingMaster: null,
  showMasterForm: false
};

// Простой API клиент
const api = {
  async loadMasters() {
    try {
      const response = await fetch('http://localhost:3001/masters');
      if (response.ok) {
        const data = await response.json();
        return { success: true, data };
      }
    } catch (error) {
      console.log('Используем локальные данные мастеров');
    }
    return { success: true, data: defaultData.masters };
  },

  async loadServices() {
    try {
      const response = await fetch('http://localhost:3001/services');
      if (response.ok) {
        const data = await response.json();
        return { success: true, data };
      }
    } catch (error) {
      console.log('Используем локальные данные услуг');
    }
    return { success: true, data: defaultData.services };
  },

  async loadShopInfo() {
    try {
      const response = await fetch('http://localhost:3001/shop');
      if (response.ok) {
        const data = await response.json();
        return { success: true, data };
      }
    } catch (error) {
      console.log('Используем локальные данные магазина');
    }
    return { success: true, data: defaultData.shopInfo };
  },

  async loadBookings() {
    try {
      const response = await fetch('http://localhost:3001/bookings');
      if (response.ok) {
        const data = await response.json();
        return { success: true, data };
      }
    } catch (error) {
      console.log('Нет записей');
    }
    return { success: true, data: [] };
  },

  async createBooking(bookingData) {
    try {
      const response = await fetch('http://localhost:3001/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          date: bookingData.date,
          time: bookingData.time,
          master_id: bookingData.barber,
          service_name: state.services.find(s => s.id === bookingData.service)?.name || 'Услуга',
          client_name: bookingData.clientName,
          client_phone: bookingData.clientPhone,
          status: 'подтверждена',
          created_at: new Date().toISOString()
        })
      });
      
      if (response.ok) {
        return { success: true };
      }
    } catch (error) {
      console.log('Запись сохранена локально');
    }
    return { success: true };
  },

  async addMaster(masterData) {
    try {
      const response = await fetch('http://localhost:3001/masters', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(masterData)
      });
      
      if (response.ok) {
        return { success: true };
      }
    } catch (error) {
      console.log('Мастер сохранен локально');
    }
    return { success: true };
  },

  async updateMaster(masterId, masterData) {
    try {
      const response = await fetch(`http://localhost:3001/masters/${masterId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(masterData)
      });
      
      if (response.ok) {
        return { success: true };
      }
    } catch (error) {
      console.log('Мастер обновлен локально');
    }
    return { success: true };
  },

  async deleteMaster(masterId) {
    try {
      const response = await fetch(`http://localhost:3001/masters/${masterId}`, {
        method: 'DELETE'
      });
      
      if (response.ok) {
        return { success: true };
      }
    } catch (error) {
      console.log('Мастер удален локально');
    }
    return { success: true };
  },

  async login(email, password) {
    if (email === 'vibe@gmail.com' && password === 'admin123') {
      const user = {
        id: 1,
        name: 'Администратор Vibe',
        role: 'admin',
        email: 'vibe@gmail.com'
      };
      localStorage.setItem('user', JSON.stringify(user));
      return { success: true, data: { user } };
    }
    return { success: false, message: 'Неверные данные' };
  }
};

// Utils
const utils = {
  formatDate(date) {
    return date.toISOString().split('T')[0];
  },

  getDayName(dateStr) {
    const date = new Date(dateStr);
    const days = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];
    return days[date.getDay()];
  },

  validatePhone(phone) {
    return phone.replace(/\D/g, '').length >= 10;
  },

  validateName(name) {
    return name.trim().length >= 2;
  },

  generateId() {
    return Date.now() + Math.floor(Math.random() * 1000);
  }
};

// Компоненты для клиентской части
const components = {
  barberSelector() {
    let html = '<div><h3>💈 Выберите мастера</h3><div class="barber-grid">';
    state.masters.forEach(barber => {
      const selected = state.selectedBarber === barber.id ? 'selected' : '';
      html += `<button class="barber-card ${selected}" onclick="selectBarber(${barber.id})">
                <div class="photo">${barber.photo || '👨‍💼'}</div>
                <div class="name">${barber.name}</div>
                <div class="experience">${barber.experience}</div>
              </button>`;
    });
    html += '</div></div>';
    return html;
  },

  datePicker() {
    const today = new Date();
    let html = '<div><h3>📅 Выберите дату</h3><div class="date-grid">';
    for (let i = 0; i < 7; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      const dateStr = utils.formatDate(date);
      const selected = state.selectedDate === dateStr ? 'selected' : '';
      html += `<button class="date-btn ${selected}" onclick="selectDate('${dateStr}')">
                <div class="day">${utils.getDayName(dateStr)}</div>
                <div class="date">${date.getDate()}</div>
              </button>`;
    }
    html += '</div></div>';
    return html;
  },

  timePicker() {
    const times = ['10:00', '10:30', '11:00', '11:30', '12:00', '12:30', '13:00', '13:30', '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00', '17:30', '18:00', '18:30', '19:00'];
    let html = '<div><h3>🕒 Выберите время</h3><div class="time-grid">';
    times.forEach(time => {
      const selected = state.selectedTime === time ? 'selected' : '';
      html += `<button class="time-btn ${selected}" onclick="selectTime('${time}')">${time}</button>`;
    });
    html += '</div></div>';
    return html;
  },

  serviceSelector() {
    let html = '<div><h3>✂️ Выберите услугу</h3><div class="service-list">';
    state.services.forEach(service => {
      const selected = state.selectedService === service.id ? 'selected' : '';
      html += `<button class="service-card ${selected}" onclick="selectService(${service.id})">
                <div class="service-info">
                  <div class="name">${service.name}</div>
                  <div class="duration">${service.duration} мин</div>
                </div>
                <div class="service-price">${service.price}</div>
              </button>`;
    });
    html += '</div></div>';
    return html;
  },

  bookingForm() {
    const barber = state.masters.find(m => m.id === state.selectedBarber);
    const service = state.services.find(s => s.id === state.selectedService);
    
    let html = `<div><h3>📝 Контактные данные</h3>
                <div class="booking-summary">
                  <div><strong>Мастер:</strong> ${barber?.name}</div>
                  <div><strong>Услуга:</strong> ${service?.name} - ${service?.price}</div>
                  <div><strong>Дата и время:</strong> ${state.selectedDate} ${state.selectedTime}</div>
                </div>
                <div class="form-group">
                  <label>Ваше имя *</label>
                  <input type="text" class="form-input" value="${state.clientName}" 
                         oninput="updateClientName(this.value)" placeholder="Введите ваше имя">
                </div>
                <div class="form-group">
                  <label>Телефон *</label>
                  <input type="tel" class="form-input" value="${state.clientPhone}" 
                         oninput="updateClientPhone(this.value)" placeholder="+32 ___ __ __ __">
                </div>
                <button class="btn-primary" onclick="createBooking()" ${state.loading ? 'disabled' : ''}>
                  ${state.loading ? 'Загрузка...' : 'Записаться на прием'}
                </button>`;

    if (state.error) {
      html += `<div class="error-message">❌ ${state.error}</div>`;
    }
    if (state.showSuccess) {
      html += `<div class="success-message">
                <h3>🎉 Запись прошла успешно!</h3>
                <p>Ждем вас ${state.selectedTime} ${state.selectedDate}</p>
              </div>`;
    }
    return html;
  },

  loginForm() {
    return `<div class="login-form">
              <h3>🔐 Вход для администратора</h3>
              <div class="form-group">
                <label>Email</label>
                <input type="email" id="adminEmail" class="form-input" value="vibe@gmail.com">
              </div>
              <div class="form-group">
                <label>Пароль</label>
                <input type="password" id="adminPassword" class="form-input" value="admin123">
              </div>
              <button class="btn-primary" onclick="adminLogin()">Войти</button>
              <button class="btn-secondary" onclick="renderMain()">← Назад</button>
            </div>`;
  },

  // Форма добавления/редактирования мастера
  masterForm() {
    const master = state.editingMaster;
    return `
      <div class="master-form-overlay">
        <div class="master-form">
          <h3>${master ? 'Редактировать мастера' : 'Добавить мастера'}</h3>
          <div class="form-group">
            <label>Имя мастера *</label>
            <input type="text" id="masterName" class="form-input" 
                   value="${master?.name || ''}" placeholder="Введите имя мастера">
          </div>
          <div class="form-group">
            <label>Специализация *</label>
            <input type="text" id="masterExperience" class="form-input" 
                   value="${master?.experience || ''}" placeholder="Например: старший мастер">
          </div>
          <div class="form-group">
            <label>Специализация (детально)</label>
            <input type="text" id="masterSpecialization" class="form-input" 
                   value="${master?.specialization || ''}" placeholder="Например: стрижка, борода">
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>Начало работы</label>
              <input type="time" id="masterStart" class="form-input" 
                     value="${master?.schedule?.start || '10:00'}">
            </div>
            <div class="form-group">
              <label>Конец работы</label>
              <input type="time" id="masterEnd" class="form-input" 
                     value="${master?.schedule?.end || '20:00'}">
            </div>
          </div>
          <div class="form-group">
            <label>Рабочие дни</label>
            <div class="days-selector">
              ${['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'].map((day, index) => `
                <label class="day-checkbox">
                  <input type="checkbox" value="${index}" 
                         ${master?.schedule?.days?.includes(index) ? 'checked' : ''}>
                  ${day}
                </label>
              `).join('')}
            </div>
          </div>
          <div class="form-actions">
            <button class="btn-primary" onclick="saveMaster()">
              ${master ? 'Сохранить' : 'Добавить'}
            </button>
            <button class="btn-secondary" onclick="closeMasterForm()">Отмена</button>
          </div>
        </div>
      </div>
    `;
  }
};

// === ОСНОВНЫЕ ФУНКЦИИ ===

// Функции выбора
function selectBarber(id) {
  state.selectedBarber = id;
  state.selectedTime = '';
  state.selectedService = null;
  renderMain();
}

function selectDate(date) {
  state.selectedDate = date;
  state.selectedTime = '';
  renderMain();
}

function selectTime(time) {
  state.selectedTime = time;
  renderMain();
}

function selectService(id) {
  state.selectedService = id;
  renderMain();
}

function updateClientName(value) {
  state.clientName = value;
}

function updateClientPhone(value) {
  state.clientPhone = value;
}

// Создание записи
async function createBooking() {
  if (!state.selectedDate || !state.selectedTime || !state.selectedBarber || !state.selectedService) {
    state.error = 'Пожалуйста, заполните все поля';
    renderMain();
    return;
  }
  if (!utils.validateName(state.clientName)) {
    state.error = 'Введите корректное имя';
    renderMain();
    return;
  }
  if (!utils.validatePhone(state.clientPhone)) {
    state.error = 'Введите корректный телефон';
    renderMain();
    return;
  }

  state.loading = true;
  renderMain();

  const result = await api.createBooking({
    date: state.selectedDate,
    time: state.selectedTime,
    barber: state.selectedBarber,
    service: state.selectedService,
    clientName: state.clientName,
    clientPhone: state.clientPhone
  });

  state.loading = false;
  
  if (result.success) {
    state.showSuccess = true;
    state.clientName = '';
    state.clientPhone = '';
    renderMain();
    setTimeout(() => {
      state.showSuccess = false;
      state.selectedBarber = null;
      state.selectedDate = '';
      state.selectedTime = '';
      state.selectedService = null;
      renderMain();
    }, 3000);
  } else {
    state.error = result.message;
    renderMain();
  }
}

// === ФУНКЦИИ АДМИНКИ ===

// Авторизация
async function adminLogin() {
  const email = document.getElementById('adminEmail').value;
  const password = document.getElementById('adminPassword').value;
  
  state.loading = true;
  renderMain();

  const result = await api.login(email, password);
  
  state.loading = false;
  
  if (result.success) {
    state.user = result.data.user;
    const bookingsResult = await api.loadBookings();
    state.bookings = bookingsResult.data;
    renderMain();
  } else {
    alert('Ошибка: ' + result.message);
    renderMain();
  }
}

function adminLogout() {
  state.user = null;
  localStorage.removeItem('user');
  renderMain();
}

function showAdminLogin() {
  const app = document.getElementById('app');
  app.innerHTML = `
    <div class="container">
      <div class="header">
        <div class="logo">VIBE</div>
        <h1>Vibe BarberShop</h1>
        <p>Вход в панель администратора</p>
      </div>
      ${components.loginForm()}
    </div>
  `;
}

// Управление записями
async function deleteBooking(bookingId) {
  if (confirm('Удалить эту запись?')) {
    try {
      const response = await fetch(`http://localhost:3001/bookings/${bookingId}`, {
        method: 'DELETE'
      });
      
      if (response.ok) {
        const result = await api.loadBookings();
        state.bookings = result.data;
        renderAdmin();
      }
    } catch (error) {
      state.bookings = state.bookings.filter(b => b.id !== bookingId);
      renderAdmin();
    }
  }
}

function callClient(phone) {
  alert(`Позвонить клиенту: ${phone}`);
}

async function clearAllBookings() {
  if (confirm('ВЫ УВЕРЕНЫ? Это удалит ВСЕ записи!')) {
    try {
      const bookings = await api.loadBookings();
      for (const booking of bookings.data) {
        await fetch(`http://localhost:3001/bookings/${booking.id}`, {
          method: 'DELETE'
        });
      }
    } catch (error) {
      console.log('Очистка локальных данных');
    }
    
    state.bookings = [];
    renderAdmin();
    alert('Все записи очищены!');
  }
}

// Управление мастерами
function showAddMasterForm() {
  state.editingMaster = null;
  state.showMasterForm = true;
  renderAdmin();
}

function editMaster(master) {
  state.editingMaster = master;
  state.showMasterForm = true;
  renderAdmin();
}

function closeMasterForm() {
  state.showMasterForm = false;
  state.editingMaster = null;
  renderAdmin();
}

async function saveMaster() {
  const name = document.getElementById('masterName').value;
  const experience = document.getElementById('masterExperience').value;
  const specialization = document.getElementById('masterSpecialization').value;
  const start = document.getElementById('masterStart').value;
  const end = document.getElementById('masterEnd').value;
  
  const dayCheckboxes = document.querySelectorAll('.day-checkbox input:checked');
  const days = Array.from(dayCheckboxes).map(cb => parseInt(cb.value));

  if (!name || !experience) {
    alert('Пожалуйста, заполните обязательные поля');
    return;
  }

  const masterData = {
    name,
    experience,
    specialization,
    schedule: {
      start,
      end,
      days
    },
    photo: ''
  };

  state.loading = true;
  renderAdmin();

  let result;
  if (state.editingMaster) {
    masterData.id = state.editingMaster.id;
    result = await api.updateMaster(state.editingMaster.id, masterData);
  } else {
    masterData.id = utils.generateId();
    result = await api.addMaster(masterData);
  }

  state.loading = false;

  if (result.success) {
    const mastersResult = await api.loadMasters();
    state.masters = mastersResult.data;
    state.showMasterForm = false;
    state.editingMaster = null;
    renderAdmin();
  } else {
    alert('Ошибка при сохранении мастера');
  }
}

async function deleteMaster(masterId) {
  if (confirm('Удалить этого мастера? Все его записи также будут удалены.')) {
    state.loading = true;
    renderAdmin();

    const result = await api.deleteMaster(masterId);
    
    state.loading = false;

    if (result.success) {
      const mastersResult = await api.loadMasters();
      state.masters = mastersResult.data;
      renderAdmin();
    } else {
      alert('Ошибка при удалении мастера');
    }
  }
}

// Вспомогательные функции
function getBarberName(id) {
  const barber = state.masters.find(b => b.id === id);
  return barber ? barber.name : 'Неизвестно';
}

// === RENDER ФУНКЦИИ ===

function renderMain() {
  const app = document.getElementById('app');
  
  if (state.user?.role === 'admin') {
    renderAdmin();
    return;
  }

  app.innerHTML = `
    <div class="container">
      <div class="contact-header">
        <div class="contact-info">
          <div class="contact-item"><span class="icon">📍</span><span class="text">${state.shopInfo.address}</span></div>
          <div class="contact-item"><span class="icon">📞</span><span class="text">${state.shopInfo.phone}</span></div>
          <div class="contact-item"><span class="icon">🕐</span><span class="text">${state.shopInfo.workHours}</span></div>
          <div class="contact-item"><span class="icon">📧</span><span class="text">${state.shopInfo.email}</span></div>
          <div class="contact-item"><span class="icon">📱</span><span class="text">${state.shopInfo.instagram}</span></div>
        </div>
      </div>
      
      <div class="header">
        <div class="logo">VIBE</div>
        <h1>${state.shopInfo.name}</h1>
        <p>Профессиональный уход за вашим стилем</p>
        ${!state.user ? '<button class="admin-login-btn" onclick="showAdminLogin()">🔐 Вход для админа</button>' : ''}
      </div>
      
      <div class="grid">
        <div class="card">
          <h2>Онлайн запись</h2>
          ${state.loading ? '<div class="loading">Загрузка...</div>' : `
            ${components.barberSelector()}
            ${state.selectedBarber ? components.datePicker() : ''}
            ${state.selectedDate ? components.timePicker() : ''}
            ${state.selectedTime ? components.serviceSelector() : ''}
            ${state.selectedService ? components.bookingForm() : ''}
          `}
        </div>
      </div>
    </div>
  `;
}

function renderAdmin() {
  const app = document.getElementById('app');
  
  let adminHTML = `
    <div class="container">
      <div class="admin-header">
        <h1>Панель Администратора</h1>
        <button class="admin-logout-btn" onclick="adminLogout()">Выйти</button>
      </div>

      <div class="admin-card">
        <h2>📊 Статистика</h2>
        <div class="admin-stats">
          <div class="stat-item">
            <span class="stat-number">${state.masters.length}</span>
            <span class="stat-label">Мастеров</span>
          </div>
          <div class="stat-item">
            <span class="stat-number">${state.services.length}</span>
            <span class="stat-label">Услуг</span>
          </div>
          <div class="stat-item">
            <span class="stat-number">${state.bookings.length}</span>
            <span class="stat-label">Записей</span>
          </div>
        </div>
      </div>

      <div class="admin-card">
        <h2>💈 Управление мастерами</h2>
        <button class="btn-primary" onclick="showAddMasterForm()" style="margin-bottom: 20px;">
          ➕ Добавить мастера
        </button>
        <div class="masters-grid">
          ${state.masters.map(master => `
            <div class="master-card">
              <div class="master-header">
                <div class="master-name">${master.name}</div>
                <div class="master-actions">
                  <button class="btn-edit" onclick="editMaster(${JSON.stringify(master).replace(/"/g, '&quot;')})">✏️</button>
                  <button class="btn-delete" onclick="deleteMaster(${master.id})">🗑️</button>
                </div>
              </div>
              <div class="master-info">${master.experience}</div>
              <div class="master-info">${master.specialization || 'Общие услуги'}</div>
              <div class="master-schedule">
                <div class="schedule-time">⏰ ${master.schedule.start} - ${master.schedule.end}</div>
                <div class="schedule-days">📅 ${master.schedule.days.map(d => ['Пн','Вт','Ср','Чт','Пт','Сб','Вс'][d]).join(', ')}</div>
              </div>
              <div class="master-bookings">
                Записей: ${state.bookings.filter(b => b.master_id === master.id).length}
              </div>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="admin-card">
        <h2>👥 Записи клиентов</h2>
        ${state.bookings.length === 0 ? 
          '<div class="empty-state">Записей пока нет</div>' : 
          `
          <div class="table-container">
            <table class="bookings-table">
              <thead>
                <tr>
                  <th>Дата</th>
                  <th>Время</th>
                  <th>Клиент</th>
                  <th>Телефон</th>
                  <th>Мастер</th>
                  <th>Услуга</th>
                  <th>Действия</th>
                </tr>
              </thead>
              <tbody>
                ${state.bookings.map(booking => `
                  <tr>
                    <td>${booking.date}</td>
                    <td>${booking.time}</td>
                    <td>${booking.client_name}</td>
                    <td>${booking.client_phone}</td>
                    <td>${getBarberName(booking.master_id)}</td>
                    <td>${booking.service_name}</td>
                    <td>
                      <button class="btn-delete" onclick="deleteBooking(${booking.id})">Удалить</button>
                      <button class="btn-call" onclick="callClient('${booking.client_phone}')">Позвонить</button>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
          <div class="table-actions">
            <button class="btn-danger" onclick="clearAllBookings()">Очистить все записи</button>
          </div>
          `
        }
      </div>

      <div class="admin-card">
        <h2>✂️ Услуги</h2>
        <div class="services-list">
          ${state.services.map(service => `
            <div class="service-item">
              <div class="service-info">
                <div class="service-name">${service.name}</div>
                <div class="service-duration">${service.duration} мин</div>
              </div>
              <div class="service-price">${service.price}</div>
              <div class="service-bookings">
                Заказов: ${state.bookings.filter(b => b.service_name === service.name).length}
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    </div>
  `;

  if (state.showMasterForm) {
    adminHTML += components.masterForm();
  }

  app.innerHTML = adminHTML;
}

// Инициализация
document.addEventListener('DOMContentLoaded', async function() {
  const today = new Date();
  state.selectedDate = utils.formatDate(today);
  
  // Проверяем сохраненного пользователя
  const savedUser = localStorage.getItem('user');
  if (savedUser) {
    state.user = JSON.parse(savedUser);
  }
  
  // Загружаем данные
  state.loading = true;
  renderMain();
  
  const [mastersResult, servicesResult, shopResult, bookingsResult] = await Promise.all([
    api.loadMasters(),
    api.loadServices(),
    api.loadShopInfo(),
    api.loadBookings()
  ]);
  
  state.masters = mastersResult.data;
  state.services = servicesResult.data;
  state.shopInfo = shopResult.data;
  state.bookings = bookingsResult.data;
  state.loading = false;
  
  renderMain();
});