        document.addEventListener("DOMContentLoaded", function () {
          var datePicker = document.getElementById("attendanceDatePicker");
          datePicker.value = HrStore.today;

          function renderStats(records) {
            document.getElementById("statPresent").textContent = records.filter(function (r) { return r.status === "Present"; }).length;
            document.getElementById("statLate").textContent = records.filter(function (r) { return r.status === "Late"; }).length;
            document.getElementById("statAbsent").textContent = records.filter(function (r) { return r.status === "Absent"; }).length;
            document.getElementById("statOnLeaveToday").textContent = records.filter(function (r) { return r.status === "On Leave"; }).length;
          }

          function render() {
            var date = datePicker.value || HrStore.today;
            var records = HrStore.getAttendanceForDate(date);
            var recordMap = {};
            records.forEach(function (r) { recordMap[r.employeeId] = r; });
          }

          document.addEventListener("change", function (e) {
            var sel = e.target.closest(".mark-att-select");
            if (!sel) return;
            var date = datePicker.value || HrStore.today;
            var status = sel.value;
            var checkIn = status === "Absent" || status === "On Leave" ? "" : "09:00 AM";
            var checkOut = status === "Absent" || status === "On Leave" ? "" : "06:00 PM";
            HrStore.markAttendance(sel.dataset.id, date, status, checkIn, checkOut);
            showToast("success", "Attendance updated", "circle-check");
            render();
          });

          render();
        });
