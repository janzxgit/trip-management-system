class TravelSettlementManager {
    constructor() {
        this.selectedRecords = [];
        this.settlementData = {};
        this.itineraryData = [];
        this.isEditMode = false;
        this.editRecordId = null;
        
        this.init();
    }

    init() {
        this.checkEditMode();
        this.bindEvents();
        this.setDefaultSubmissionDate();
        
        if (this.isEditMode) {
            this.loadEditRecord();
            // 在编辑模式下隐藏记录选择区域，直接显示表单
            const recordSelectionSection = document.getElementById('recordSelectionSection');
            const settlementForm = document.getElementById('settlementForm');
            const itinerarySection = document.getElementById('itinerarySection');
            const costSection = document.getElementById('costSection');
            
            if (recordSelectionSection) recordSelectionSection.style.display = 'none';
            if (settlementForm) settlementForm.style.display = 'block';
            if (itinerarySection) itinerarySection.style.display = 'block';
            if (costSection) costSection.style.display = 'block';
            
            // 在编辑模式下重新绑定保存按钮事件（因为按钮可能是在bindEvents之后才显示的）
            this.rebindSaveButton();
        } else {
            // 正常模式下显示记录选择区域
            this.loadTravelRecords();
            this.populateFileNumberDropdown();
            this.populateFileNumberFilterDropdown();
        }
    }

    // 检查是否是编辑模式
    checkEditMode() {
        const urlParams = new URLSearchParams(window.location.search);
        const editId = urlParams.get('edit');
        
        if (editId) {
            this.isEditMode = true;
            this.editRecordId = editId;
            console.log('进入编辑模式，记录ID:', editId);
        }
    }

    // 加载要编辑的记录
    loadEditRecord() {
        try {
            const settlements = JSON.parse(localStorage.getItem('settlementRecords') || '[]');
            const record = settlements.find(s => s.id === this.editRecordId);
            
            if (record) {
                console.log('找到要编辑的记录:', record);
                this.populateFormWithRecord(record);
                this.updatePageTitle('编辑清算申请');
            } else {
                console.error('未找到ID为', this.editRecordId, '的清算记录');
                this.showAlert('未找到要编辑的记录', 'warning');
            }
        } catch (error) {
            console.error('加载编辑记录失败:', error);
            this.showAlert('加载记录失败: ' + error.message, 'error');
        }
    }

    // 用记录数据填充表单
    populateFormWithRecord(record) {
        console.log('开始填充表单数据:', record);
        
        // 安全设置表单元素值的辅助函数
        const setElementValue = (elementId, value, defaultValue = '') => {
            const element = document.getElementById(elementId);
            if (element) {
                element.value = value || defaultValue;
                console.log(`设置 ${elementId}: ${value || defaultValue}`);
            } else {
                console.warn(`元素 ${elementId} 不存在，无法设置值`);
            }
        };
        
        // 在编辑模式下，将fileNumber下拉菜单替换为只读输入框
        if (this.isEditMode) {
            const fileNumberSelect = document.getElementById('fileNumber');
            if (fileNumberSelect && fileNumberSelect.tagName === 'SELECT') {
                const fileNumberInput = document.createElement('input');
                fileNumberInput.type = 'text';
                fileNumberInput.id = 'fileNumber';
                fileNumberInput.name = 'fileNumber';
                fileNumberInput.value = record.fileNumber || '';
                fileNumberInput.readOnly = true;
                fileNumberInput.className = fileNumberSelect.className;
                fileNumberInput.style.width = '100%';
                fileNumberInput.style.padding = '8px';
                fileNumberInput.style.border = '1px solid #ccc';
                fileNumberInput.style.borderRadius = '4px';
                fileNumberInput.style.boxSizing = 'border-box';
                
                fileNumberSelect.parentNode.replaceChild(fileNumberInput, fileNumberSelect);
                console.log('已将fileNumber下拉菜单替换为只读输入框');
            }
        }
        
        // 填充基本信息
        setElementValue('employeeName', record.applicantName);
        setElementValue('department', record.department);
        setElementValue('fileNumber', record.fileNumber);
        setElementValue('destination', record.destination);
        setElementValue('startDate', record.startDate);
        setElementValue('endDate', record.endDate);
        // 计算出差天数（如果totalDays不存在或为空）
        let totalDays = record.totalDays;
        if (!totalDays && record.startDate && record.endDate) {
            const start = new Date(record.startDate);
            const end = new Date(record.endDate);
            const timeDiff = end.getTime() - start.getTime();
            totalDays = Math.ceil(timeDiff / (1000 * 3600 * 24)) + 1; // 包含开始和结束日期
        }
        setElementValue('durationInDays', totalDays !== undefined ? totalDays : '');
        setElementValue('purpose', record.travelPurpose);
        setElementValue('submissionDate', record.submissionDate);
        
        // 填充费用信息
        setElementValue('flightTicket', record.flightTicket, 0);
        setElementValue('trainOrCar', record.trainOrCar, 0);
        setElementValue('accommodationCost', record.accommodationCost, 0);
        setElementValue('dailyAllowance', record.dailyAllowance, 0);
        setElementValue('advancePayment', record.advancePayment, 0);
        
        // 填充行程信息
        if (record.itinerary && Array.isArray(record.itinerary)) {
            this.itineraryData = [...record.itinerary];
            this.renderItineraryTable();
        }
        
        // 重新计算费用
        this.calculateCosts();
        
        console.log('表单数据填充完成');
    }

    // 更新页面标题
    updatePageTitle(title) {
        const pageTitle = document.querySelector('h1');
        if (pageTitle) {
            pageTitle.textContent = title;
        }
    }

    // 重新绑定保存按钮事件（用于编辑模式）
    rebindSaveButton() {
        const saveButton = document.getElementById('saveSettlement');
        console.log('重新绑定保存按钮:', saveButton);
        
        if (saveButton) {
            // 移除所有现有的点击事件监听器
            const newSaveButton = saveButton.cloneNode(true);
            saveButton.parentNode.replaceChild(newSaveButton, saveButton);
            
            // 重新绑定点击事件
            newSaveButton.addEventListener('click', () => {
                console.log('保存按钮被点击（重新绑定）');
                this.saveSettlement();
            });
            
            console.log('保存按钮重新绑定完成');
        } else {
            console.error('重新绑定时找不到保存按钮元素 #saveSettlement');
        }
    }

    setDefaultSubmissionDate() {
        const today = new Date().toISOString().split('T')[0];
        document.getElementById('submissionDate').value = today;
    }

    bindEvents() {
        // 文件编号筛选下拉菜单
        document.getElementById('fileNumberFilter').addEventListener('change', (e) => {
            this.onFileNumberFilterSelect(e.target.value);
        });

        // 文件编号选择
        document.getElementById('fileNumber').addEventListener('change', (e) => {
            this.onFileNumberSelect(e.target.value);
        });

        // 加载选中记录
        document.getElementById('loadSelectedRecords').addEventListener('click', () => {
            this.loadSelectedRecords();
        });

        // 添加行程
        document.getElementById('addItineraryRow').addEventListener('click', () => {
            this.addItineraryRow();
        });

        // 费用计算
        const costInputs = ['flightTicket', 'trainOrCar', 'accommodationCost', 'dailyAllowance', 'advancePayment'];
        costInputs.forEach(id => {
            document.getElementById(id).addEventListener('input', () => {
                this.calculateCosts();
            });
        });

        // 操作按钮
        document.getElementById('resetForm').addEventListener('click', () => {
            console.log('重置按钮被点击');
            this.resetForm();
        });

        const saveButton = document.getElementById('saveSettlement');
        console.log('保存按钮元素:', saveButton);
        
        if (saveButton) {
            saveButton.addEventListener('click', () => {
                console.log('保存按钮被点击');
                this.saveSettlement();
            });
        } else {
            console.error('找不到保存按钮元素 #saveSettlement');
        }

        document.getElementById('exportExcel').addEventListener('click', () => {
            this.exportToExcel();
        });

        document.getElementById('exportMarkdown').addEventListener('click', () => {
            this.exportToMarkdown();
        });
    }

    loadTravelRecords() {
        try {
            const records = JSON.parse(localStorage.getItem('travelRecords') || '[]');
            this.displayRecords(records);
        } catch (error) {
            console.error('加载出差记录失败:', error);
            this.showAlert('加载出差记录失败', 'warning');
        }
    }

    populateFileNumberDropdown() {
        try {
            const records = JSON.parse(localStorage.getItem('travelRecords') || '[]');
            const fileNumberSelect = document.getElementById('fileNumber');
            
            // 清空现有选项（保留默认选项）
            fileNumberSelect.innerHTML = '<option value="">请选择申请编号</option>';
            
            // 获取所有唯一的文件编号
            const uniqueFileNumbers = [...new Set(records
                .filter(record => record.fileNumber || record.documentNumber)
                .map(record => record.fileNumber || record.documentNumber)
            )];
            
            // 按文件编号排序
            uniqueFileNumbers.sort();
            
            // 添加选项
            uniqueFileNumbers.forEach(fileNumber => {
                const option = document.createElement('option');
                option.value = fileNumber;
                option.textContent = fileNumber;
                fileNumberSelect.appendChild(option);
            });
            
        } catch (error) {
            console.error('填充文件编号下拉菜单失败:', error);
        }
    }

    populateFileNumberFilterDropdown() {
        try {
            const records = JSON.parse(localStorage.getItem('travelRecords') || '[]');
            const fileNumberFilterSelect = document.getElementById('fileNumberFilter');
            
            console.log('填充筛选下拉菜单 - 记录数量:', records.length);
            console.log('记录数据:', records);
            
            // 清空现有选项（保留默认选项）
            fileNumberFilterSelect.innerHTML = '<option value="">请选择文件编号</option>';
            
            // 获取所有唯一的文件编号
            const uniqueFileNumbers = [...new Set(records
                .filter(record => {
                    const fileNumber = record.fileNumber || record.documentNumber;
                    console.log('检查记录:', fileNumber);
                    return fileNumber;
                })
                .map(record => record.fileNumber || record.documentNumber)
            )];
            
            console.log('唯一文件编号:', uniqueFileNumbers);
            
            // 按文件编号排序
            uniqueFileNumbers.sort();
            
            // 添加选项
            uniqueFileNumbers.forEach(fileNumber => {
                const option = document.createElement('option');
                option.value = fileNumber;
                option.textContent = fileNumber;
                fileNumberFilterSelect.appendChild(option);
                console.log('添加选项:', fileNumber);
            });
            
        } catch (error) {
            console.error('填充文件编号筛选下拉菜单失败:', error);
        }
    }

    onFileNumberFilterSelect(selectedFileNumber) {
        console.log('=== onFileNumberFilterSelect调试信息 ===');
        console.log('Selected file number:', selectedFileNumber);
        
        if (!selectedFileNumber) {
            // 如果没有选择文件编号，显示所有记录
            console.log('No file number selected, loading all records');
            this.loadTravelRecords();
            return;
        }
        
        try {
            const records = JSON.parse(localStorage.getItem('travelRecords') || '[]');
            console.log('All records from localStorage:', records);
            
            const filteredRecords = records.filter(record => {
                const fileNumber = record.fileNumber || record.documentNumber || record.applicationNumber;
                console.log(`Record ${record.id} file number: ${fileNumber}, matches: ${fileNumber === selectedFileNumber}`);
                return fileNumber === selectedFileNumber;
            });
            
            console.log('Filtered records:', filteredRecords);
            this.displayRecords(filteredRecords);
        } catch (error) {
            console.error('根据文件编号筛选记录失败:', error);
            this.showAlert('筛选记录失败', 'warning');
        }
    }

    onFileNumberSelect(selectedFileNumber) {
        console.log('=== onFileNumberSelect调试信息 ===');
        console.log('Selected file number:', selectedFileNumber);
        
        if (!selectedFileNumber) {
            // 如果没有选择文件编号，显示所有记录
            console.log('No file number selected, loading all records');
            this.loadTravelRecords();
            return;
        }
        
        try {
            const records = JSON.parse(localStorage.getItem('travelRecords') || '[]');
            console.log('All records from localStorage:', records);
            
            const filteredRecords = records.filter(record => {
                const fileNumber = record.fileNumber || record.documentNumber || record.applicationNumber;
                console.log(`Record ${record.id} file number: ${fileNumber}, matches: ${fileNumber === selectedFileNumber}`);
                return fileNumber === selectedFileNumber;
            });
            
            console.log('Filtered records:', filteredRecords);
            this.displayRecords(filteredRecords);
        } catch (error) {
            console.error('根据文件编号筛选记录失败:', error);
            this.showAlert('筛选记录失败', 'warning');
        }
    }

    displayRecords(records) {
        const recordList = document.getElementById('recordList');
        recordList.innerHTML = '';

        console.log('=== Settlement displayRecords调试信息 ===');
        console.log('Records to display:', records);

        if (records.length === 0) {
            recordList.innerHTML = '<div class="alert alert-warning">暂无出差申请记录</div>';
            return;
        }

        records.forEach((record, index) => {
            console.log(`Record ${index} fields:`, {
                fileNumber: record.fileNumber,
                documentNumber: record.documentNumber,
                applicationNumber: record.applicationNumber,
                travelRegion: record.travelRegion,
                destination: record.destination,
                totalBudget: record.totalBudget,
                totalCost: record.totalCost,
                startDate: record.startDate,
                endDate: record.endDate,
                travelDays: record.travelDays
            });

            const recordItem = document.createElement('div');
            recordItem.className = 'record-item';
            recordItem.dataset.index = index;
            
            // 使用正确的字段名称
            const fileNumber = record.fileNumber || record.documentNumber || record.applicationNumber || '未设置';
            const destination = record.travelRegion || record.destination || 'undefined';
            const totalBudget = record.totalBudget || record.totalCost || 0;
            const travelDays = record.travelDays || this.calculateTravelDays(record.startDate, record.endDate);
            
            // 确保travelDays是数字类型
            const travelDaysNum = parseFloat(travelDays) || 0;
            
            recordItem.innerHTML = `
                <div class="record-title">${record.applicantName} - ${destination}</div>
                <div class="record-info">
                    <div>文件番号: ${fileNumber}</div>
                    <div>出差日期: ${record.startDate} ~ ${record.endDate}</div>
                    <div>出差天数: ${travelDaysNum.toFixed(2)}天</div>
                    <div>预算金额: ¥${parseInt(totalBudget).toLocaleString()}</div>
                </div>
            `;

            recordItem.addEventListener('click', () => {
                this.toggleRecordSelection(recordItem, record);
            });

            recordList.appendChild(recordItem);
        });
    }

    calculateTravelDays(startDate, endDate) {
        if (!startDate || !endDate) return 0;
        const start = new Date(startDate);
        const end = new Date(endDate);
        const diffTime = Math.abs(end - start);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1; // 包含开始和结束日期
        return diffDays;
    }

    toggleRecordSelection(recordItem, record) {
        const isSelected = recordItem.classList.contains('selected');
        
        console.log('=== toggleRecordSelection调试信息 ===');
        console.log('Record being toggled:', record);
        console.log('Is currently selected:', isSelected);
        
        if (isSelected) {
            recordItem.classList.remove('selected');
            this.selectedRecords = this.selectedRecords.filter(r => r.id !== record.id);
        } else {
            recordItem.classList.add('selected');
            this.selectedRecords.push(record);
        }
        
        console.log('Selected records after toggle:', this.selectedRecords);
        console.log('Selected records count:', this.selectedRecords.length);
    }

    loadSelectedRecords() {
        console.log('=== loadSelectedRecords调试信息 ===');
        console.log('Selected records:', this.selectedRecords);
        console.log('Selected records count:', this.selectedRecords.length);
        
        if (this.selectedRecords.length === 0) {
            this.showAlert('请至少选择一个出差申请记录', 'warning');
            return;
        }

        // 检查是否为相同文件番号 - 修复字段名称问题
        const fileNumbers = [...new Set(this.selectedRecords.map(r => {
            const fileNumber = r.fileNumber || r.documentNumber || r.applicationNumber;
            console.log(`Record ${r.id} file number:`, fileNumber);
            return fileNumber;
        }))];
        
        console.log('Unique file numbers:', fileNumbers);
        
        if (fileNumbers.length > 1 || !fileNumbers[0]) {
            this.showAlert('请选择相同文件番号的记录进行清算', 'warning');
            return;
        }

        console.log('Proceeding to merge records data...');
        this.mergeRecordsData();
        this.showSettlementForm();
    }

    mergeRecordsData() {
        if (this.selectedRecords.length === 0) return;

        console.log('=== mergeRecordsData调试信息 ===');
        console.log('Selected records to merge:', this.selectedRecords);

        // 合并基本信息（取第一条记录的信息）
        const firstRecord = this.selectedRecords[0];
        
        // 计算总出差天数和日期范围
        const allDates = this.selectedRecords.flatMap(record => {
            const start = new Date(record.startDate);
            const end = new Date(record.endDate);
            return [start, end];
        });
        
        const startDate = new Date(Math.min(...allDates));
        const endDate = new Date(Math.max(...allDates));
        const totalDays = this.selectedRecords.reduce((sum, record) => {
            const days = record.travelDays || this.calculateTravelDays(record.startDate, record.endDate);
            return sum + parseFloat(days) || 0; // 修复：使用parseFloat而不是parseInt
        }, 0);

        // 合并出差地区 - 支持多种字段名
        const destinations = [...new Set(this.selectedRecords.map(r => 
            r.travelRegion || r.travelDestination || r.destination || '未知目的地'
        ))].join('、');
        
        // 合并出差目的 - 支持多种字段名
        const purposes = [...new Set(this.selectedRecords.map(r => 
            r.purpose || r.travelPurpose || '出差'
        ))].join('；');

        // 获取文件编号 - 修复字段名称
        const fileNumber = firstRecord.fileNumber || firstRecord.documentNumber || firstRecord.applicationNumber;

        this.settlementData = {
            employeeName: firstRecord.applicantName,
            department: firstRecord.department,
            fileNumber: fileNumber, // 修复：使用fileNumber而不是applicationNumber
            destination: destinations,
            startDate: startDate.toISOString().split('T')[0],
            endDate: endDate.toISOString().split('T')[0],
            durationInDays: totalDays,
            purpose: purposes,
            submissionDate: document.getElementById('submissionDate').value
        };

        console.log('Merged settlement data:', this.settlementData);

        // 生成行程表数据
        this.generateItineraryData();
        
        // 计算费用汇总
        this.calculateInitialCosts();
    }

    generateItineraryData() {
        this.itineraryData = [];
        
        this.selectedRecords.forEach(record => {
            // 从记录中提取行程信息
            const startDate = new Date(record.startDate);
            const endDate = new Date(record.endDate);
            
            // 添加出发行程
            this.itineraryData.push({
                date: this.formatDate(startDate),
                route: `${record.departure || '出发地'} - ${record.destination}`,
                transport: record.transportMode || '飞机'
            });
            
            // 如果有多天，添加返程
            if (record.travelDays > 1) {
                this.itineraryData.push({
                    date: this.formatDate(endDate),
                    route: `${record.destination} - ${record.departure || '出发地'}`,
                    transport: record.transportMode || '飞机'
                });
            }
        });
    }

    calculateInitialCosts() {
        // 汇总所有记录的费用 - 支持多种字段名
        const totalCosts = this.selectedRecords.reduce((sum, record) => {
            return {
                airfare: sum.airfare + (parseFloat(record.airfare) || parseFloat(record.flightCost) || 0),
                trainTicket: sum.trainTicket + (parseFloat(record.trainTicket) || parseFloat(record.trainCost) || 0),
                accommodationFee: sum.accommodationFee + (parseFloat(record.accommodationFee) || parseFloat(record.accommodationCost) || 0),
                dailyAllowance: sum.dailyAllowance + (parseFloat(record.dailyAllowance) || 0),
                transportationCost: sum.transportationCost + (parseFloat(record.transportationCost) || 0)
            };
        }, {
            airfare: 0,
            trainTicket: 0,
            accommodationFee: 0,
            dailyAllowance: 0,
            transportationCost: 0
        });

        console.log('=== calculateInitialCosts调试信息 ===');
        console.log('Selected records for cost calculation:', this.selectedRecords);
        console.log('Calculated total costs:', totalCosts);

        // 设置表单值
        document.getElementById('flightTicket').value = totalCosts.airfare.toFixed(2);
        document.getElementById('trainOrCar').value = (totalCosts.trainTicket + totalCosts.transportationCost).toFixed(2);
        document.getElementById('accommodationCost').value = totalCosts.accommodationFee.toFixed(2);
        document.getElementById('dailyAllowance').value = totalCosts.dailyAllowance.toFixed(2);
        document.getElementById('advancePayment').value = '0.00';
    }

    showSettlementForm() {
        // 填充基本信息
        Object.keys(this.settlementData).forEach(key => {
            const element = document.getElementById(key);
            if (element) {
                element.value = this.settlementData[key];
            }
        });

        // 显示表单区域
        document.getElementById('settlementForm').style.display = 'block';
        document.getElementById('itinerarySection').style.display = 'block';
        document.getElementById('costSection').style.display = 'block';

        // 渲染行程表
        this.renderItineraryTable();
        
        // 计算费用
        this.calculateCosts();
    }

    renderItineraryTable() {
        const tbody = document.getElementById('itineraryTableBody');
        tbody.innerHTML = '';

        this.itineraryData.forEach((item, index) => {
            this.addItineraryRowWithData(item, index);
        });
    }

    addItineraryRow() {
        this.addItineraryRowWithData({
            date: '',
            route: '',
            transport: ''
        });
    }

    addItineraryRowWithData(data = {}, index = null) {
        const tbody = document.getElementById('itineraryTableBody');
        const row = document.createElement('tr');
        
        if (index === null) {
            index = this.itineraryData.length;
            this.itineraryData.push(data);
        }

        row.innerHTML = `
            <td><input type="date" value="${data.date || ''}" onchange="settlementManager.updateItinerary(${index}, 'date', this.value)"></td>
            <td><input type="text" value="${data.route || ''}" placeholder="出发地 - 目的地" onchange="settlementManager.updateItinerary(${index}, 'route', this.value)"></td>
            <td>
                <select onchange="settlementManager.updateItinerary(${index}, 'transport', this.value)">
                    <option value="飞机" ${data.transport === '飞机' ? 'selected' : ''}>飞机</option>
                    <option value="火车" ${data.transport === '火车' ? 'selected' : ''}>火车</option>
                    <option value="汽车" ${data.transport === '汽车' ? 'selected' : ''}>汽车</option>
                    <option value="其他" ${data.transport === '其他' ? 'selected' : ''}>其他</option>
                </select>
            </td>
            <td><button type="button" onclick="settlementManager.removeItineraryRow(${index})" class="btn btn-sm btn-danger">删除</button></td>
        `;

        tbody.appendChild(row);
    }

    updateItinerary(index, field, value) {
        if (this.itineraryData[index]) {
            this.itineraryData[index][field] = value;
        }
    }

    removeItineraryRow(index) {
        this.itineraryData.splice(index, 1);
        this.renderItineraryTable();
    }

    calculateCosts() {
        const flightTicket = parseFloat(document.getElementById('flightTicket').value) || 0;
        const trainOrCar = parseFloat(document.getElementById('trainOrCar').value) || 0;
        const accommodationCost = parseFloat(document.getElementById('accommodationCost').value) || 0;
        const dailyAllowance = parseFloat(document.getElementById('dailyAllowance').value) || 0;
        const advancePayment = parseFloat(document.getElementById('advancePayment').value) || 0;

        const transportationTotal = flightTicket + trainOrCar;
        const totalReimbursement = transportationTotal + accommodationCost + dailyAllowance;
        const amountDue = totalReimbursement - advancePayment;

        // 更新显示 - 安全地更新，检查元素是否存在
        const transportationTotalEl = document.getElementById('transportationTotal');
        const accommodationTotalEl = document.getElementById('accommodationTotal');
        const allowanceTotalEl = document.getElementById('allowanceTotal');
        const totalReimbursementEl = document.getElementById('totalReimbursement');
        const advanceTotalEl = document.getElementById('advanceTotal');
        const amountDueEl = document.getElementById('amountDue');
        
        if (transportationTotalEl) transportationTotalEl.textContent = `¥${transportationTotal.toFixed(2)}`;
        if (accommodationTotalEl) accommodationTotalEl.textContent = `¥${accommodationCost.toFixed(2)}`;
        if (allowanceTotalEl) allowanceTotalEl.textContent = `¥${dailyAllowance.toFixed(2)}`;
        if (totalReimbursementEl) totalReimbursementEl.textContent = `¥${totalReimbursement.toFixed(2)}`;
        if (advanceTotalEl) advanceTotalEl.textContent = `¥${advancePayment.toFixed(2)}`;
        if (amountDueEl) amountDueEl.textContent = `¥${amountDue.toFixed(2)}`;

        // 更新结算数据
        this.settlementData.transportationCost = {
            flightTicket: flightTicket,
            trainOrCar: trainOrCar
        };
        this.settlementData.accommodationCost = accommodationCost;
        this.settlementData.dailyAllowance = dailyAllowance;
        this.settlementData.totalReimbursement = totalReimbursement;
        this.settlementData.advancePayment = advancePayment;
        this.settlementData.amountDue = amountDue;
    }

    // 保存清算申请到本地存储
    saveSettlement() {
        console.log('=== saveSettlement 方法被调用 ===');
        console.log('当前时间:', new Date().toISOString());
        console.log('this对象:', this);
        console.log('编辑模式:', this.isEditMode);
        console.log('编辑记录ID:', this.editRecordId);
        
        try {
            // 验证表单
            console.log('开始验证表单');
            const isValid = this.validateForm();
            console.log('表单验证结果:', isValid);
            
            if (!isValid) {
                console.log('表单验证失败，停止保存');
                return;
            }
            console.log('表单验证通过，继续保存');

            // 收集表单数据
            console.log('开始收集表单数据');
            const settlementData = this.collectFormData();
            console.log('收集到的表单数据:', settlementData);
            
            // 获取现有的清算记录
            const existingSettlements = JSON.parse(localStorage.getItem('settlementRecords') || '[]');
            console.log('现有清算记录数量:', existingSettlements.length);
            
            if (this.isEditMode && this.editRecordId) {
                // 编辑模式：更新现有记录
                console.log('编辑模式：更新现有记录');
                const recordIndex = existingSettlements.findIndex(record => record.id === this.editRecordId);
                if (recordIndex !== -1) {
                    // 保留原始创建时间，只更新更新时间
                    settlementData.id = this.editRecordId;
                    settlementData.createdAt = existingSettlements[recordIndex].createdAt;
                    settlementData.updatedAt = new Date().toISOString();
                    
                    existingSettlements[recordIndex] = settlementData;
                    console.log('记录已更新，索引:', recordIndex);
                    
                    this.showAlert('清算申请已更新成功！', 'success');
                } else {
                    console.log('未找到要编辑的记录，ID:', this.editRecordId);
                    this.showAlert('未找到要编辑的记录', 'error');
                    return;
                }
            } else {
                // 新建模式：添加新记录
                console.log('新建模式：添加新记录');
                // 生成唯一ID
                settlementData.id = 'ST' + Date.now();
                settlementData.createdAt = new Date().toISOString();
                settlementData.updatedAt = new Date().toISOString();
                console.log('添加ID和时间戳后的数据:', settlementData);
                
                // 添加新记录
                existingSettlements.push(settlementData);
                console.log('添加新记录后的总数量:', existingSettlements.length);
                
                this.showAlert('清算申请已保存成功！', 'success');
            }
            
            // 保存到本地存储
            localStorage.setItem('settlementRecords', JSON.stringify(existingSettlements));
            console.log('数据已保存到 localStorage');
            
            console.log('=== 保存完成 ===');
            
            // 保存完成后跳转到清算记录页面
            setTimeout(() => {
                window.location.href = 'settlement_records.html';
            }, 1500);
            
        } catch (error) {
            console.error('=== 保存清算申请失败 ===');
            console.error('错误详情:', error);
            console.error('错误堆栈:', error.stack);
            this.showAlert('保存失败，请重试: ' + error.message, 'error');
        }
    }

    // 收集表单数据
    collectFormData() {
        console.log('=== 开始收集表单数据 ===');
        
        // 安全获取元素值的辅助函数
        const getElementValue = (id, defaultValue = '') => {
            const element = document.getElementById(id);
            if (!element) {
                console.warn(`元素 ${id} 不存在`);
                return defaultValue;
            }
            console.log(`${id}: ${element.value}`);
            return element.value;
        };
        
        const getElementFloatValue = (id, defaultValue = 0) => {
            const element = document.getElementById(id);
            if (!element) {
                console.warn(`元素 ${id} 不存在`);
                return defaultValue;
            }
            const value = parseFloat(element.value) || defaultValue;
            console.log(`${id}: ${value}`);
            return value;
        };

        const formData = {
            // 基本信息
            applicantName: getElementValue('employeeName'),
            department: getElementValue('department'),
            fileNumber: getElementValue('fileNumber'),
            destination: getElementValue('destination'),
            startDate: getElementValue('startDate'),
            endDate: getElementValue('endDate'),
            totalDays: parseInt(getElementValue('durationInDays', '0')) || 0,
            travelPurpose: getElementValue('purpose'),
            submissionDate: getElementValue('submissionDate'),
            status: getElementValue('status', 'draft'), // 获取用户选择的状态
            
            // 行程表
            itinerary: [],
            
            // 费用信息 - 使用正确的字段名
            totalAmount: 0, // 将在下面计算
            flightTicket: getElementFloatValue('flightTicket'),
            trainOrCar: getElementFloatValue('trainOrCar'),
            accommodationCost: getElementFloatValue('accommodationCost'),
            dailyAllowance: getElementFloatValue('dailyAllowance'),
            advancePayment: getElementFloatValue('advancePayment'),
            
            // 计算字段
            transportationTotal: 0,
            totalReimbursement: 0,
            amountDue: 0
        };

        console.log('基本表单数据收集完成:', formData);

        // 收集行程表数据 - 直接从itineraryData获取
        console.log(`行程表数据数量: ${this.itineraryData.length}`);
        console.log('行程表数据:', this.itineraryData);
        
        formData.itinerary = this.itineraryData.filter(item => item.date && item.route);
        console.log(`过滤后的有效行程数据: ${formData.itinerary.length} 条`);

        // 计算费用
        formData.transportationTotal = formData.flightTicket + formData.trainOrCar;
        formData.totalReimbursement = formData.transportationTotal + formData.accommodationCost + formData.dailyAllowance;
        formData.amountDue = formData.totalReimbursement - formData.advancePayment;
        formData.totalAmount = formData.totalReimbursement;

        console.log('=== 表单数据收集完成 ===');
        console.log('最终数据:', formData);
        
        return formData;
    }



    resetForm() {
        this.selectedRecords = [];
        this.settlementData = {};
        this.itineraryData = [];
        
        // 隐藏表单
        document.getElementById('settlementForm').style.display = 'none';
        document.getElementById('itinerarySection').style.display = 'none';
        document.getElementById('costSection').style.display = 'none';
        
        // 清除选择状态
        document.querySelectorAll('.record-item.selected').forEach(item => {
            item.classList.remove('selected');
        });
        
        // 重置筛选
        document.getElementById('fileNumberFilter').value = '';
        this.loadTravelRecords();
        
        this.showAlert('表单已重置', 'info');
    }

    exportToExcel() {
        if (!this.validateForm()) return;

        const data = this.prepareExportData();
        
        // 创建工作簿
        const wb = XLSX.utils.book_new();
        
        // 创建基本信息工作表
        const basicInfo = [
            ['出差清算申请书'],
            [''],
            ['申请人姓名', data.employeeName],
            ['部门', data.department],
            ['文件番号', data.fileNumber], // 修复：使用fileNumber
            ['出差地区', data.destination],
            ['开始日期', data.startDate],
            ['结束日期', data.endDate],
            ['出差天数', data.durationInDays],
            ['出差目的', data.purpose],
            ['提交日期', data.submissionDate]
        ];
        
        const ws1 = XLSX.utils.aoa_to_sheet(basicInfo);
        XLSX.utils.book_append_sheet(wb, ws1, '基本信息');
        
        // 创建行程表工作表
        const itineraryHeader = [['日期', '路线', '交通工具']];
        const itineraryRows = data.itinerary.map(item => [item.date, item.route, item.transport]);
        const itineraryData = itineraryHeader.concat(itineraryRows);
        
        const ws2 = XLSX.utils.aoa_to_sheet(itineraryData);
        XLSX.utils.book_append_sheet(wb, ws2, '行程表');
        
        // 创建费用清算工作表
        const costData = [
            ['费用清算'],
            [''],
            ['机票费用', data.transportationCost.flightTicket],
            ['火车/汽车费用', data.transportationCost.trainOrCar],
            ['住宿费', data.accommodationCost],
            ['日当', data.dailyAllowance],
            ['总报销金额', data.totalReimbursement],
            ['预支金额', data.advancePayment],
            ['应付金额', data.amountDue]
        ];
        
        const ws3 = XLSX.utils.aoa_to_sheet(costData);
        XLSX.utils.book_append_sheet(wb, ws3, '费用清算');
        
        // 导出文件
        const fileName = `出差清算申请_${data.employeeName}_${data.fileNumber}_${new Date().toISOString().split('T')[0]}.xlsx`;
        XLSX.writeFile(wb, fileName);
        
        this.showAlert('Excel文件导出成功', 'info');
    }

    exportToMarkdown() {
        if (!this.validateForm()) return;

        const data = this.prepareExportData();
        
        let markdown = `# 出差清算申请书\n\n`;
        markdown += `## 基本信息\n\n`;
        markdown += `| 项目 | 内容 |\n`;
        markdown += `|------|------|\n`;
        markdown += `| 申请人姓名 | ${data.employeeName} |\n`;
        markdown += `| 部门 | ${data.department} |\n`;
        markdown += `| 文件番号 | ${data.fileNumber} |\n`;
        markdown += `| 出差地区 | ${data.destination} |\n`;
        markdown += `| 开始日期 | ${data.startDate} |\n`;
        markdown += `| 结束日期 | ${data.endDate} |\n`;
        markdown += `| 出差天数 | ${data.durationInDays}天 |\n`;
        markdown += `| 出差目的 | ${data.purpose} |\n`;
        markdown += `| 提交日期 | ${data.submissionDate} |\n\n`;
        
        markdown += `## 行程表\n\n`;
        markdown += `| 日期 | 路线 | 交通工具 |\n`;
        markdown += `|------|------|----------|\n`;
        data.itinerary.forEach(item => {
            markdown += `| ${item.date} | ${item.route} | ${item.transport} |\n`;
        });
        
        markdown += `\n## 费用清算\n\n`;
        markdown += `| 费用项目 | 金额 |\n`;
        markdown += `|----------|------|\n`;
        markdown += `| 机票费用 | ¥${data.transportationCost.flightTicket.toFixed(2)} |\n`;
        markdown += `| 火车/汽车费用 | ¥${data.transportationCost.trainOrCar.toFixed(2)} |\n`;
        markdown += `| 住宿费 | ¥${data.accommodationCost.toFixed(2)} |\n`;
        markdown += `| 日当 | ¥${data.dailyAllowance.toFixed(2)} |\n`;
        markdown += `| **总报销金额** | **¥${data.totalReimbursement.toFixed(2)}** |\n`;
        markdown += `| 预支金额 | ¥${data.advancePayment.toFixed(2)} |\n`;
        markdown += `| **应付金额** | **¥${data.amountDue.toFixed(2)}** |\n`;
        
        // 下载Markdown文件
        const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `出差清算申请_${data.employeeName}_${data.fileNumber}_${new Date().toISOString().split('T')[0]}.md`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        this.showAlert('Markdown文件导出成功', 'info');
    }

    prepareExportData() {
        return {
            employeeName: document.getElementById('employeeName').value,
            department: document.getElementById('department').value,
            fileNumber: document.getElementById('fileNumber').value, // 修复：使用fileNumber
            destination: document.getElementById('destination').value,
            startDate: document.getElementById('startDate').value,
            endDate: document.getElementById('endDate').value,
            durationInDays: parseInt(document.getElementById('durationInDays').value),
            purpose: document.getElementById('purpose').value,
            submissionDate: document.getElementById('submissionDate').value,
            itinerary: this.itineraryData.filter(item => item.date && item.route),
            transportationCost: {
                flightTicket: parseFloat(document.getElementById('flightTicket').value) || 0,
                trainOrCar: parseFloat(document.getElementById('trainOrCar').value) || 0
            },
            accommodationCost: parseFloat(document.getElementById('accommodationCost').value) || 0,
            dailyAllowance: parseFloat(document.getElementById('dailyAllowance').value) || 0,
            totalReimbursement: parseFloat(document.getElementById('totalReimbursement').textContent.replace('¥', '')) || 0,
            advancePayment: parseFloat(document.getElementById('advancePayment').value) || 0,
            amountDue: parseFloat(document.getElementById('amountDue').textContent.replace('¥', '')) || 0
        };
    }

    validateForm() {
        // 在编辑模式下不检查selectedRecords
        if (!this.isEditMode && this.selectedRecords.length === 0) {
            this.showAlert('请先选择出差申请记录', 'warning');
            return false;
        }

        const requiredFields = [
            {id: 'employeeName', name: '申请人姓名'},
            {id: 'department', name: '部门'},
            {id: 'fileNumber', name: '申请编号'},
            {id: 'submissionDate', name: '提交日期'}
        ];
        
        for (const field of requiredFields) {
            const element = document.getElementById(field.id);
            console.log(`验证字段 ${field.id}:`, element.value);
            if (!element.value.trim()) {
                console.log(`字段 ${field.id} 验证失败`);
                this.showAlert(`请填写${field.name}`, 'warning');
                element.focus();
                return false;
            }
        }

        if (this.itineraryData.filter(item => item.date && item.route).length === 0) {
            this.showAlert('请至少添加一条行程记录', 'warning');
            return false;
        }

        return true;
    }

    formatDate(date) {
        return date.toISOString().split('T')[0];
    }

    showAlert(message, type = 'info') {
        // 创建提示框
        const alert = document.createElement('div');
        alert.className = `alert alert-${type}`;
        alert.textContent = message;
        
        // 插入到页面顶部 - 使用正确的容器选择器
        const container = document.querySelector('.container');
        if (container) {
            container.insertBefore(alert, container.firstChild);
            
            // 3秒后自动移除
            setTimeout(() => {
                if (alert.parentNode) {
                    alert.parentNode.removeChild(alert);
                }
            }, 3000);
        } else {
            // 如果找不到容器，直接显示在body中
            document.body.insertBefore(alert, document.body.firstChild);
            
            // 3秒后自动移除
            setTimeout(() => {
                if (alert.parentNode) {
                    alert.parentNode.removeChild(alert);
                }
            }, 3000);
        }
    }
}

// 初始化管理器
let settlementManager;

document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM 加载完成，开始初始化 TravelSettlementManager');
    settlementManager = new TravelSettlementManager();
    console.log('TravelSettlementManager 初始化完成:', settlementManager);
    
    // 额外检查保存按钮（已注释掉，因为已经在类内部绑定）
/*
const saveBtn = document.getElementById('saveSettlement');
console.log('保存按钮检查:', saveBtn);
if (saveBtn) {
    console.log('保存按钮存在，添加额外的点击监听器');
    saveBtn.onclick = function() {
        console.log('通过onclick触发保存');
        if (settlementManager) {
            settlementManager.saveSettlement();
        } else {
            console.error('settlementManager未初始化');
        }
    };
} else {
    console.error('找不到保存按钮');
}
*/
});

// 加载XLSX库
if (typeof XLSX === 'undefined') {
    const script = document.createElement('script');
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';
    document.head.appendChild(script);
}