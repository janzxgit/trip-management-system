class SettlementRecordsManager {
    constructor() {
        this.records = [];
        this.filteredRecords = [];
        this.currentPage = 1;
        this.recordsPerPage = 10;
        this.init();
    }

    init() {
        this.loadRecords();
        this.bindEvents();
        this.displayRecords();
        this.updateStatistics();
    }

    bindEvents() {
        // 搜索功能
        document.getElementById('searchKeyword').addEventListener('input', () => {
            this.filterRecords();
        });

        document.getElementById('statusFilter').addEventListener('change', () => {
            this.filterRecords();
        });

        document.getElementById('dateFrom').addEventListener('change', () => {
            this.filterRecords();
        });

        document.getElementById('dateTo').addEventListener('change', () => {
            this.filterRecords();
        });
    }

    loadRecords() {
        // 从localStorage加载清算记录
        const savedRecords = localStorage.getItem('settlementRecords');
        if (savedRecords) {
            this.records = JSON.parse(savedRecords);
        } else {
            this.records = [];
        }
        
        // 生成一些示例数据用于演示
        if (this.records.length === 0) {
            this.generateSampleData();
        }
        
        this.filteredRecords = [...this.records];
    }

    generateSampleData() {
        const sampleRecords = [
            {
                id: 'ST' + Date.now(),
                fileNumber: 'BT2024001',
                applicantName: '张三',
                department: '销售部',
                destination: '北京',
                startDate: '2024-01-15',
                endDate: '2024-01-18',
                totalAmount: 3500.00,
                status: 'completed',
                submissionDate: '2024-01-20',
                travelPurpose: '客户拜访'
            },
            {
                id: 'ST' + (Date.now() + 1),
                fileNumber: 'BT2024002',
                applicantName: '李四',
                department: '技术部',
                destination: '上海',
                startDate: '2024-01-20',
                endDate: '2024-01-22',
                totalAmount: 2800.00,
                status: 'pending',
                submissionDate: '2024-01-23',
                travelPurpose: '技术交流'
            },
            {
                id: 'ST' + (Date.now() + 2),
                fileNumber: 'BT2024003',
                applicantName: '王五',
                department: '市场部',
                destination: '广州',
                startDate: '2024-01-25',
                endDate: '2024-01-27',
                totalAmount: 4200.00,
                status: 'draft',
                submissionDate: '2024-01-28',
                travelPurpose: '市场调研'
            }
        ];

        this.records = sampleRecords;
        this.saveRecords();
    }

    saveRecords() {
        localStorage.setItem('settlementRecords', JSON.stringify(this.records));
    }

    filterRecords() {
        const keyword = document.getElementById('searchKeyword').value.toLowerCase();
        const status = document.getElementById('statusFilter').value;
        const dateFrom = document.getElementById('dateFrom').value;
        const dateTo = document.getElementById('dateTo').value;

        this.filteredRecords = this.records.filter(record => {
            // 关键词搜索
            const matchKeyword = !keyword || 
                record.applicantName.toLowerCase().includes(keyword) ||
                record.department.toLowerCase().includes(keyword) ||
                record.destination.toLowerCase().includes(keyword) ||
                record.fileNumber.toLowerCase().includes(keyword) ||
                record.travelPurpose.toLowerCase().includes(keyword);

            // 状态筛选
            const matchStatus = !status || record.status === status;

            // 日期筛选
            const recordDate = new Date(record.submissionDate);
            const matchDateFrom = !dateFrom || recordDate >= new Date(dateFrom);
            const matchDateTo = !dateTo || recordDate <= new Date(dateTo);

            return matchKeyword && matchStatus && matchDateFrom && matchDateTo;
        });

        this.currentPage = 1;
        this.displayRecords();
    }

    displayRecords() {
        const tbody = document.getElementById('recordsTableBody');
        const emptyState = document.getElementById('emptyState');
        const pagination = document.getElementById('pagination');

        // 更新统计信息
        this.updateStatistics();

        if (this.filteredRecords.length === 0) {
            tbody.innerHTML = '';
            emptyState.style.display = 'block';
            pagination.style.display = 'none';
            return;
        }

        emptyState.style.display = 'none';

        // 分页计算
        const totalPages = Math.ceil(this.filteredRecords.length / this.recordsPerPage);
        const startIndex = (this.currentPage - 1) * this.recordsPerPage;
        const endIndex = startIndex + this.recordsPerPage;
        const currentRecords = this.filteredRecords.slice(startIndex, endIndex);

        // 生成表格行
        tbody.innerHTML = currentRecords.map(record => `
            <tr>
                <td>${record.fileNumber}</td>
                <td>${record.applicantName}</td>
                <td>${record.department}</td>
                <td>${record.destination}</td>
                <td>${this.formatDateRange(record.startDate, record.endDate)}</td>
                <td class="amount">¥${record.totalAmount.toFixed(2)}</td>
                <td>
                    <span class="status-badge status-${record.status}">
                        ${this.getStatusText(record.status)}
                    </span>
                </td>
                <td>${this.formatDate(record.submissionDate)}</td>
                <td>
                    <div class="actions">
                        <button class="btn-small btn-view" onclick="viewRecord('${record.id}')">查看</button>
                        <button class="btn-small btn-edit" onclick="editRecord('${record.id}')">编辑</button>
                        <button class="btn-small btn-delete" onclick="deleteRecord('${record.id}')">删除</button>
                    </div>
                </td>
            </tr>
        `).join('');

        // 更新分页
        this.updatePagination(totalPages);
    }

    updatePagination(totalPages) {
        const pagination = document.getElementById('pagination');
        const prevBtn = document.getElementById('prevPage');
        const nextBtn = document.getElementById('nextPage');
        const pageInfo = document.getElementById('pageInfo');

        if (totalPages <= 1) {
            pagination.style.display = 'none';
            return;
        }

        pagination.style.display = 'flex';
        prevBtn.disabled = this.currentPage === 1;
        nextBtn.disabled = this.currentPage === totalPages;
        pageInfo.textContent = `第 ${this.currentPage} 页，共 ${totalPages} 页`;
    }

    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('zh-CN');
    }

    formatDateRange(startDate, endDate) {
        return `${this.formatDate(startDate)} - ${this.formatDate(endDate)}`;
    }

    getStatusText(status) {
        const statusMap = {
            'completed': '已完成',
            'pending': '待处理',
            'draft': '草稿'
        };
        return statusMap[status] || status;
    }

    addRecord(recordData) {
        const newRecord = {
            id: 'ST' + Date.now(),
            ...recordData,
            submissionDate: new Date().toISOString().split('T')[0]
        };
        
        this.records.unshift(newRecord);
        this.saveRecords();
        this.filterRecords();
    }

    updateRecord(id, recordData) {
        const index = this.records.findIndex(r => r.id === id);
        if (index !== -1) {
            this.records[index] = { ...this.records[index], ...recordData };
            this.saveRecords();
            this.filterRecords();
        }
    }

    deleteRecordById(id) {
        this.records = this.records.filter(r => r.id !== id);
        this.saveRecords();
        this.filterRecords();
    }

    getRecord(id) {
        return this.records.find(r => r.id === id);
    }

    // 更新统计信息
    updateStatistics() {
        const totalRecords = this.records.length;
        
        // 计算已完成和待处理记录数量
        const completedRecords = this.records.filter(record => record.status === 'completed').length;
        const pendingRecords = this.records.filter(record => record.status === 'pending').length;
        
        // 安全地更新统计信息，检查元素是否存在
        const totalRecordsEl = document.getElementById('totalRecords');
        const completedRecordsEl = document.getElementById('completedRecords');
        const pendingRecordsEl = document.getElementById('pendingRecords');
        
        if (totalRecordsEl) totalRecordsEl.textContent = totalRecords;
        if (completedRecordsEl) completedRecordsEl.textContent = completedRecords;
        if (pendingRecordsEl) pendingRecordsEl.textContent = pendingRecords;
    }
}

// 全局函数
let recordsManager;

function searchRecords() {
    recordsManager.filterRecords();
}

function clearSearch() {
    document.getElementById('searchKeyword').value = '';
    document.getElementById('statusFilter').value = '';
    document.getElementById('dateFrom').value = '';
    document.getElementById('dateTo').value = '';
    recordsManager.filterRecords();
}

function changePage(direction) {
    const totalPages = Math.ceil(recordsManager.filteredRecords.length / recordsManager.recordsPerPage);
    const newPage = recordsManager.currentPage + direction;
    
    if (newPage >= 1 && newPage <= totalPages) {
        recordsManager.currentPage = newPage;
        recordsManager.displayRecords();
    }
}

function viewRecord(id) {
    const record = recordsManager.getRecord(id);
    if (record) {
        // 创建查看记录的模态框或跳转到详情页
        showRecordDetails(record);
    }
}

function editRecord(id) {
    const record = recordsManager.getRecord(id);
    if (record) {
        // 跳转到编辑页面，传递记录ID
        window.location.href = `settlement.html?edit=${id}`;
    }
}

function deleteRecord(id) {
    if (confirm('确定要删除这条清算记录吗？')) {
        recordsManager.deleteRecordById(id);
        alert('记录已删除');
    }
}

function showRecordDetails(record) {
    // 创建模态框显示记录详情
    const modal = document.createElement('div');
    modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0,0,0,0.5);
        display: flex;
        justify-content: center;
        align-items: center;
        z-index: 1000;
    `;

    modal.innerHTML = `
        <div style="
            background: white;
            padding: 30px;
            border-radius: 8px;
            max-width: 600px;
            width: 90%;
            max-height: 80vh;
            overflow-y: auto;
        ">
            <h2 style="margin-top: 0; color: #333;">清算记录详情</h2>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin-bottom: 20px;">
                <div><strong>申请编号：</strong>${record.fileNumber}</div>
                <div><strong>申请人：</strong>${record.applicantName}</div>
                <div><strong>部门：</strong>${record.department}</div>
                <div><strong>出差目的地：</strong>${record.destination}</div>
                <div><strong>出差目的：</strong>${record.travelPurpose}</div>
                <div><strong>出差日期：</strong>${recordsManager.formatDateRange(record.startDate, record.endDate)}</div>
                <div><strong>总金额：</strong>¥${record.totalAmount.toFixed(2)}</div>
                <div><strong>状态：</strong>${recordsManager.getStatusText(record.status)}</div>
                <div><strong>提交日期：</strong>${recordsManager.formatDate(record.submissionDate)}</div>
            </div>
            <div style="text-align: right;">
                <button id="closeModalBtn" 
                        style="padding: 8px 16px; background: #007bff; color: white; border: none; border-radius: 4px; cursor: pointer;">
                    关闭
                </button>
            </div>
        </div>
    `;

    document.body.appendChild(modal);

    // 添加关闭按钮事件监听器
    const closeBtn = modal.querySelector('#closeModalBtn');
    closeBtn.addEventListener('click', () => {
        modal.remove();
    });

    // 点击背景关闭模态框
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.remove();
        }
    });

    // 添加ESC键关闭功能
    const handleEscKey = (e) => {
        if (e.key === 'Escape') {
            modal.remove();
            document.removeEventListener('keydown', handleEscKey);
        }
    };
    document.addEventListener('keydown', handleEscKey);
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', () => {
    recordsManager = new SettlementRecordsManager();
});

// 导出管理器供其他页面使用
window.SettlementRecordsManager = SettlementRecordsManager;