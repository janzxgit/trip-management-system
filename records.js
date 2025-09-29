class TravelRecordsManager {
    constructor() {
        this.records = [];
        this.filteredRecords = [];
        this.currentEditId = null;
        this.currentDeleteId = null;
        
        this.initializeEventListeners();
        this.loadRecords();
        this.renderRecords();
        this.updateStatistics();
    }

    // 初始化事件监听器
    initializeEventListeners() {
        // 搜索功能
        const searchInput = document.getElementById('searchInput');
        const searchBtn = document.getElementById('searchBtn');
        const resetBtn = document.getElementById('resetBtn');
        
        // 筛选功能
        const statusFilter = document.getElementById('statusFilter');
        const dateFilter = document.getElementById('dateFilter');
        
        // 模态框事件
        const closeViewModal = document.getElementById('closeViewModal');
        const closeDeleteModal = document.getElementById('closeDeleteModal');
        const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');
        const cancelDeleteBtn = document.getElementById('cancelDeleteBtn');
        
        // 调试信息
        console.log('元素检查:', {
            searchInput, searchBtn, resetBtn, statusFilter, dateFilter,
            closeViewModal, closeDeleteModal, confirmDeleteBtn, cancelDeleteBtn
        });
        
        // 添加事件监听器（带null检查）
        if (searchInput) searchInput.addEventListener('input', () => this.handleSearch());
        if (searchBtn) searchBtn.addEventListener('click', () => this.handleSearch());
        if (resetBtn) resetBtn.addEventListener('click', () => this.resetSearch());
        if (statusFilter) statusFilter.addEventListener('change', () => this.handleSearch());
        if (dateFilter) dateFilter.addEventListener('change', () => this.handleSearch());
        if (closeViewModal) closeViewModal.addEventListener('click', () => this.closeModal('viewModal'));
        if (closeDeleteModal) closeDeleteModal.addEventListener('click', () => this.closeModal('deleteModal'));
        if (confirmDeleteBtn) confirmDeleteBtn.addEventListener('click', () => this.confirmDelete());
        if (cancelDeleteBtn) cancelDeleteBtn.addEventListener('click', () => this.closeModal('deleteModal'));
        
        // 点击模态框外部关闭
        window.addEventListener('click', (event) => {
            if (event.target.classList.contains('modal')) {
                this.closeModal(event.target.id);
            }
        });
        
        // 键盘事件
        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape') {
                this.closeModal('viewModal');
                this.closeModal('deleteModal');
            }
        });
    }

    // 从本地存储加载记录
    loadRecords() {
        try {
            const savedRecords = localStorage.getItem('travelRecords');
            if (savedRecords) {
                this.records = JSON.parse(savedRecords);
                this.filteredRecords = [...this.records];
            }
        } catch (error) {
            console.error('加载记录失败:', error);
            this.records = [];
            this.filteredRecords = [];
        }
    }

    // 保存记录到本地存储
    saveRecords() {
        try {
            localStorage.setItem('travelRecords', JSON.stringify(this.records));
        } catch (error) {
            console.error('保存记录失败:', error);
            alert('保存记录失败，请检查浏览器存储空间');
        }
    }

    // 添加新记录（从申请页面调用）
    addRecord(recordData) {
        const record = {
            id: Date.now().toString(),
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            ...recordData
        };
        
        this.records.unshift(record); // 添加到开头
        this.saveRecords();
        return record.id;
    }

    // 更新记录
    updateRecord(id, recordData) {
        const index = this.records.findIndex(record => record.id === id);
        if (index !== -1) {
            this.records[index] = {
                ...this.records[index],
                ...recordData,
                updatedAt: new Date().toISOString()
            };
            this.saveRecords();
            this.renderRecords();
            this.updateStatistics();
            return true;
        }
        return false;
    }

    // 删除记录
    deleteRecord(id) {
        const index = this.records.findIndex(record => record.id === id);
        if (index !== -1) {
            this.records.splice(index, 1);
            this.saveRecords();
            this.renderRecords();
            this.updateStatistics();
            return true;
        }
        return false;
    }

    // 获取记录
    getRecord(id) {
        return this.records.find(record => record.id === id);
    }

    // 搜索记录
    handleSearch() {
        const searchTerm = document.getElementById('searchInput').value.toLowerCase().trim();
        const statusFilter = document.getElementById('statusFilter').value;
        const dateFilter = document.getElementById('dateFilter').value;
        
        this.filteredRecords = this.records.filter(record => {
            // 文本搜索
            const matchesSearch = !searchTerm || (
                (record.applicantName || '').toLowerCase().includes(searchTerm) ||
                (record.department || '').toLowerCase().includes(searchTerm) ||
                (record.travelRegion || record.travelDestination || '').toLowerCase().includes(searchTerm) ||
                (record.caseName || '').toLowerCase().includes(searchTerm) ||
                (record.fileNumber || record.documentNumber || '').toLowerCase().includes(searchTerm)
            );
            
            // 状态筛选
            const matchesStatus = !statusFilter || (record.status || '') === statusFilter;
            
            // 日期筛选
            let matchesDate = true;
            if (dateFilter && record.startDate) {
                const recordDate = new Date(record.startDate).toISOString().split('T')[0];
                matchesDate = recordDate === dateFilter;
            }
            
            return matchesSearch && matchesStatus && matchesDate;
        });
        
        this.renderRecords();
    }

    // 重置搜索
    resetSearch() {
        document.getElementById('searchInput').value = '';
        document.getElementById('statusFilter').value = '';
        document.getElementById('dateFilter').value = '';
        this.filteredRecords = [...this.records];
        this.renderRecords();
    }

    // 渲染记录表格
    renderRecords() {
        const tableBody = document.getElementById('recordsTableBody');
        const emptyState = document.getElementById('emptyState');
        const tableContainer = document.querySelector('.table-container');
        
        console.log('=== renderRecords调试信息 ===');
        console.log('过滤后的记录数量:', this.filteredRecords.length);
        console.log('所有记录:', this.filteredRecords);
        
        if (this.filteredRecords.length === 0) {
            tableContainer.style.display = 'none';
            emptyState.style.display = 'block';
            return;
        }
        
        tableContainer.style.display = 'block';
        emptyState.style.display = 'none';
        
        tableBody.innerHTML = this.filteredRecords.map(record => {
            const createdDate = new Date(record.createdAt).toLocaleDateString('zh-CN');
            const startDate = record.startDate ? new Date(record.startDate).toLocaleDateString('zh-CN') : '';
            const endDate = record.endDate ? new Date(record.endDate).toLocaleDateString('zh-CN') : '';
            const dateRange = startDate && endDate ? `${startDate} - ${endDate}` : '';
            
            console.log(`记录 ${record.id} 的字段值:`, {
                fileNumber: record.fileNumber,
                documentNumber: record.documentNumber,
                totalBudget: record.totalBudget,
                airfare: record.airfare,
                trainTicket: record.trainTicket,
                accommodationFee: record.accommodationFee,
                dailyAllowance: record.dailyAllowance
            });
            
            return `
                <tr>
                    <td>${record.fileNumber || record.documentNumber || '未设置'}</td>
                    <td>${record.applicantName || ''}</td>
                    <td>${record.department || ''}</td>
                    <td>${record.travelRegion || record.travelDestination || ''}</td>
                    <td>${dateRange}</td>
                    <td>${record.travelDays || '0'}</td>
                    <td>¥${record.totalBudget || '0'}</td>
                    <td>${record.status || 'pending'}</td>
                    <td>
                        <div class="action-buttons">
                            <button class="btn-small btn-view" onclick="recordsManager.viewRecord('${record.id}')">查看</button>
                            <button class="btn-small btn-edit" onclick="recordsManager.editRecord('${record.id}')">编辑</button>
                            <button class="btn-small btn-delete" onclick="recordsManager.showDeleteModal('${record.id}')">删除</button>
                        </div>
                    </td>
                </tr>
            `;
        }).join('');
    }

    // 查看记录详情
    viewRecord(id) {
        const record = this.getRecord(id);
        if (!record) return;
        
        const modalContent = document.getElementById('viewModalContent');
        modalContent.innerHTML = this.generateRecordDetailHTML(record);
        this.showModal('viewModal');
    }

    // 生成记录详情HTML
    generateRecordDetailHTML(record) {
        return `
            <div class="record-detail">
                <h3>基础信息</h3>
                <div class="detail-grid">
                    <div><strong>申请人姓名:</strong> ${record.applicantName || ''}</div>
                    <div><strong>部门:</strong> ${record.department || ''}</div>
                    <div><strong>提出日期:</strong> ${record.submissionDate || ''}</div>
                    <div><strong>文件编号:</strong> ${record.fileNumber || record.documentNumber || '未设置'}</div>
                </div>
                
                <h3>出差行程信息</h3>
                <div class="detail-grid">
                    <div><strong>出差地区:</strong> ${record.travelRegion || record.travelDestination || ''}</div>
                    <div><strong>开始日期:</strong> ${record.startDate || ''}</div>
                    <div><strong>结束日期:</strong> ${record.endDate || ''}</div>
                    <div><strong>出差天数:</strong> ${record.travelDays || '0'}</div>
                    <div><strong>案件名:</strong> ${record.caseName || ''}</div>
                </div>
                
                <h3>预算经费</h3>
                <div class="detail-grid">
                    <div><strong>机票费用:</strong> ¥${record.airfare || '0'}</div>
                    <div><strong>火车票费用:</strong> ¥${record.trainTicket || '0'}</div>
                    <div><strong>交通费合计:</strong> ¥${record.transportationCost || '0'}</div>
                    <div><strong>住宿费:</strong> ¥${record.accommodationFee || '0'}</div>
                    <div><strong>日当:</strong> ¥${record.dailyAllowance || '0'}</div>
                    <div><strong>预算合计:</strong> ¥${record.totalBudget || '0'}</div>
                </div>
                
                <h3>流程与规则</h3>
                <div class="detail-grid">
                    <div><strong>审批流程:</strong> ${record.approvalFlow || ''}</div>
                    <div><strong>提出时间要求:</strong> ${record.timeRequirement || ''}</div>
                    <div><strong>出差报告提交规则:</strong> ${record.reportRequirement || ''}</div>
                </div>
                
                <h3>审批人员</h3>
                <div class="detail-grid">
                    <div><strong>课长:</strong> ${record.sectionChief || ''}</div>
                    <div><strong>部长:</strong> ${record.departmentHead || ''}</div>
                    <div><strong>副总经理:</strong> ${record.viceGeneralManager || ''}</div>
                    <div><strong>总经理:</strong> ${record.generalManager || ''}</div>
                </div>
                
                <div class="record-meta">
                    <p><strong>创建时间:</strong> ${new Date(record.createdAt).toLocaleString('zh-CN')}</p>
                    <p><strong>更新时间:</strong> ${new Date(record.updatedAt).toLocaleString('zh-CN')}</p>
                </div>
            </div>
            
            <style>
                .detail-grid {
                    display: grid;
                    grid-template-columns: 1fr 1fr;
                    gap: 10px;
                    margin-bottom: 20px;
                    padding: 15px;
                    background: #f8fafc;
                    border-radius: 6px;
                }
                
                .detail-grid div {
                    padding: 5px 0;
                }
                
                .record-meta {
                    margin-top: 20px;
                    padding-top: 15px;
                    border-top: 1px solid #e2e8f0;
                    font-size: 0.9rem;
                    color: #6b7280;
                }
                
                .record-detail h3 {
                    margin: 20px 0 10px 0;
                    color: #374151;
                    font-size: 1.1rem;
                }
                
                .record-detail h3:first-child {
                    margin-top: 0;
                }
            </style>
        `;
    }

    // 编辑记录
    editRecord(id) {
        const record = this.getRecord(id);
        if (!record) return;
        
        // 将记录数据存储到sessionStorage，然后跳转到申请页面
        sessionStorage.setItem('editingRecord', JSON.stringify(record));
        window.location.href = 'index.html?edit=' + id;
    }

    // 显示删除确认模态框
    showDeleteModal(id) {
        this.currentDeleteId = id;
        this.showModal('deleteModal');
    }

    // 确认删除
    confirmDelete() {
        if (this.currentDeleteId) {
            if (this.deleteRecord(this.currentDeleteId)) {
                this.closeModal('deleteModal');
                this.currentDeleteId = null;
            } else {
                alert('删除失败，请重试');
            }
        }
    }

    // 清空所有记录
    clearAllRecords() {
        if (this.records.length === 0) {
            alert('没有记录需要清空');
            return;
        }
        
        if (confirm(`确定要清空所有 ${this.records.length} 条记录吗？此操作不可撤销。`)) {
            this.records = [];
            this.filteredRecords = [];
            this.saveRecords();
            this.renderRecords();
            this.updateStatistics();
        }
    }

    // 显示模态框
    showModal(modalId) {
        document.getElementById(modalId).style.display = 'block';
        document.body.style.overflow = 'hidden';
    }

    // 关闭模态框
    closeModal(modalId) {
        document.getElementById(modalId).style.display = 'none';
        document.body.style.overflow = 'auto';
    }

    // 更新统计信息
    updateStatistics() {
        const totalRecords = this.records.length;
        
        // 计算待审批和已批准记录数量
        const pendingRecords = this.records.filter(record => record.status === 'pending').length;
        const approvedRecords = this.records.filter(record => record.status === 'approved').length;
        
        // 安全地更新统计信息，检查元素是否存在
        const totalRecordsEl = document.getElementById('totalRecords');
        const pendingRecordsEl = document.getElementById('pendingRecords');
        const approvedRecordsEl = document.getElementById('approvedRecords');
        
        if (totalRecordsEl) totalRecordsEl.textContent = totalRecords;
        if (pendingRecordsEl) pendingRecordsEl.textContent = pendingRecords;
        if (approvedRecordsEl) approvedRecordsEl.textContent = approvedRecords;
    }

    // 导出记录数据
    exportRecords() {
        if (this.records.length === 0) {
            alert('没有记录可以导出');
            return;
        }
        
        const dataStr = JSON.stringify(this.records, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);
        
        const link = document.createElement('a');
        link.href = url;
        link.download = `travel_records_${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    }

    // 导入记录数据
    importRecords(file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const importedRecords = JSON.parse(e.target.result);
                if (Array.isArray(importedRecords)) {
                    if (confirm(`确定要导入 ${importedRecords.length} 条记录吗？这将覆盖现有记录。`)) {
                        this.records = importedRecords;
                        this.filteredRecords = [...this.records];
                        this.saveRecords();
                        this.renderRecords();
                        this.updateStatistics();
                        alert('导入成功！');
                    }
                } else {
                    alert('文件格式不正确');
                }
            } catch (error) {
                alert('文件解析失败：' + error.message);
            }
        };
        reader.readAsText(file);
    }
}

// 全局实例
let recordsManager;

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', () => {
    // 延迟一小段时间确保DOM完全加载
    setTimeout(() => {
        recordsManager = new TravelRecordsManager();
    }, 100);
});

// 导出给其他页面使用
window.TravelRecordsManager = TravelRecordsManager;