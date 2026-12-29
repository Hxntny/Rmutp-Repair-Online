// การทำงานของระบบแจ้งซ่อม
const STORAGE_KEY = 'rmutp_onsite_tickets_v1';
let uploadedImageDataUrl = null;

// ข้อมูลตัวอย่าง 2 รายการ
const DEFAULT_TICKETS = [
    {
        id: 'ROS-2569-1001',
        requesterName: 'ผศ.ดร.สมเกียรติ พัฒนากูล',
        userId: 'EMP-0412',
        faculty: 'คณะวิศวกรรมศาสตร์',
        phone: '089-111-2233',
        email: 'somkiat.p@rmutp.ac.th',
        building: 'อาคารคณะวิศวกรรมศาสตร์',
        floor: 'ชั้น 3',
        room: 'ห้อง 305',
        landmark: 'โต๊ะอาจารย์หน้าห้อง',
        serviceType: 'โสตทัศนูปกรณ์/โปรเจกเตอร์',
        urgency: 'ด่วน',
        assetId: '7440-003-0112/65',
        subject: 'เครื่องโปรเจกเตอร์ภาพไม่ขึ้น (No Signal)',
        description: 'ต่อสาย HDMI จากโน้ตบุ๊กแล้วหน้าจอโปรเจกเตอร์ขึ้นคำว่า No Signal ลองเปลี่ยนสายแล้วไม่หาย มีคาบสอนเวลา 13:00 น.',
        preferredDate: '2026-12-29',
        preferredTime: '08:30 - 12:00 น. (ช่วงเช้า)',
        status: 'กำลังดำเนินการ',
        createdAt: '29/12/2569 09:15',
        image: null
    },
    {
        id: 'ROS-2569-1002',
        requesterName: 'น.ส.กนกวรรณ สุขใจ',
        userId: '66051020045',
        faculty: 'คณะวิทยาศาสตร์และเทคโนโลยี',
        phone: '082-987-6543',
        email: 'kanokwan.s@rmutp.ac.th',
        building: 'อาคารสำนักวิทยบริการฯ (หอสมุด)',
        floor: 'ชั้น 2',
        room: 'โซนสืบค้นข้อมูล',
        landmark: 'เครื่องที่ 4 ริมหน้าต่าง',
        serviceType: 'เครือข่าย/Wi-Fi',
        urgency: 'ปกติ',
        assetId: '',
        subject: 'เครื่องคอมพิวเตอร์เชื่อมต่ออินเทอร์เน็ตไม่ได้',
        description: 'ขึ้นเครื่องหมายตกใจที่ไอคอนเครือข่าย LAN และไม่สามารถเข้าใช้งานเว็บไซต์มหาวิทยาลัยได้',
        preferredDate: '2026-12-28',
        preferredTime: '13:00 - 16:30 น. (ช่วงบ่าย)',
        status: 'เสร็จสิ้น',
        createdAt: '28/12/2569 10:40',
        image: null
    }
];

// ส่วนจัดการข้อมูลคำร้อง
let ticketCache = null;
// อ่านรายการคำร้องที่บันทึกไว้
function getTickets() {
    if (ticketCache) return ticketCache;
    try { ticketCache = JSON.parse(localStorage.getItem(STORAGE_KEY)); } catch (e) {}
    if (!ticketCache) ticketCache = [...DEFAULT_TICKETS];
    return ticketCache;
}

// บันทึกรายการคำร้องลงเบราว์เซอร์
function saveTickets(tickets) {
    ticketCache = tickets;
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(tickets)); } catch (e) {}
}

// ทำงานเมื่อเปิดหน้าเว็บ
document.addEventListener('DOMContentLoaded', () => {
    updateBadgeCount();
    if (document.getElementById('historyBody')) renderHistory();
    // หน้าติดตามสถานะ
    if (document.getElementById('ticketsTableBody')) renderTickets();
    // หน้าฟอร์ม (ยื่นคำร้อง และ ระบบเครือข่าย)
    const form = document.getElementById('onsiteForm');
    if (!form) return;
    document.getElementById('preferredDate').value = new Date().toISOString().split('T')[0];
    if (location.hash === '#computer') document.getElementById('serviceType').options[1].selected = true;
    form.addEventListener('submit', handleFormSubmit);
});

// Switch Navigation Tabs
// สลับหน้าตามเมนูที่กด
function switchTab(tabName) {
    const pages = { home: 'index.html', form: 'request.html', track: 'track.html', guide: 'guide.html', history: 'history.html' };
    location.href = pages[tabName];
}

// Home menu cards: [icon, colors, title, note, target, service type]
// สร้างการ์ดเมนูหน้าแรก
function homeCards(list) {
    return list.map(([icon, color, title, note, target, type]) => `<button type="button" onclick="openMenu('${target}','${type || ''}')" class="flex flex-col items-center text-center bg-white rounded-2xl border border-slate-200 shadow-sm px-3 pt-7 pb-4 hover:border-rmutp-600 hover:shadow-md transition"><span class="w-20 h-20 rounded-3xl flex items-center justify-center text-3xl mb-3 ${color}"><i class="fa-solid fa-${icon}"></i></span><span class="font-heading text-base">${title}</span><span class="text-xs text-slate-500">${note}</span></button>`).join('');
}
// ทำงานเมื่อกดการ์ด
function openMenu(target, type) {
    if (!target) { showToast('ระบบสมาชิกยังไม่เปิดให้ใช้งาน', 'info'); return; }
    if (type === 'เครือข่าย/Wi-Fi') location.href = 'network.html';
    else if (type) location.href = 'request.html#computer';
    else switchTab(target);
}
if (document.getElementById('home-a')) document.getElementById('home-a').innerHTML = homeCards([
    ['screwdriver-wrench', 'bg-blue-100 text-blue-600', 'ซ่อมตามหน่วยงาน', '(เจ้าหน้าที่เข้าซ่อมถึงที่)', 'form'],
    ['laptop-medical', 'bg-indigo-100 text-indigo-600', 'ซ่อมคอมพิวเตอร์', '(คอมพิวเตอร์และอุปกรณ์ไอที)', 'form', 'ซ่อมคอมพิวเตอร์/อุปกรณ์ไอที'],
    ['network-wired', 'bg-cyan-100 text-cyan-700', 'ระบบเครือข่ายอินเทอร์เน็ต', '(LAN, Wi-Fi)', 'form', 'เครือข่าย/Wi-Fi'],
    ['magnifying-glass-chart', 'bg-orange-100 text-orange-700', 'ตรวจสอบสถานะงาน', '', 'track']
]);
if (document.getElementById('home-b')) document.getElementById('home-b').innerHTML = homeCards([
    ['clock-rotate-left', 'bg-violet-100 text-violet-600', 'ประวัติการแจ้งซ่อม', '', 'history'],
    ['right-to-bracket', 'bg-green-100 text-green-700', 'ลงชื่อเข้าใช้งาน', '', ''],
    ['user-plus', 'bg-blue-100 text-blue-600', 'ลงทะเบียนสมาชิก', '', ''],
    ['book-open', 'bg-slate-200 text-slate-600', 'คู่มือการใช้งาน', '', 'guide']
]);

// Image Upload Preview
// แสดงตัวอย่างรูปที่แนบ
function previewImage(event) {
    const file = event.target.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
        showToast('กรุณาเลือกไฟล์รูปภาพเท่านั้น (JPG, PNG)', 'error');
        return;
    }
    const reader = new FileReader();
    reader.onload = function(e) {
        uploadedImageDataUrl = e.target.result;
        document.getElementById('image-preview').src = uploadedImageDataUrl;
        document.getElementById('image-filename').textContent = file.name;
        document.getElementById('upload-placeholder').classList.add('hidden');
        document.getElementById('image-preview-container').classList.remove('hidden');
    };
    reader.readAsDataURL(file);
}

// ลบรูปที่แนบ
function removeImage(event) {
    event.stopPropagation();
    uploadedImageDataUrl = null;
    document.getElementById('imageInput').value = '';
    document.getElementById('upload-placeholder').classList.remove('hidden');
    document.getElementById('image-preview-container').classList.add('hidden');
}

// Reset Form
// ล้างแบบฟอร์ม
function resetForm() {
    document.getElementById('onsiteForm').reset();
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('preferredDate').value = today;
    uploadedImageDataUrl = null;
    document.getElementById('upload-placeholder').classList.remove('hidden');
    document.getElementById('image-preview-container').classList.add('hidden');
    showToast('ล้างข้อมูลในแบบฟอร์มเรียบร้อยแล้ว', 'info');
}

// Handle Form Submission
// ตรวจข้อมูล สร้างเลขคำร้อง แล้วบันทึก
function handleFormSubmit(e) {
    e.preventDefault();

    const requiredFields = [
        { id: 'requesterName', label: 'ชื่อ-นามสกุล' },
        { id: 'userId', label: 'รหัสนักศึกษา / บุคลากร' },
        { id: 'faculty', label: 'คณะ / หน่วยงาน' },
        { id: 'phone', label: 'เบอร์โทรศัพท์ติดต่อ' },
        { id: 'email', label: 'อีเมลมหาวิทยาลัย' },
        { id: 'building', label: 'อาคาร' },
        { id: 'floor', label: 'ชั้น' },
        { id: 'room', label: 'หมายเลขห้อง / ชื่อห้อง' },
        { id: 'serviceType', label: 'ประเภทบริการ' },
        { id: 'subject', label: 'หัวข้อเรื่องที่แจ้ง' },
        { id: 'description', label: 'รายละเอียดปัญหา' },
        { id: 'preferredDate', label: 'วันที่สะดวก' }
    ];

    for (const field of requiredFields) {
        const el = document.getElementById(field.id);
        if (!el.value.trim()) {
            el.focus();
            el.classList.add('border-red-500', 'ring-2', 'ring-red-200');
            setTimeout(() => el.classList.remove('border-red-500', 'ring-2', 'ring-red-200'), 2500);
            showToast(`กรุณากรอกข้อมูล: ${field.label}`, 'error');
            return;
        }
    }

    // สร้างเลขที่คำร้อง (ROS-2569-XXXX)
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    const ticketId = `ROS-2569-${randomNum}`;

    const now = new Date();
    const createdAt = now.toLocaleDateString('th-TH', { day: '2-digit', month: '2-digit', year: 'numeric' }) + ' ' +
                      now.toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' });

    const newTicket = {
        id: ticketId,
        requesterName: document.getElementById('requesterName').value.trim(),
        userId: document.getElementById('userId').value.trim(),
        faculty: document.getElementById('faculty').value,
        phone: document.getElementById('phone').value.trim(),
        email: document.getElementById('email').value.trim(),
        building: document.getElementById('building').value,
        floor: document.getElementById('floor').value.trim(),
        room: document.getElementById('room').value.trim(),
        landmark: document.getElementById('landmark').value.trim(),
        serviceType: document.getElementById('serviceType').value,
        urgency: document.getElementById('urgency').value,
        assetId: document.getElementById('assetId').value.trim(),
        subject: document.getElementById('subject').value.trim(),
        description: document.getElementById('description').value.trim(),
        preferredDate: document.getElementById('preferredDate').value,
        preferredTime: document.getElementById('preferredTime').value,
        status: 'รอดำเนินการ',
        createdAt: createdAt,
        image: uploadedImageDataUrl
    };

    const tickets = getTickets();
    tickets.unshift(newTicket);
    saveTickets(tickets);
    updateBadgeCount();

    // Show confirmation modal
    document.getElementById('modalTicketId').textContent = ticketId;
    document.getElementById('modalSubject').textContent = newTicket.subject;
    document.getElementById('modalLocation').textContent = `${newTicket.building} ${newTicket.room}`;
    document.getElementById('modalSchedule').textContent = `${formatThaiDate(newTicket.preferredDate)} (${newTicket.preferredTime.split(' ')[0]})`;
    const modal = document.getElementById('confirmModal');
    modal.classList.remove('hidden');
    modal.classList.add('flex');

    // Reset form silently
    document.getElementById('onsiteForm').reset();
    document.getElementById('preferredDate').value = new Date().toISOString().split('T')[0];
    uploadedImageDataUrl = null;
    document.getElementById('upload-placeholder').classList.remove('hidden');
    document.getElementById('image-preview-container').classList.add('hidden');
}

// ปิดหน้าต่างส่งสำเร็จ
function closeConfirmModal() {
    const modal = document.getElementById('confirmModal');
    modal.classList.add('hidden');
    modal.classList.remove('flex');
}

// ไปหน้าติดตามสถานะ
function goToTrackingFromModal() {
    closeConfirmModal();
    switchTab('track');
}

// Update tab badge count
// อัปเดตตัวเลขจำนวนคำร้องบนเมนู
function updateBadgeCount() {
    const tickets = getTickets();
    document.getElementById('ticket-count-badge').textContent = tickets.length;
}

// Status Badge Helper
// สร้างป้ายสีตามสถานะ
function getStatusBadge(status) {
    if (status === 'รอดำเนินการ') {
        return `<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-100 text-amber-800 border border-amber-200"><i class="fa-solid fa-clock text-[10px]"></i> รอดำเนินการ</span>`;
    } else if (status === 'กำลังดำเนินการ') {
        return `<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 border border-blue-200"><i class="fa-solid fa-spinner fa-spin text-[10px]"></i> กำลังดำเนินการ</span>`;
    } else {
        return `<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800 border border-emerald-200"><i class="fa-solid fa-check-circle text-[10px]"></i> เสร็จสิ้น</span>`;
    }
}

// แปลงวันที่เป็น พ.ศ.
function formatThaiDate(dateStr) {
    if (!dateStr) return '-';
    const parts = dateStr.split('-');
    if (parts.length !== 3) return dateStr;
    const year = parseInt(parts[0], 10) + 543;
    return `${parts[2]}/${parts[1]}/${year}`;
}

// Render Tickets Table
// ค้นหาและแสดงตารางคำร้อง
function renderTickets() {
    const tickets = getTickets();
    const query = (document.getElementById('searchInput')?.value || '').trim().toLowerCase();

    // Update stats
    document.getElementById('stat-pending').textContent = tickets.filter(t => t.status === 'รอดำเนินการ').length;
    document.getElementById('stat-inprogress').textContent = tickets.filter(t => t.status === 'กำลังดำเนินการ').length;
    document.getElementById('stat-completed').textContent = tickets.filter(t => t.status === 'เสร็จสิ้น').length;

    const filtered = tickets.filter(t =>
        t.id.toLowerCase().includes(query) ||
        t.requesterName.toLowerCase().includes(query) ||
        t.subject.toLowerCase().includes(query) ||
        t.building.toLowerCase().includes(query)
    );

    const tbody = document.getElementById('ticketsTableBody');
    const emptyState = document.getElementById('emptyTicketsState');

    if (filtered.length === 0) {
        tbody.innerHTML = '';
        emptyState.classList.remove('hidden');
        return;
    }
    emptyState.classList.add('hidden');

    tbody.innerHTML = filtered.map(t => `
        <tr class="hover:bg-slate-50/90 transition">
            <td class="py-3.5 px-4 sm:px-6 font-mono font-semibold text-rmutp-800 whitespace-nowrap">
                ${t.id}
                <div class="text-[11px] font-sans font-normal text-slate-400">${t.createdAt}</div>
            </td>
            <td class="py-3.5 px-4">
                <div class="font-medium text-slate-800">${escapeHtml(t.subject)}</div>
                <div class="text-xs text-slate-500 mt-0.5">${escapeHtml(t.serviceType)}</div>
            </td>
            <td class="py-3.5 px-4 hidden md:table-cell text-slate-600">
                <div>${escapeHtml(t.building)}</div>
                <div class="text-xs text-slate-400">${escapeHtml(t.floor)} • ${escapeHtml(t.room)}</div>
            </td>
            <td class="py-3.5 px-4 hidden sm:table-cell text-slate-700">
                <div>${escapeHtml(t.requesterName)}</div>
                <div class="text-xs text-slate-400">${escapeHtml(t.faculty)}</div>
            </td>
            <td class="py-3.5 px-4 whitespace-nowrap">
                ${getStatusBadge(t.status)}
            </td>
            <td class="py-3.5 px-4 sm:px-6 text-right whitespace-nowrap">
                <button onclick="viewTicketDetail('${t.id}')" class="px-3 py-1.5 rounded-lg bg-rmutp-50 hover:bg-rmutp-100 text-rmutp-800 text-xs font-heading font-medium transition border border-rmutp-200">
                    <i class="fa-regular fa-eye mr-1"></i> ดูรายละเอียด
                </button>
            </td>
        </tr>
    `).join('');
}

// View Ticket Detail Modal
// เปิดรายละเอียดคำร้อง
function viewTicketDetail(id) {
    const ticket = getTickets().find(t => t.id === id);
    if (!ticket) return;

    document.getElementById('detailTicketId').textContent = ticket.id;
    const urgencyColor = ticket.urgency === 'ด่วนมาก' ? 'text-red-600 font-bold' : (ticket.urgency === 'ด่วน' ? 'text-amber-600 font-semibold' : 'text-slate-700');

    document.getElementById('detailModalContent').innerHTML = `
        <div class="flex items-center justify-between bg-slate-50 p-3.5 rounded-xl border border-slate-200">
            <div>
                <div class="text-xs text-slate-500">สถานะปัจจุบัน</div>
                <div class="mt-1">${getStatusBadge(ticket.status)}</div>
            </div>
            <div class="text-right">
                <div class="text-xs text-slate-500">ระดับความเร่งด่วน</div>
                <div class="mt-1 ${urgencyColor}">${escapeHtml(ticket.urgency)}</div>
            </div>
        </div>

        <div class="space-y-2 border-b border-slate-100 pb-3">
            <h4 class="font-heading font-semibold text-rmutp-800"><i class="fa-solid fa-wrench mr-1.5 text-gold-500"></i>รายละเอียดปัญหา</h4>
            <div class="font-medium text-slate-800 text-base">${escapeHtml(ticket.subject)}</div>
            <p class="text-slate-600 bg-slate-50 p-3 rounded-lg border border-slate-100 whitespace-pre-line">${escapeHtml(ticket.description)}</p>
            <div class="grid grid-cols-2 gap-2 text-xs pt-1">
                <div><span class="text-slate-400">ประเภทบริการ:</span> ${escapeHtml(ticket.serviceType)}</div>
                <div><span class="text-slate-400">เลขครุภัณฑ์:</span> ${escapeHtml(ticket.assetId || '-')}</div>
            </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 border-b border-slate-100 pb-3">
            <div>
                <h4 class="font-heading font-semibold text-rmutp-800 mb-1.5"><i class="fa-solid fa-user mr-1.5 text-gold-500"></i>ผู้แจ้ง</h4>
                <div class="text-slate-700 font-medium">${escapeHtml(ticket.requesterName)}</div>
                <div class="text-xs text-slate-500">รหัส: ${escapeHtml(ticket.userId)}</div>
                <div class="text-xs text-slate-500">${escapeHtml(ticket.faculty)}</div>
                <div class="text-xs text-slate-500 mt-1"><i class="fa-solid fa-phone text-[10px]"></i> ${escapeHtml(ticket.phone)}</div>
            </div>
            <div>
                <h4 class="font-heading font-semibold text-rmutp-800 mb-1.5"><i class="fa-solid fa-location-dot mr-1.5 text-gold-500"></i>สถานที่และเวลานัดหมาย</h4>
                <div class="text-slate-700 font-medium">${escapeHtml(ticket.building)}</div>
                <div class="text-xs text-slate-500">${escapeHtml(ticket.floor)} • ${escapeHtml(ticket.room)}</div>
                ${ticket.landmark ? `<div class="text-xs text-slate-500">จุดสังเกต: ${escapeHtml(ticket.landmark)}</div>` : ''}
                <div class="text-xs text-rmutp-700 font-medium mt-1.5"><i class="fa-regular fa-calendar"></i> ${formatThaiDate(ticket.preferredDate)} • ${escapeHtml(ticket.preferredTime)}</div>
            </div>
        </div>

        ${ticket.image ? `
            <div>
                <h4 class="font-heading font-semibold text-rmutp-800 mb-2"><i class="fa-regular fa-image mr-1.5 text-gold-500"></i>รูปภาพประกอบ</h4>
                <img src="${ticket.image}" alt="Attachment" class="w-full max-h-56 object-contain rounded-xl border border-slate-200 bg-slate-50">
            </div>
        ` : ''}
    `;

    const modal = document.getElementById('detailModal');
    modal.classList.remove('hidden');
    modal.classList.add('flex');
}

// ปิดหน้าต่างรายละเอียด
function closeDetailModal() {
    const modal = document.getElementById('detailModal');
    modal.classList.add('hidden');
    modal.classList.remove('flex');
}

// Toast Notification
// แสดงข้อความแจ้งเตือน
function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    const colors = {
        success: 'bg-emerald-600 text-white',
        error: 'bg-red-600 text-white',
        info: 'bg-rmutp-800 text-white'
    };
    const icons = {
        success: 'fa-circle-check',
        error: 'fa-circle-exclamation',
        info: 'fa-circle-info'
    };

    const toast = document.createElement('div');
    toast.className = `${colors[type]} px-4 py-3 rounded-xl shadow-lg flex items-center gap-2.5 text-sm pointer-events-auto fade-in`;
    toast.innerHTML = `<i class="fa-solid ${icons[type]}"></i><span>${message}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateY(6px)';
        toast.style.transition = 'all 0.25s ease';
        setTimeout(() => toast.remove(), 250);
    }, 3000);
}

// Basic XSS protection
// กันผู้ใช้แทรกโค้ดอันตรายผ่านช่องกรอก
function escapeHtml(str) {
    if (!str) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

// แสดงประวัติการแจ้งซ่อมทั้งหมด (รายการใหม่อยู่บนสุด)
function renderHistory() {
    document.getElementById('historyBody').innerHTML = getTickets().map(t => `
        <tr>
            <td class="p-3 whitespace-nowrap">${escapeHtml(t.createdAt)}</td>
            <td class="p-3 whitespace-nowrap">${escapeHtml(t.id)}</td>
            <td class="p-3">${escapeHtml(t.subject)}</td>
            <td class="p-3 whitespace-nowrap">${getStatusBadge(t.status)}</td>
            <td class="p-3"><button class="text-rmutp-800 underline whitespace-nowrap" onclick="viewTicketDetail('${escapeHtml(t.id)}')">ดูรายละเอียด</button></td>
        </tr>`).join('') || '<tr><td colspan="5" class="p-6 text-center text-slate-500">ยังไม่มีประวัติการแจ้งซ่อม</td></tr>';
}
