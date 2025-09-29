// 出差申请书生成器 JavaScript 逻辑

class TravelApplicationGenerator {
    constructor() {
        this.initializeEventListeners();
        this.setupFormValidation();
    }

    // 初始化事件监听器
    initializeEventListeners() {
        // 日期变化时自动计算天数
        document.getElementById('startDate').addEventListener('change', () => this.calculateTravelDays());
        document.getElementById('endDate').addEventListener('change', () => this.calculateTravelDays());

        // 费用变化时自动计算总额
        document.getElementById('airfare').addEventListener('input', () => this.calculateCosts());
        document.getElementById('trainTicket').addEventListener('input', () => this.calculateCosts());

        // 按钮事件
        document.getElementById('previewBtn').addEventListener('click', () => this.showPreview());
        document.getElementById('saveApplicationBtn').addEventListener('click', () => this.saveApplication());
        document.getElementById('exportExcelBtn').addEventListener('click', () => this.exportToExcel());
        document.getElementById('exportMarkdownBtn').addEventListener('click', () => this.exportToMarkdown());

        // 自动生成文件编号
        document.getElementById('submissionDate').addEventListener('change', () => this.generateDocumentNumber());
    }

    // 设置表单验证
    setupFormValidation() {
        const form = document.getElementById('travelForm');
        const inputs = form.querySelectorAll('input[required], textarea[required]');
        
        inputs.forEach(input => {
            input.addEventListener('blur', () => this.validateField(input));
            input.addEventListener('input', () => this.clearFieldError(input));
        });
    }

    // 验证单个字段
    validateField(field) {
        const value = field.value.trim();
        const fieldName = field.getAttribute('name');
        
        if (field.hasAttribute('required') && !value) {
            this.showFieldError(field, '此字段为必填项');
            return false;
        }

        // 特殊验证规则
        if (fieldName === 'startDate' || fieldName === 'endDate') {
            if (!this.validateDateRange()) {
                return false;
            }
        }

        this.clearFieldError(field);
        return true;
    }

    // 验证日期范围
    validateDateRange() {
        const startDate = new Date(document.getElementById('startDate').value);
        const endDate = new Date(document.getElementById('endDate').value);
        
        if (startDate && endDate && startDate > endDate) {
            this.showFieldError(document.getElementById('endDate'), '结束日期不能早于开始日期');
            return false;
        }
        return true;
    }

    // 显示字段错误
    showFieldError(field, message) {
        this.clearFieldError(field);
        field.classList.add('error');
        
        const errorDiv = document.createElement('div');
        errorDiv.className = 'field-error';
        errorDiv.textContent = message;
        field.parentNode.appendChild(errorDiv);
    }

    // 清除字段错误
    clearFieldError(field) {
        field.classList.remove('error');
        const errorDiv = field.parentNode.querySelector('.field-error');
        if (errorDiv) {
            errorDiv.remove();
        }
    }

    // 计算出差天数
    calculateTravelDays() {
        const startDate = document.getElementById('startDate').value;
        const endDate = document.getElementById('endDate').value;
        
        if (startDate && endDate) {
            const start = new Date(startDate);
            const end = new Date(endDate);
            const timeDiff = end.getTime() - start.getTime();
            const dayDiff = Math.ceil(timeDiff / (1000 * 3600 * 24)) + 1; // 包含起始日
            
            document.getElementById('travelDays').value = dayDiff > 0 ? dayDiff.toFixed(2) : '0.00';
            this.calculateCosts(); // 重新计算费用
        }
    }

    // 计算费用
    calculateCosts() {
        const airfare = parseFloat(document.getElementById('airfare').value) || 0;
        const trainTicket = parseFloat(document.getElementById('trainTicket').value) || 0;
        
        // 获取出差天数
        const travelDays = parseInt(document.getElementById('travelDays').value) || 0;
        
        // 自动计算住宿费：出差天数 × 300
        const accommodationFee = travelDays * 300;
        document.getElementById('accommodationFee').value = accommodationFee.toFixed(2);
        
        // 自动计算日当：出差天数 × 150
        const dailyAllowance = travelDays * 150;
        document.getElementById('dailyAllowance').value = dailyAllowance.toFixed(2);

        // 计算交通费合计
        const transportationCost = airfare + trainTicket;
        document.getElementById('transportationCost').value = transportationCost.toFixed(2);

        // 计算总预算
        const totalBudget = transportationCost + accommodationFee + dailyAllowance;
        document.getElementById('totalBudget').value = totalBudget.toFixed(2);
    }

    // 生成文件编号
    generateDocumentNumber() {
        const submissionDate = document.getElementById('submissionDate').value;
        if (!submissionDate) {
            // 如果没有提出日期，使用当前日期
            const today = new Date();
            const todayStr = today.toISOString().split('T')[0];
            document.getElementById('submissionDate').value = todayStr;
        }
        
        const dateValue = document.getElementById('submissionDate').value;
        const date = new Date(dateValue);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        
        // 生成唯一序号
        const existingRecords = JSON.parse(localStorage.getItem('travelRecords') || '[]');
        const datePrefix = `${year}${month}${day}`;
        const sameDate = existingRecords.filter(record => 
            (record.fileNumber && record.fileNumber.includes(datePrefix)) ||
            (record.documentNumber && record.documentNumber.includes(datePrefix))
        );
        const sequence = String(sameDate.length + 1).padStart(4, '0');
        
        const fileNumber = `TRIP-${year}${month}${day}-${sequence}`;
        document.getElementById('documentNumber').value = fileNumber;
        
        console.log('Generated file number:', fileNumber);
    }

    // 获取表单数据
    getFormData() {
        const formData = {};
        const form = document.getElementById('travelForm');
        const formElements = form.querySelectorAll('input, textarea, select');
        
        formElements.forEach(element => {
            const name = element.name;
            if (name) {
                formData[name] = element.value;
            }
        });

        return formData;
    }

    // 验证整个表单
    validateForm() {
        const form = document.getElementById('travelForm');
        const requiredFields = form.querySelectorAll('input[required], textarea[required]');
        let isValid = true;

        requiredFields.forEach(field => {
            if (!this.validateField(field)) {
                isValid = false;
            }
        });

        return isValid;
    }

    // 保存申请
    saveApplication() {
        try {
            // 验证表单
            if (!this.validateForm()) {
                return;
            }

            // 确保生成文件编号
            this.generateDocumentNumber();
            
            // 确保计算费用
            this.calculateCosts();

            // 获取表单数据
            const data = this.getFormData();
            
            console.log('=== 保存申请调试信息 ===');
            console.log('Form data before saving:', data);
            console.log('文件编号字段:', {
                documentNumber: data.documentNumber,
                fileNumber: data.fileNumber
            });
            console.log('预算相关字段:', {
                airfare: data.airfare,
                trainTicket: data.trainTicket,
                accommodationFee: data.accommodationFee,
                dailyAllowance: data.dailyAllowance,
                totalBudget: data.totalBudget
            });
            
            // 保存到记录
            this.saveToRecords(data);
            
            // 显示成功消息
            this.showMessage('出差申请已保存成功！', 'success');
            
        } catch (error) {
            console.error('保存申请失败:', error);
            this.showMessage('保存失败，请重试', 'error');
        }
    }

    // 显示消息提示
    showMessage(message, type = 'info') {
        // 创建消息元素
        const messageDiv = document.createElement('div');
        messageDiv.className = `message message-${type}`;
        messageDiv.textContent = message;
        
        // 添加样式
        messageDiv.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 12px 20px;
            border-radius: 4px;
            color: white;
            font-weight: 500;
            z-index: 1000;
            animation: slideIn 0.3s ease-out;
        `;
        
        // 根据类型设置背景色
        switch (type) {
            case 'success':
                messageDiv.style.backgroundColor = '#10b981';
                break;
            case 'error':
                messageDiv.style.backgroundColor = '#ef4444';
                break;
            case 'warning':
                messageDiv.style.backgroundColor = '#f59e0b';
                break;
            default:
                messageDiv.style.backgroundColor = '#3b82f6';
        }
        
        // 添加到页面
        document.body.appendChild(messageDiv);
        
        // 3秒后自动移除
        setTimeout(() => {
            if (messageDiv.parentNode) {
                messageDiv.style.animation = 'slideOut 0.3s ease-in';
                setTimeout(() => {
                    messageDiv.remove();
                }, 300);
            }
        }, 3000);
    }

    // 显示预览
    showPreview() {
        if (!this.validateForm()) {
            alert('请填写所有必填字段');
            return;
        }

        const data = this.getFormData();
        const previewContent = this.generatePreviewHTML(data);
        
        document.getElementById('previewContent').innerHTML = previewContent;
        document.getElementById('previewSection').style.display = 'block';
        
        // 滚动到预览区域
        document.getElementById('previewSection').scrollIntoView({ behavior: 'smooth' });
    }

    // 生成预览HTML
    generatePreviewHTML(data) {
        return `
            <div class="application-preview">
                <h3>出差申请书</h3>
                <table class="preview-table">
                    <tr>
                        <td><strong>申请人:</strong></td>
                        <td>${data.applicantName || ''}</td>
                        <td><strong>部门:</strong></td>
                        <td>${data.department || ''}</td>
                    </tr>
                    <tr>
                        <td><strong>提出日期:</strong></td>
                        <td>${data.submissionDate || ''}</td>
                        <td><strong>文件编号:</strong></td>
                        <td>${data.documentNumber || ''}</td>
                    </tr>
                    <tr>
                        <td><strong>出差地区:</strong></td>
                        <td>${data.travelRegion || ''}</td>
                        <td><strong>出差天数:</strong></td>
                        <td>${data.travelDays || ''} 天</td>
                    </tr>
                    <tr>
                        <td><strong>开始日期:</strong></td>
                        <td>${data.startDate || ''}</td>
                        <td><strong>结束日期:</strong></td>
                        <td>${data.endDate || ''}</td>
                    </tr>
                    <tr>
                        <td><strong>出差目的:</strong></td>
                        <td colspan="3">${data.purpose || ''}</td>
                    </tr>
                    <tr>
                        <td><strong>预期效果:</strong></td>
                        <td colspan="3">${data.expectedOutcome || ''}</td>
                    </tr>
                    <tr>
                        <td><strong>案件名:</strong></td>
                        <td colspan="3">${data.caseName || ''}</td>
                    </tr>
                    <tr>
                        <td><strong>交通费:</strong></td>
                        <td>¥${data.transportationCost || '0.00'}</td>
                        <td><strong>住宿费:</strong></td>
                        <td>¥${data.accommodationFee || '0.00'}</td>
                    </tr>
                    <tr>
                        <td><strong>日当:</strong></td>
                        <td>¥${data.dailyAllowance || '0.00'}</td>
                        <td><strong>预算合计:</strong></td>
                        <td><strong>¥${data.totalBudget || '0.00'}</strong></td>
                    </tr>
                </table>
                
                <div class="approval-section">
                    <h4>审批流程: ${data.approvalFlow || ''}</h4>
                    <div class="approval-grid">
                        <div>课长: ${data.sectionChief || '___________'}</div>
                <div>部长: ${data.departmentHead || '___________'}</div>
                <div>副总经理: ${data.viceGeneralManager || '___________'}</div>
                <div>总经理: ${data.generalManager || '___________'}</div>
                    </div>
                </div>
            </div>
        `;
    }

    // 导出到Excel
    exportToExcel() {
        if (!this.validateForm()) {
            alert('请填写所有必填字段');
            return;
        }

        const data = this.getFormData();
        
        // 保存记录到本地存储
        this.saveToRecords(data);

        // 创建工作簿
        const wb = XLSX.utils.book_new();
        
        // 创建工作表数据
        const wsData = [
            ['出差申请书'],
            [],
            ['基础信息'],
            ['申请人姓名', data.applicantName || ''],
            ['部门', data.department || ''],
            ['提出日期', data.submissionDate || ''],
            ['文件编号', data.documentNumber || ''],
            [],
            ['出差行程信息'],
            ['出差地区', data.travelRegion || ''],
            ['开始日期', data.startDate || ''],
            ['结束日期', data.endDate || ''],
            ['出差天数', data.travelDays || ''],
            ['出差目的・业务', data.purpose || ''],
            ['预期效果', data.expectedOutcome || ''],
            ['案件名', data.caseName || ''],
            [],
            ['预算经费'],
            ['机票费用', data.airfare || '0'],
            ['火车票费用', data.trainTicket || '0'],
            ['交通费合计', data.transportationCost || '0'],
            ['住宿费', data.accommodationFee || '0'],
            ['日当', data.dailyAllowance || '0'],
            ['预算合计', data.totalBudget || '0'],
            [],
            ['审批流程'],
            ['审批流程', data.approvalFlow || ''],
            ['提出时间要求', data.submissionDeadline || ''],
            ['出差报告提交规则', data.reportRequirement || ''],
            [],
            ['审批人员'],
            ['课长', data.sectionChief || ''],
            ['部长', data.departmentHead || ''],
            ['副总经理', data.viceGeneralManager || ''],
            ['总经理', data.generalManager || '']
        ];

        // 创建工作表
        const ws = XLSX.utils.aoa_to_sheet(wsData);
        
        // 设置列宽
        ws['!cols'] = [
            { wch: 20 },
            { wch: 30 }
        ];

        // 添加工作表到工作簿
        XLSX.utils.book_append_sheet(wb, ws, '出差申请书');

        // 生成文件名
        const fileName = `出差申请书_${data.applicantName || 'Unknown'}_${data.submissionDate || new Date().toISOString().split('T')[0]}.xlsx`;

        // 导出文件
        XLSX.writeFile(wb, fileName);
    }

    // 导出到Markdown
    exportToMarkdown() {
        if (!this.validateForm()) {
            alert('请填写所有必填字段');
            return;
        }

        const data = this.getFormData();
        
        // 保存记录到本地存储
        this.saveToRecords(data);
        
        const markdownContent = `# 出差申请书

## 基础信息

| 项目 | 内容 |
|------|------|
| 申请人姓名 | ${data.applicantName || ''} |
| 部门 | ${data.department || ''} |
| 提出日期 | ${data.submissionDate || ''} |
| 文件编号 | ${data.documentNumber || ''} |

## 出差行程信息

| 项目 | 内容 |
|------|------|
| 出差地区 | ${data.travelRegion || ''} |
| 开始日期 | ${data.startDate || ''} |
| 结束日期 | ${data.endDate || ''} |
| 出差天数 | ${data.travelDays || ''} 天 |
| 出差目的・业务 | ${data.purpose || ''} |
| 预期效果 | ${data.expectedOutcome || ''} |
| 案件名 | ${data.caseName || ''} |

## 预算经费

| 费用项目 | 金额 |
|----------|------|
| 机票费用 | ¥${data.airfare || '0.00'} |
| 火车票费用 | ¥${data.trainTicket || '0.00'} |
| 交通费合计 | ¥${data.transportationCost || '0.00'} |
| 住宿费 | ¥${data.accommodationFee || '0.00'} |
| 日当 | ¥${data.dailyAllowance || '0.00'} |
| **预算合计** | **¥${data.totalBudget || '0.00'}** |

## 审批流程

- **审批流程**: ${data.approvalFlow || ''}
- **提出时间要求**: ${data.submissionDeadline || ''}
- **出差报告提交规则**: ${data.reportRequirement || ''}

## 审批人员

| 职位 | 姓名 | 签名 | 日期 |
|------|------|------|------|
| 课长 | ${data.sectionChief || ''} | _________ | _______ |
| 部长 | ${data.departmentHead || ''} | _________ | _______ |
| 副总经理 | ${data.viceGeneralManager || ''} | _________ | _______ |
| 总经理 | ${data.generalManager || ''} | _________ | _______ |

---

*生成时间: ${new Date().toLocaleString('zh-CN')}*
`;

        // 创建并下载文件
        const blob = new Blob([markdownContent], { type: 'text/markdown;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `出差申请书_${data.applicantName || 'Unknown'}_${data.submissionDate || new Date().toISOString().split('T')[0]}.md`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }
    
    // 保存记录到本地存储
    saveToRecords(data) {
        try {
            // 获取现有记录
            const existingRecords = JSON.parse(localStorage.getItem('travelRecords') || '[]');
            
            // 检查是否是编辑模式
            const urlParams = new URLSearchParams(window.location.search);
            const editId = urlParams.get('edit');
            
            // 确保文件编号字段正确映射
            if (data.documentNumber) {
                data.fileNumber = data.documentNumber;
            }
            
            console.log('=== saveToRecords调试信息 ===');
            console.log('Data before saving:', data);
            console.log('File number mapping:', {
                documentNumber: data.documentNumber,
                fileNumber: data.fileNumber
            });
            
            let finalRecord;
            
            if (editId) {
                // 编辑模式：更新现有记录
                const recordIndex = existingRecords.findIndex(record => record.id === editId);
                if (recordIndex !== -1) {
                    finalRecord = {
                        ...existingRecords[recordIndex],
                        ...data,
                        updatedAt: new Date().toISOString()
                    };
                    existingRecords[recordIndex] = finalRecord;
                }
            } else {
                // 新建模式：添加新记录
                finalRecord = {
                    id: Date.now().toString(),
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString(),
                    ...data
                };
                existingRecords.unshift(finalRecord);
            }
            
            console.log('Final record to save:', finalRecord);
            console.log('All records:', existingRecords);
            
            // 保存到localStorage
            localStorage.setItem('travelRecords', JSON.stringify(existingRecords));
            
            console.log('Records saved to localStorage');
            
            // 显示成功消息
            const action = editId ? '更新' : '保存';
            setTimeout(() => {
                if (confirm(`记录已${action}成功！是否查看所有记录？`)) {
                    window.open('records.html', '_blank');
                }
            }, 500);
            
        } catch (error) {
            console.error('保存记录失败:', error);
        }
    }
    
    // 加载编辑记录
    loadEditRecord() {
        const urlParams = new URLSearchParams(window.location.search);
        const editId = urlParams.get('edit');
        
        if (editId) {
            // 从sessionStorage获取编辑数据
            const editData = sessionStorage.getItem('editingRecord');
            if (editData) {
                try {
                    const record = JSON.parse(editData);
                    this.fillFormWithData(record);
                    sessionStorage.removeItem('editingRecord');
                    
                    // 更新页面标题
                    document.title = '编辑出差申请 - 出差报告申请书生成器';
                    const pageTitle = document.querySelector('h1');
                    if (pageTitle) {
                        pageTitle.textContent = '编辑出差申请';
                    }
                } catch (error) {
                    console.error('加载编辑数据失败:', error);
                }
            }
        }
    }
    
    // 填充表单数据
    fillFormWithData(data) {
        Object.keys(data).forEach(key => {
            const element = document.getElementById(key);
            if (element) {
                element.value = data[key] || '';
            }
        });
        
        // 重新计算费用
        this.calculateCosts();
    }
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', () => {
    const generator = new TravelApplicationGenerator();
    
    // 如果是编辑模式，加载编辑数据
    generator.loadEditRecord();
});