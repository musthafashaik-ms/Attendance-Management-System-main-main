const OT_KEY = "otRecords";

function getOTRecords() {
    return JSON.parse(localStorage.getItem(OT_KEY)) || [];
}

function saveOTRecords(records) {
    localStorage.setItem(
        OT_KEY,
        JSON.stringify(records)
    );
}

const otForm =
    document.getElementById("otForm");

const otTableBody =
    document.getElementById("otTableBody");

function renderOTTable() {

    const records = getOTRecords();

    otTableBody.innerHTML = "";

    records.forEach((record,index)=>{

        otTableBody.innerHTML += `
            <tr>
                <td>${record.empId}</td>
                <td>${record.date}</td>
                <td>${record.hours}</td>
                <td>${record.mode}</td>

                <td>
                    <button
                        class="delete-btn"
                        onclick="deleteOT(${index})">
                        Delete
                    </button>
                </td>
            </tr>
        `;
    });
}

otForm.addEventListener("submit",function(e){

    e.preventDefault();

    const records = getOTRecords();

    records.push({
        empId:
            document.getElementById("otEmpId").value,

        date:
            document.getElementById("otDate").value,

        hours:
            document.getElementById("otHours").value,

        mode:
            document.getElementById("otMode").value
    });

    saveOTRecords(records);

    otForm.reset();

    renderOTTable();
});

window.deleteOT = function(index){

    const records = getOTRecords();

    records.splice(index,1);

    saveOTRecords(records);

    renderOTTable();
};

renderOTTable();