/* Plans page only — month/year selectors and calendar rendering.
   Isolated from the main app file.
*/

(() => {
  const MONTHS = [ "January","February","March","April","May","June","July","August","September","October","November","December" ];

  /* plans DOM refs */
  const monthSelect = document.getElementById('month-select');
  const yearSelect = document.getElementById('year-select');
  const weekdaysDiv = document.getElementById('weekdays');
  const calendarGrid = document.getElementById('calendar-grid');

  function buildMonthYearSelectors(){
    if (!monthSelect || !yearSelect) return;
    // months
    monthSelect.innerHTML = MONTHS.map((m,i)=>`<option value="${i+1}">${m}</option>`).join('');
    const today = new Date();
    const thisYear = today.getFullYear();
    const years = [];
    for(let y=thisYear-5;y<=thisYear+5;y++) years.push(y);
    yearSelect.innerHTML = years.map(y=>`<option>${y}</option>`).join('');
    monthSelect.value = (today.getMonth()+1);
    yearSelect.value = thisYear;
    monthSelect.addEventListener('change', renderCalendar);
    yearSelect.addEventListener('change', renderCalendar);
  }

  function renderCalendar(){
    if (!monthSelect || !yearSelect || !weekdaysDiv || !calendarGrid) return;

    const mm = parseInt(monthSelect.value) - 1;
    const yyyy = parseInt(yearSelect.value);
    // Weekdays header - Sunday .. Saturday
    const WK = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
    weekdaysDiv.innerHTML = WK.map(w=>`<div>${w}</div>`).join('');

    // compute first day of month
    const first = new Date(yyyy, mm, 1);
    const last = new Date(yyyy, mm+1, 0);
    const firstWeekday = first.getDay(); // 0..6 (Sun..Sat)
    const daysInMonth = last.getDate();

    // Clear grid and render blank placeholders + days
    calendarGrid.innerHTML = "";
    // fill leading blanks
    for(let i=0;i<firstWeekday;i++){
      const e = document.createElement('div');
      e.className="day-btn";
      e.style.visibility='hidden';
      calendarGrid.appendChild(e);
    }
    // fill days
    for(let d=1; d<=daysInMonth; d++){
      const e = document.createElement('button');
      e.className="day-btn";
      e.innerHTML = `<span class="num">${d}</span><div class="small muted">Plan...</div>`;
      e.addEventListener('click', ()=> {
        alert(`Clicked day ${d} ${MONTHS[mm]} ${yyyy}. You can open a plan editor here.`);
      });
      calendarGrid.appendChild(e);
    }
    // fill trailing blanks to make the grid neat (optional)
    const totalCells = calendarGrid.children.length;
    const remainder = (7 - (totalCells % 7)) % 7;
    for(let i=0; i<remainder; i++){
      const e = document.createElement('div');
      e.className="day-btn";
      e.style.visibility='hidden';
      calendarGrid.appendChild(e);
    }
  }

  /* Initialize plans UI on load */
  function initPlans(){
    buildMonthYearSelectors();
    renderCalendar();
  }

  // If the DOM content is already parsed (script placed at end of body) just init,
  // otherwise wait for DOMContentLoaded.
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initPlans);
  } else {
    initPlans();
  }

  // expose for debugging if needed:
  window.DesktopTDL_Plans = {
    renderCalendar,
    buildMonthYearSelectors
  };
})();
