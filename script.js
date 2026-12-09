// Purana data check karna
var repairList = [];
var currentFilter = "All";

if (localStorage.getItem("my_repair_data") != null) {
    repairList = JSON.parse(localStorage.getItem("my_repair_data"));
}

// Page khulte hi table dikhana
showList();

// Naya data add ya update karne ka function
function saveData() {
    var name = document.getElementById("cname").value;
    var phone = document.getElementById("cphone").value;
    var type = document.getElementById("dtype").value;
    var model = document.getElementById("dmodel").value;
    var prob = document.getElementById("dproblem").value;
    var cost = document.getElementById("dcost").value;
    var editIndex = document.getElementById("edit_index").value;

    if (name == "" || phone == "" || model == "" || prob == "" || cost == "") {
        alert("Please fill all details first!");
        return;
    }

    var today = new Date().toLocaleDateString('en-GB');

    if (editIndex == "-1") {
        // Nayi entry add karna
        var record = {
            date: today,
            cname: name,
            cphone: phone,
            dtype: type,
            dmodel: model,
            dproblem: prob,
            dcost: cost,
            status: "Pending"
        };
        repairList.push(record);
    } else {
        // Purani entry update karna
        repairList[editIndex].cname = name;
        repairList[editIndex].cphone = phone;
        repairList[editIndex].dtype = type;
        repairList[editIndex].dmodel = model;
        repairList[editIndex].dproblem = prob;
        repairList[editIndex].dcost = cost;
    }

    localStorage.setItem("my_repair_data", JSON.stringify(repairList));
    cancelEdit();
    showList();
}

// Edit ke liye form me purana data bharna
function editData(index) {
    var item = repairList[index];
    document.getElementById("cname").value = item.cname;
    document.getElementById("cphone").value = item.cphone;
    document.getElementById("dtype").value = item.dtype;
    document.getElementById("dmodel").value = item.dmodel;
    document.getElementById("dproblem").value = item.dproblem;
    document.getElementById("dcost").value = item.dcost;
    document.getElementById("edit_index").value = index;

    document.getElementById("form_heading").innerHTML = "Edit Repair Entry (#" + (101 + index) + ")";
    document.getElementById("save_btn").innerHTML = "Update Entry";
    document.getElementById("cancel_btn").style.display = "inline-block";
    window.scrollTo(0, 0);
}

// Form wapas normal karna
function cancelEdit() {
    document.getElementById("cname").value = "";
    document.getElementById("cphone").value = "";
    document.getElementById("dmodel").value = "";
    document.getElementById("dproblem").value = "";
    document.getElementById("dcost").value = "";
    document.getElementById("edit_index").value = "-1";

    document.getElementById("form_heading").innerHTML = "+ Add New Repair Entry";
    document.getElementById("save_btn").innerHTML = "Save Repair Entry";
    document.getElementById("cancel_btn").style.display = "none";
}

// Filter button set karna
function setFilter(statusName, btn) {
    currentFilter = statusName;
    var allBtns = document.getElementsByClassName("f-btn");
    for (var j = 0; j < allBtns.length; j++) {
        allBtns[j].classList.remove("active");
    }
    btn.classList.add("active");
    showList();
}

// Table, Search aur Filter dikhane ka function
function showList() {
    var tbody = document.getElementById("table_body");
    var searchText = document.getElementById("search_box").value.toLowerCase();
    tbody.innerHTML = "";

    var pending = 0;
    var done = 0;
    var totalMoney = 0;

    for (var i = 0; i < repairList.length; i++) {
        var item = repairList[i];

        if (item.status == "Pending") {
            pending = pending + 1;
        } else {
            done = done + 1;
        }
        totalMoney = totalMoney + parseInt(item.dcost);

        // Status filter check karna
        if (currentFilter != "All" && item.status != currentFilter) {
            continue;
        }

        // Search filter check karna
        if (item.cname.toLowerCase().indexOf(searchText) == -1 && item.cphone.indexOf(searchText) == -1) {
            continue;
        }

        var badgeClass = (item.status == "Pending") ? "badge-pending" : "badge-done";

        var row = "<tr>" +
            "<td><b>#" + (101 + i) + "</b></td>" +
            "<td>" + (item.date || "-") + "</td>" +
            "<td>" + item.cname + "</td>" +
            "<td>" + item.cphone + "</td>" +
            "<td>" + item.dtype + " - " + item.dmodel + "</td>" +
            "<td>" + item.dproblem + "</td>" +
            "<td><b>Rs. " + item.dcost + "</b></td>" +
            "<td><span class='" + badgeClass + "'>" + item.status + "</span></td>" +
            "<td>" +
                "<button class='act-btn btn-status' onclick='changeStatus(" + i + ")'>Status</button>" +
                "<button class='act-btn btn-edit' onclick='editData(" + i + ")'>Edit</button>" +
                "<button class='act-btn btn-wa' onclick='sendWhatsApp(" + i + ")'>WA</button>" +
                "<button class='act-btn btn-bill' onclick='printBill(" + i + ")'>Bill</button>" +
                "<button class='act-btn btn-del' onclick='deleteData(" + i + ")'>Del</button>" +
            "</td>" +
        "</tr>";

        tbody.innerHTML = tbody.innerHTML + row;
    }

    document.getElementById("total_count").innerHTML = repairList.length;
    document.getElementById("pending_count").innerHTML = pending;
    document.getElementById("done_count").innerHTML = done;
    document.getElementById("total_amount").innerHTML = "Rs. " + totalMoney;
}

// Status badalne ka function
function changeStatus(index) {
    if (repairList[index].status == "Pending") {
        repairList[index].status = "Completed";
    } else {
        repairList[index].status = "Pending";
    }
    localStorage.setItem("my_repair_data", JSON.stringify(repairList));
    showList();
}

// WhatsApp par message bhejne ka function
function sendWhatsApp(index) {
    var d = repairList[index];
    var msg = "Hello " + d.cname + ", your " + d.dtype + " (" + d.dmodel + ") repair status is: " + d.status + ". Total Bill: Rs. " + d.dcost + ". - Laptop & Desktop Repair Center";
    var url = "https://wa.me/91" + d.cphone + "?text=" + encodeURIComponent(msg);
    window.open(url, "_blank");
}

// Data delete karne ka function
function deleteData(index) {
    if (confirm("Delete this customer record?")) {
        repairList.splice(index, 1);
        localStorage.setItem("my_repair_data", JSON.stringify(repairList));
        showList();
    }
}

// Excel (CSV) file download karne ka function
function downloadExcel() {
    if (repairList.length == 0) {
        alert("No data available to download!");
        return;
    }
    var csv = "Job No,Date,Customer Name,Mobile,Device,Model,Problem,Charge,Status\n";
    for (var i = 0; i < repairList.length; i++) {
        var r = repairList[i];
        csv += "#" + (101 + i) + "," + r.date + "," + r.cname + "," + r.cphone + "," + r.dtype + "," + r.dmodel + "," + r.dproblem + "," + r.dcost + "," + r.status + "\n";
    }
    var blob = new Blob([csv], { type: "text/csv" });
    var link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "Repair_Shop_Records.csv";
    link.click();
}
// Professional Bill print karne ka function
function printBill(index) {
    var d = repairList[index];
    var billWindow = window.open("", "", "width=650,height=600");
    
    billWindow.document.write("<div style='font-family:Arial; border:2px solid #003366; padding:20px; max-width:600px; margin:auto;'>");
    billWindow.document.write("<div style='text-align:center; border-bottom:2px solid #003366; padding-bottom:10px;'>");
    billWindow.document.write("<h2 style='color:#003366; margin:0;'>LAPTOP & DESKTOP REPAIR CENTER</h2>");
    billWindow.document.write("<p style='font-size:13px; margin:4px 0;'>Main Market, Khandwa (M.P.) | Mob: +91-7722912350</p>");
    billWindow.document.write("<p style='font-size:13px; margin:0;'><b>SERVICE & REPAIR INVOICE</b></p>");
    billWindow.document.write("</div>");

    billWindow.document.write("<table style='width:100%; margin:15px 0; font-size:14px; border:none;'>");
    billWindow.document.write("<tr><td style='border:none;'><b>Customer Name:</b> " + d.cname + "<br><b>Mobile No:</b> " + d.cphone + "</td>");
    billWindow.document.write("<td style='border:none; text-align:right;'><b>Invoice No:</b> #INV-" + (101 + index) + "<br><b>Date:</b> " + (d.date || "") + "</td></tr>");
    billWindow.document.write("</table>");

    billWindow.document.write("<table style='width:100%; border-collapse:collapse; font-size:14px;'>");
    billWindow.document.write("<tr style='background:#003366; color:white;'><th style='border:1px solid #999; padding:8px;'>Sr.</th><th style='border:1px solid #999; padding:8px;'>Device & Model</th><th style='border:1px solid #999; padding:8px;'>Problem / Service</th><th style='border:1px solid #999; padding:8px;'>Status</th><th style='border:1px solid #999; padding:8px;'>Amount</th></tr>");
    billWindow.document.write("<tr><td style='border:1px solid #999; padding:8px;'>1</td><td style='border:1px solid #999; padding:8px;'>" + d.dtype + " (" + d.dmodel + ")</td><td style='border:1px solid #999; padding:8px;'>" + d.dproblem + "</td><td style='border:1px solid #999; padding:8px;'>" + d.status + "</td><td style='border:1px solid #999; padding:8px;'><b>Rs. " + d.dcost + "/-</b></td></tr>");
    billWindow.document.write("<tr><td colspan='4' style='border:1px solid #999; padding:8px; text-align:right;'><b>Total Payable Amount:</b></td><td style='border:1px solid #999; padding:8px;'><b>Rs. " + d.dcost + "/-</b></td></tr>");
    billWindow.document.write("</table>");

    billWindow.document.write("<div style='font-size:11px; color:#555; margin-top:15px; border-top:1px dashed #999; padding-top:8px;'>");
    billWindow.document.write("<b>Terms & Conditions:</b><br>1. No warranty on physical or liquid damage.<br>2. Collect your device within 7 days of repair.");
    billWindow.document.write("</div>");

    billWindow.document.write("<table style='width:100%; margin-top:45px; font-size:13px; font-weight:bold; border:none;'>");
    billWindow.document.write("<tr><td style='border:none;'>Customer Signature</td><td style='border:none; text-align:right;'>Authorized Signatory</td></tr>");
    billWindow.document.write("</table>");

    billWindow.document.write("</div>");
    billWindow.print();
}
