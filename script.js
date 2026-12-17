
// =====================================
// CAREPLUS - PATIENT MANAGEMENT SYSTEM
// =====================================

// LocalStorage key
const STORAGE_KEY = "carePlusPatients";

// Get HTML elements
const patientForm = document.getElementById("patientForm");
const patientName = document.getElementById("patientName");
const patientAge = document.getElementById("patientAge");
const patientGender = document.getElementById("patientGender");
const patientContact = document.getElementById("patientContact");
const patientDisease = document.getElementById("patientDisease");

const patientTableBody = document.getElementById("patientTableBody");
const patientSearch = document.getElementById("patientSearch");
const genderFilter = document.getElementById("genderFilter");

const patientSubmit = document.getElementById("patientSubmit");
const cancelEdit = document.getElementById("cancelEdit");
const patientFormTitle = document.getElementById("patient-form-title");

// Load saved patients
let patients = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");

// Track editing patient
let editingPatientId = null;


// =====================================
// SAVE PATIENTS TO LOCAL STORAGE
// =====================================

function savePatients() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(patients));
}


// =====================================
// DISPLAY PATIENTS
// =====================================

function displayPatients() {

    const searchText = patientSearch.value.trim().toLowerCase();
    const selectedGender = genderFilter.value;

    const filteredPatients = patients.filter(patient => {

        const matchesSearch =
            patient.name.toLowerCase().includes(searchText) ||
            patient.contact.includes(searchText) ||
            patient.disease.toLowerCase().includes(searchText) ||
            patient.id.toLowerCase().includes(searchText);

        const matchesGender =
            selectedGender === "" ||
            patient.gender === selectedGender;

        return matchesSearch && matchesGender;
    });

    patientTableBody.replaceChildren();

    if (filteredPatients.length === 0) {

        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 7;
        cell.textContent = patients.length === 0
            ? "No patients registered yet."
            : "No matching patients found.";

        row.appendChild(cell);
        patientTableBody.appendChild(row);

        return;
    }

    filteredPatients.forEach(patient => {

        const row = document.createElement("tr");

        const values = [
            patient.id,
            patient.name,
            patient.age,
            patient.gender,
            patient.contact,
            patient.disease
        ];

        values.forEach(value => {

            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);

        });

        // Action buttons
        const actionCell = document.createElement("td");

        const editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.type = "button";
        editButton.style.margin = "3px";
        editButton.style.padding = "8px 12px";

        editButton.addEventListener("click", () => {
            editPatient(patient.id);
        });

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.type = "button";
        deleteButton.style.background = "#dc3545";
        deleteButton.style.margin = "3px";
        deleteButton.style.padding = "8px 12px";

        deleteButton.addEventListener("click", () => {
            deletePatient(patient.id);
        });

        actionCell.append(editButton, deleteButton);
        row.appendChild(actionCell);

        patientTableBody.appendChild(row);

    });

}


// =====================================
// REGISTER PATIENT
// =====================================

patientForm.addEventListener("submit", function(event) {

    event.preventDefault();

    // Get form values
    const name = patientName.value.trim();
    const age = Number(patientAge.value);
    const gender = patientGender.value;
    const contact = patientContact.value.trim();
    const disease = patientDisease.value.trim();

    // Frontend validation
    if (name.length < 2) {
        alert("Please enter a valid patient name.");
        patientName.focus();
        return;
    }

    if (!Number.isInteger(age) || age < 1 || age > 120) {
        alert("Please enter an age between 1 and 120.");
        patientAge.focus();
        return;
    }

    if (!gender) {
        alert("Please select gender.");
        patientGender.focus();
        return;
    }

    if (!/^[0-9]{10}$/.test(contact)) {
        alert("Please enter a valid 10-digit contact number.");
        patientContact.focus();
        return;
    }

    if (!disease) {
        alert("Please enter the health concern.");
        patientDisease.focus();
        return;
    }

    // Check duplicate contact number
    const duplicateContact = patients.some(patient =>
        patient.contact === contact &&
        patient.id !== editingPatientId
    );

    if (duplicateContact) {
        alert("This contact number is already registered.");
        patientContact.focus();
        return;
    }

    if (editingPatientId) {

        // Update existing patient
        patients = patients.map(patient => {

            if (patient.id === editingPatientId) {

                return {
                    ...patient,
                    name,
                    age,
                    gender,
                    contact,
                    disease
                };

            }

            return patient;

        });

        alert("Patient details updated successfully!");

    } else {

        // Register new patient
        const newPatient = {

            id: "CP" + Date.now(),
            name,
            age,
            gender,
            contact,
            disease

        };

        patients.push(newPatient);

        alert("Patient registered successfully!");

    }

    // Save and refresh
    savePatients();
    displayPatients();

    resetPatientForm();

});


// =====================================
// EDIT PATIENT
// =====================================

function editPatient(id) {

    const patient = patients.find(patient => patient.id === id);

    if (!patient) return;

    editingPatientId = id;

    patientName.value = patient.name;
    patientAge.value = patient.age;
    patientGender.value = patient.gender;
    patientContact.value = patient.contact;
    patientDisease.value = patient.disease;

    patientFormTitle.textContent = "Edit Patient Details";
    patientSubmit.textContent = "Update Patient";

    cancelEdit.style.display = "inline-block";

    patientForm.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });

}


// =====================================
// DELETE PATIENT
// =====================================

function deletePatient(id) {

    const patient = patients.find(patient => patient.id === id);

    if (!patient) return;

    const confirmation = confirm(
        "Are you sure you want to delete " + patient.name + "?"
    );

    if (!confirmation) return;

    patients = patients.filter(patient => patient.id !== id);

    savePatients();
    displayPatients();

    // Cancel edit if the deleted patient was being edited
    if (editingPatientId === id) {
        resetPatientForm();
    }

    alert("Patient deleted successfully!");

}


// =====================================
// RESET FORM
// =====================================

function resetPatientForm() {

    patientForm.reset();

    editingPatientId = null;

    patientFormTitle.textContent = "Register New Patient";
    patientSubmit.textContent = "Register Patient";

    cancelEdit.style.display = "none";

}


// Cancel editing
cancelEdit.addEventListener("click", resetPatientForm);


// =====================================
// SEARCH PATIENTS
// =====================================

patientSearch.addEventListener("input", displayPatients);


// =====================================
// FILTER BY GENDER
// =====================================

genderFilter.addEventListener("change", displayPatients);


// =====================================
// INITIALIZE APPLICATION
// =====================================

displayPatients();

// =====================================
// CAREPLUS - APPOINTMENT MANAGEMENT
// =====================================

const APPOINTMENT_STORAGE_KEY = "carePlusAppointments";

let appointments = JSON.parse(
    localStorage.getItem(APPOINTMENT_STORAGE_KEY) || "[]"
);

let editingAppointmentId = null;

// HTML elements
const appointmentForm = document.getElementById("appointmentForm");
const appointmentPatient = document.getElementById("appointmentPatient");
const appointmentDoctor = document.getElementById("appointmentDoctor");
const appointmentDate = document.getElementById("appointmentDate");
const appointmentTime = document.getElementById("appointmentTime");
const appointmentReason = document.getElementById("appointmentReason");

const appointmentTableBody = document.getElementById("appointmentTableBody");
const appointmentSearch = document.getElementById("appointmentSearch");
const appointmentStatusFilter = document.getElementById("appointmentStatusFilter");

const appointmentSubmit = document.getElementById("appointmentSubmit");
const cancelAppointmentEdit = document.getElementById("cancelAppointmentEdit");
const appointmentFormTitle = document.getElementById("appointment-form-title");


// =====================================
// SAVE APPOINTMENTS
// =====================================

function saveAppointments() {
    localStorage.setItem(
        APPOINTMENT_STORAGE_KEY,
        JSON.stringify(appointments)
    );
}


// =====================================
// POPULATE PATIENT DROPDOWN
// =====================================

function populateAppointmentPatients() {

    const selectedValue = appointmentPatient.value;

    appointmentPatient.replaceChildren();

    const defaultOption = document.createElement("option");
    defaultOption.value = "";
    defaultOption.textContent = "Select registered patient";

    appointmentPatient.appendChild(defaultOption);

    patients.forEach(patient => {

        const option = document.createElement("option");

        option.value = patient.id;
        option.textContent = patient.name + " (" + patient.id + ")";

        appointmentPatient.appendChild(option);

    });

    if (patients.some(patient => patient.id === selectedValue)) {
        appointmentPatient.value = selectedValue;
    }
}


// =====================================
// DISPLAY APPOINTMENTS
// =====================================

function displayAppointments() {

    const searchText = appointmentSearch.value.trim().toLowerCase();
    const selectedStatus = appointmentStatusFilter.value;

    const filteredAppointments = appointments.filter(appointment => {

        const matchesSearch =
            appointment.patientName.toLowerCase().includes(searchText) ||
            appointment.doctor.toLowerCase().includes(searchText) ||
            appointment.id.toLowerCase().includes(searchText);

        const matchesStatus =
            selectedStatus === "" ||
            appointment.status === selectedStatus;

        return matchesSearch && matchesStatus;

    });

    appointmentTableBody.replaceChildren();

    if (filteredAppointments.length === 0) {

        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 8;
        cell.textContent = "No matching appointments found.";

        row.appendChild(cell);
        appointmentTableBody.appendChild(row);

        return;
    }

    filteredAppointments.forEach(appointment => {

        const row = document.createElement("tr");

        const values = [
            appointment.id,
            appointment.patientName,
            appointment.doctor,
            appointment.date,
            appointment.time,
            appointment.reason
        ];

        values.forEach(value => {

            const cell = document.createElement("td");
            cell.textContent = value;

            row.appendChild(cell);

        });

        // STATUS DROPDOWN
        const statusCell = document.createElement("td");

        const statusSelect = document.createElement("select");

        ["Pending", "Confirmed", "Cancelled"].forEach(status => {

            const option = document.createElement("option");

            option.value = status;
            option.textContent = status;

            statusSelect.appendChild(option);

        });

        statusSelect.value = appointment.status;

        statusSelect.addEventListener("change", () => {

            updateAppointmentStatus(
                appointment.id,
                statusSelect.value
            );

        });

        statusCell.appendChild(statusSelect);
        row.appendChild(statusCell);

        // ACTION BUTTONS
        const actionCell = document.createElement("td");

        const editButton = document.createElement("button");

        editButton.textContent = "Edit";
        editButton.type = "button";
        editButton.addEventListener("click", () => {
            editAppointment(appointment.id);
        });

        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";
        deleteButton.type = "button";
        deleteButton.className = "appointment-delete";

        deleteButton.addEventListener("click", () => {
            deleteAppointment(appointment.id);
        });

        actionCell.append(editButton, deleteButton);

        row.appendChild(actionCell);

        appointmentTableBody.appendChild(row);

    });

}


// =====================================
// BOOK APPOINTMENT
// =====================================

appointmentForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const patientId = appointmentPatient.value;
    const doctor = appointmentDoctor.value;
    const date = appointmentDate.value;
    const time = appointmentTime.value;
    const reason = appointmentReason.value.trim();

    const patient = patients.find(
        patient => patient.id === patientId
    );

    if (!patient) {
        alert("Please register and select a valid patient first.");
        return;
    }

    if (!doctor || !date || !time || !reason) {
        alert("Please fill in all appointment details.");
        return;
    }

    const selectedDate = new Date(date + "T00:00:00");
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (selectedDate < today) {
        alert("Please select today or a future date.");
        return;
    }

    if (reason.length < 3) {
        alert("Please enter a valid appointment reason.");
        return;
    }

    if (editingAppointmentId) {

        appointments = appointments.map(appointment => {

            if (appointment.id === editingAppointmentId) {

                return {
                    ...appointment,
                    patientId,
                    patientName: patient.name,
                    doctor,
                    date,
                    time,
                    reason
                };

            }

            return appointment;

        });

        alert("Appointment updated successfully!");

    } else {

        const newAppointment = {

            id: "APT" + Date.now(),
            patientId,
            patientName: patient.name,
            doctor,
            date,
            time,
            reason,
            status: "Pending"

        };

        appointments.push(newAppointment);

        alert("Appointment booked successfully!");

    }

    saveAppointments();
    displayAppointments();
    resetAppointmentForm();

});


// =====================================
// UPDATE APPOINTMENT STATUS
// =====================================

function updateAppointmentStatus(id, newStatus) {

    appointments = appointments.map(appointment => {

        if (appointment.id === id) {

            return {
                ...appointment,
                status: newStatus
            };

        }

        return appointment;

    });

    saveAppointments();
    displayAppointments();

}


// =====================================
// EDIT APPOINTMENT
// =====================================

function editAppointment(id) {

    const appointment = appointments.find(
        appointment => appointment.id === id
    );

    if (!appointment) return;

    editingAppointmentId = id;

    populateAppointmentPatients();

    appointmentPatient.value = appointment.patientId;
    appointmentDoctor.value = appointment.doctor;
    appointmentDate.value = appointment.date;
    appointmentTime.value = appointment.time;
    appointmentReason.value = appointment.reason;

    appointmentFormTitle.textContent = "Edit Appointment";
    appointmentSubmit.textContent = "Update Appointment";

    cancelAppointmentEdit.style.display = "inline-block";

    appointmentForm.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });

}


// =====================================
// DELETE APPOINTMENT
// =====================================

function deleteAppointment(id) {

    const appointment = appointments.find(
        appointment => appointment.id === id
    );

    if (!appointment) return;

    if (!confirm("Delete this appointment?")) return;

    appointments = appointments.filter(
        appointment => appointment.id !== id
    );

    saveAppointments();
    displayAppointments();

    if (editingAppointmentId === id) {
        resetAppointmentForm();
    }

    alert("Appointment deleted successfully!");

}


// =====================================
// RESET APPOINTMENT FORM
// =====================================

function resetAppointmentForm() {

    appointmentForm.reset();

    editingAppointmentId = null;

    appointmentFormTitle.textContent = "Book New Appointment";
    appointmentSubmit.textContent = "Book Appointment";

    cancelAppointmentEdit.style.display = "none";

}


// =====================================
// EVENT LISTENERS
// =====================================

cancelAppointmentEdit.addEventListener(
    "click",
    resetAppointmentForm
);

appointmentSearch.addEventListener(
    "input",
    displayAppointments
);

appointmentStatusFilter.addEventListener(
    "change",
    displayAppointments
);


// =====================================
// INITIALIZE APPOINTMENTS
// =====================================

populateAppointmentPatients();
displayAppointments();

// =====================================
// CAREPLUS - DOCTOR MANAGEMENT
// =====================================

const doctorSearch = document.getElementById("doctorSearch");

const doctorSpecialization =
    document.getElementById("doctorSpecialization");

const resetDoctorFilter =
    document.getElementById("resetDoctorFilter");

const doctorCards =
    document.querySelectorAll(".doctor-card");

const doctorGrid =
    document.querySelector(".doctor-grid");


// =====================================
// SEARCH AND FILTER DOCTORS
// =====================================

function filterDoctors() {

    const searchText =
        doctorSearch.value.trim().toLowerCase();

    const selectedSpecialization =
        doctorSpecialization.value.toLowerCase();

    let visibleCount = 0;

    doctorCards.forEach(card => {

        const doctorName =
            card.querySelector("h3").textContent.toLowerCase();

        const specialization =
            card.querySelector("p").textContent.toLowerCase();

        const matchesName =
            doctorName.includes(searchText);

        const matchesSpecialization =
            selectedSpecialization === "" ||
            specialization === selectedSpecialization;

        if (matchesName && matchesSpecialization) {

            card.hidden = false;
            visibleCount++;

        } else {

            card.hidden = true;

        }

    });

    // Show message when no doctors are found
    let message = document.getElementById("noDoctorsMessage");

    if (!message) {

        message = document.createElement("div");

        message.id = "noDoctorsMessage";
        message.className = "no-doctors-message";

        message.textContent =
            "No doctors found. Try another search.";

        doctorGrid.appendChild(message);

    }

    message.hidden = visibleCount !== 0;

}


// =====================================
// RESET FILTERS
// =====================================

function resetDoctorFilters() {

    doctorSearch.value = "";
    doctorSpecialization.value = "";

    filterDoctors();

}


// =====================================
// EVENT LISTENERS
// =====================================

doctorSearch.addEventListener(
    "input",
    filterDoctors
);

doctorSpecialization.addEventListener(
    "change",
    filterDoctors
);

resetDoctorFilter.addEventListener(
    "click",
    resetDoctorFilters
);


// =====================================
// INITIALIZE DOCTOR MANAGEMENT
// =====================================

filterDoctors();

// ==================================
// BILLING MANAGEMENT
// ==================================

const BILL_STORAGE_KEY = "carePlusBills";

let bills = JSON.parse(localStorage.getItem(BILL_STORAGE_KEY)) || [];

const billPatient = document.getElementById("billPatient");
const billForm = document.getElementById("billForm");
const billTotal = document.getElementById("billTotal");
const invoicePreview = document.getElementById("invoicePreview");
const billingHistoryBody = document.getElementById("billingHistoryBody");

const chargeInputs = [
    document.getElementById("consultationFee"),
    document.getElementById("medicineCharges"),
    document.getElementById("roomCharges"),
    document.getElementById("otherCharges")
];

function formatCurrency(amount) {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR"
    }).format(amount);
}

// Populate patient dropdown
function loadBillingPatients() {
    const selectedValue = billPatient.value;

    billPatient.innerHTML = '<option value="">Select Patient</option>';

    patients.forEach(patient => {
        const option = document.createElement("option");
        option.value = patient.id;
        option.textContent = patient.name;
        billPatient.appendChild(option);
    });

    billPatient.value = selectedValue;
}

// Calculate total automatically
function calculateBillTotal() {
    const total = chargeInputs.reduce((sum, input) => {
        const amount = Number(input.value);
        return sum + (Number.isFinite(amount) ? amount : 0);
    }, 0);

    billTotal.textContent = total.toFixed(2);
    return total;
}

chargeInputs.forEach(input => {
    input.addEventListener("input", calculateBillTotal);
});

// Display invoice history
function displayBillingHistory() {
    billingHistoryBody.innerHTML = "";

    bills.forEach(bill => {
        const row = document.createElement("tr");

        [bill.patientName, bill.date, formatCurrency(bill.total)]
            .forEach(value => {
                const cell = document.createElement("td");
                cell.textContent = value;
                row.appendChild(cell);
            });

        billingHistoryBody.appendChild(row);
    });

    if (bills.length === 0) {
        billingHistoryBody.innerHTML =
            '<tr><td colspan="3">No invoices generated yet.</td></tr>';
    }
}

// Generate invoice
billForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const patientId = billPatient.value;
    const patient = patients.find(p => String(p.id) === patientId);

    if (!patient) {
        alert("Please select a valid patient.");
        return;
    }

    const amounts = chargeInputs.map(input => Number(input.value));

    if (amounts.some(amount => !Number.isFinite(amount) || amount < 0)) {
        alert("Please enter valid, non-negative charges.");
        return;
    }

    const total = calculateBillTotal();

    const bill = {
        id: Date.now(),
        patientName: patient.name,
        date: new Date().toLocaleDateString("en-IN"),
        consultation: amounts[0],
        medicine: amounts[1],
        room: amounts[2],
        other: amounts[3],
        total: total
    };

    // Show invoice
    document.getElementById("invoicePatient").textContent = bill.patientName;
    document.getElementById("invoiceDate").textContent = bill.date;
    document.getElementById("invoiceConsultation").textContent = formatCurrency(bill.consultation);
    document.getElementById("invoiceMedicine").textContent = formatCurrency(bill.medicine);
    document.getElementById("invoiceRoom").textContent = formatCurrency(bill.room);
    document.getElementById("invoiceOther").textContent = formatCurrency(bill.other);
    document.getElementById("invoiceTotal").textContent = formatCurrency(bill.total);

    invoicePreview.hidden = false;

    // Save invoice
    bills.unshift(bill);
    localStorage.setItem(BILL_STORAGE_KEY, JSON.stringify(bills));

    displayBillingHistory();

    alert("Invoice generated successfully!");
});

// Print invoice
document.getElementById("printInvoice").addEventListener("click", function() {
    window.print();
});

// Initial loading
loadBillingPatients();
calculateBillTotal();
displayBillingHistory();
