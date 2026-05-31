(function () {
    const EMPLOYEE_KEY = "employees";
    const LEAVE_KEY = "leaveRecords";
    const MONTHLY_CREDIT_KEY = "monthlyLeaveCredits";

    const MONTHLY_CREDIT = 1.5;
    const DEFAULT_CREDITS = 0;

    function getEmployees() {
        return JSON.parse(localStorage.getItem(EMPLOYEE_KEY)) || [];
    }

    function saveEmployees(data) {
        localStorage.setItem(EMPLOYEE_KEY, JSON.stringify(data));
    }

    function getLeaveRecords() {
        return JSON.parse(localStorage.getItem(LEAVE_KEY)) || [];
    }

    function saveLeaveRecords(data) {
        localStorage.setItem(LEAVE_KEY, JSON.stringify(data));
    }

    function getMonthlyCreditTracker() {
        return JSON.parse(localStorage.getItem(MONTHLY_CREDIT_KEY)) || {};
    }

    function saveMonthlyCreditTracker(data) {
        localStorage.setItem(MONTHLY_CREDIT_KEY, JSON.stringify(data));
    }

    function getCurrentMonthKey() {
        const now = new Date();
        return `${now.getFullYear()}-${now.getMonth() + 1}`;
    }

    function getTodayDate() {
        return new Date().toISOString().split("T")[0];
    }

    function normalizeEmployeeCredits() {
        const employees = getEmployees();
        let updated = false;

        employees.forEach(emp => {
            const credits = Number(emp.credits);

            if (!Number.isFinite(credits)) {
                emp.credits = DEFAULT_CREDITS;
                updated = true;
            } else {
                emp.credits = credits;
            }
        });

        if (updated) {
            saveEmployees(employees);
        }
    }

    function applyMonthlyCredits() {
        const employees = getEmployees();
        const tracker = getMonthlyCreditTracker();
        const monthKey = getCurrentMonthKey();

        if (tracker[monthKey]) return;

        employees.forEach(emp => {
            emp.credits = Number(emp.credits || 0) + MONTHLY_CREDIT;
        });

        tracker[monthKey] = true;

        saveEmployees(employees);
        saveMonthlyCreditTracker(tracker);
    }

    function populateEmployeeDropdown() {
        const leaveSelect = document.getElementById("employeeSelect");
        const creditSelect = document.getElementById("creditEmployeeSelect");

        const employees = getEmployees();

        const options = [`
            <option value="">Select Employee</option>
        `];

        employees.forEach(emp => {
            options.push(`
                <option value="${emp.empId}">
                    ${emp.empId} - ${emp.name} (${Number(emp.credits || 0).toFixed(1)} credits)
                </option>
            `);
        });

        if (leaveSelect) {
            leaveSelect.innerHTML = options.join("");
        }

        if (creditSelect) {
            creditSelect.innerHTML = options.join("");
        }
    }

    function renderCreditBalanceTable() {
        const tbody = document.getElementById("creditBalanceTableBody");
        if (!tbody) return;

        const employees = getEmployees();

        tbody.innerHTML = "";

        if (employees.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="5" style="text-align:center;">
                        No employees found
                    </td>
                </tr>
            `;
            return;
        }

        employees.forEach(emp => {
            tbody.innerHTML += `
                <tr>
                    <td>${emp.empId}</td>
                    <td>${emp.name}</td>
                    <td>${emp.role}</td>
                    <td>${emp.department}</td>
                    <td>${Number(emp.credits || 0).toFixed(1)}</td>
                </tr>
            `;
        });
    }

    function renderLeaveTable() {
        const tbody = document.getElementById("leaveTableBody");
        if (!tbody) return;

        const leaveRecords = getLeaveRecords();

        tbody.innerHTML = "";

        if (leaveRecords.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="8" style="text-align:center;">
                        No leave records found
                    </td>
                </tr>
            `;
            return;
        }

        leaveRecords.forEach(record => {
            tbody.innerHTML += `
                <tr>
                    <td>${record.empId}</td>
                    <td>${record.name}</td>
                    <td>${record.role}</td>
                    <td>${record.department}</td>
                    <td>${record.leaveDate}</td>
                    <td>${record.leaveDays}</td>
                    <td>${record.reason}</td>
                    <td>${Number(record.balance || 0).toFixed(1)}</td>
                </tr>
            `;
        });
    }

    function renderSummaryCards() {
        const employees = getEmployees();

        let totalCredits = 0;
        let positiveCount = 0;
        let negativeCount = 0;

        employees.forEach(emp => {
            const credits = Number(emp.credits || 0);

            totalCredits += credits;

            if (credits >= 0) {
                positiveCount++;
            } else {
                negativeCount++;
            }
        });

        document.getElementById("totalLeaveCredits").textContent =
            totalCredits.toFixed(1);

        document.getElementById("positiveBalanceCount").textContent =
            positiveCount;

        document.getElementById("negativeBalanceCount").textContent =
            negativeCount;
    }

    function refreshLeavePage() {
        populateEmployeeDropdown();
        renderCreditBalanceTable();
        renderLeaveTable();
        renderSummaryCards();
    }

    function handleCreditSubmit() {
        const form = document.getElementById("creditForm");

        if (!form) return;

        form.addEventListener("submit", function (e) {
            e.preventDefault();

            const empId = document.getElementById("creditEmployeeSelect").value;
            const creditAmount = Number(document.getElementById("creditAmount").value);
            const reason = document.getElementById("creditReason").value.trim();

            if (!Number.isFinite(creditAmount) || creditAmount <= 0) {
                alert("Enter a valid credit amount");
                return;
            }

            const employees = getEmployees();
            const leaveRecords = getLeaveRecords();
            const employee = employees.find(emp => emp.empId === empId);

            if (!employee) {
                alert("Employee not found");
                return;
            }

            employee.credits = Number(employee.credits || 0) + creditAmount;

            leaveRecords.push({
                empId: employee.empId,
                name: employee.name,
                role: employee.role,
                department: employee.department,
                leaveDate: getTodayDate(),
                leaveDays: `+${creditAmount.toFixed(1)} Credit`,
                reason,
                balance: Number(employee.credits)
            });

            saveEmployees(employees);
            saveLeaveRecords(leaveRecords);

            form.reset();
            refreshLeavePage();

            alert("Leave credits added successfully");
        });
    }

    function handleLeaveSubmit() {
        const form = document.getElementById("leaveForm");

        if (!form) return;

        form.addEventListener("submit", function (e) {
            e.preventDefault();

            const empId = document.getElementById("employeeSelect").value;
            const leaveDate = document.getElementById("leaveDate").value;
            const leaveDays = Number(document.getElementById("leaveDays").value);
            const reason = document.getElementById("leaveReason").value.trim();

            let employees = getEmployees();
            let leaveRecords = getLeaveRecords();

            const employee = employees.find(emp => emp.empId === empId);

            if (!employee) {
                alert("Employee not found");
                return;
            }

            const deduction = leaveDays === 1 ? 1.0 : 0.5;

            employee.credits =
                Number(employee.credits || 0) - deduction;

            leaveRecords.push({
                empId: employee.empId,
                name: employee.name,
                role: employee.role,
                department: employee.department,
                leaveDate,
                leaveDays: leaveDays === 1 ? "Full Day" : "Half Day",
                reason,
                balance: Number(employee.credits)
            });

            saveEmployees(employees);
            saveLeaveRecords(leaveRecords);

            form.reset();

            refreshLeavePage();

            alert("Leave applied successfully");
        });
    }

    function init() {
        normalizeEmployeeCredits();
        applyMonthlyCredits();
        refreshLeavePage();
        handleCreditSubmit();
        handleLeaveSubmit();
    }

    init();
})();
