let WORK_GOAL_HOURS = 8;

document.addEventListener('DOMContentLoaded', () => {
    const timeEl = document.getElementById("time");
    const remainingEl = document.getElementById("remaining");
    const checkoutEl = document.getElementById("checkout");
    const progressBar = document.getElementById("progress-bar");
    const goalPill = document.getElementById('goal-pill');
    const goalInput = document.getElementById('goal-input');
    const themeBtn = document.getElementById('theme-toggle');
    const moonIcon = document.getElementById('moon-icon');
    const sunIcon = document.getElementById('sun-icon');

    // --- Theme Logic ---
    function setTheme(isLight) {
        if (isLight) {
            document.body.classList.add('light-mode');
            moonIcon.style.display = 'none';
            sunIcon.style.display = 'block';
        } else {
            document.body.classList.remove('light-mode');
            moonIcon.style.display = 'block';
            sunIcon.style.display = 'none';
        }
    }

    // --- Goal Logic ---
    function saveGoal() {
        const val = parseFloat(goalInput.value);
        if (val > 0 && val <= 24) {
            WORK_GOAL_HOURS = val;
            chrome.storage.local.set({ workGoal: val });
            goalPill.textContent = val + 'h';
        }
        goalPill.style.display = 'block';
        goalInput.style.display = 'none';
        updateDisplay(); // Instant refresh
    }

    goalPill.addEventListener('click', () => {
        goalPill.style.display = 'none';
        goalInput.style.display = 'block';
        goalInput.value = WORK_GOAL_HOURS;
        goalInput.focus();
    });

    goalInput.addEventListener('blur', saveGoal);
    goalInput.addEventListener('keypress', (e) => { if(e.key === 'Enter') saveGoal(); });

    themeBtn.addEventListener('click', () => {
        const isLight = !document.body.classList.contains('light-mode');
        setTheme(isLight);
        chrome.storage.local.set({ theme: isLight ? 'light' : 'dark' });
    });

    // --- Load Saved Data ---
    chrome.storage.local.get(['workGoal', 'theme'], (res) => {
        if (res.workGoal) {
            WORK_GOAL_HOURS = parseFloat(res.workGoal);``
            goalPill.textContent = WORK_GOAL_HOURS + 'h';
        }
        setTheme(res.theme === 'light');
    });

    // --- Main Timer Update ---
    function updateDisplay() {
        const TOTAL_GOAL_SECONDS = WORK_GOAL_HOURS * 3600;

        chrome.tabs.query({ active: true, currentWindow: true }, ([tab]) => {
            if (!tab) return;

            chrome.tabs.sendMessage(tab.id, { type: "GET_WORKED_TIME" }, { frameId: undefined }, (res) => {
                if (chrome.runtime.lastError || !res || !res.time) return;

                const parts = res.time.split(':').map(Number);
                const workedSec = (parts[0] * 3600) + (parts[1] * 60) + (parts[2] || 0);
                
                // 1. Update Current Time
                timeEl.textContent = res.time;

                // 2. Update Progress
                const percent = Math.min((workedSec / TOTAL_GOAL_SECONDS) * 100, 100);
                progressBar.style.width = percent + "%";

                // 3. Update Remaining
                const diff = TOTAL_GOAL_SECONDS - workedSec;
                if (diff <= 0) {
                    remainingEl.textContent = "Goal Met! 🎉";
                    checkoutEl.textContent = "Finished";
                } else {
                    const rh = Math.floor(diff / 3600).toString().padStart(2, '0');
                    const rm = Math.floor((diff % 3600) / 60).toString().padStart(2, '0');
                    const rs = (diff % 60).toString().padStart(2, '0');
                    remainingEl.textContent = `${rh}:${rm}:${rs}`;

                    // 4. Update Checkout
                    const now = new Date();
                    const finishTime = new Date(now.getTime() + (diff * 1000));
                    checkoutEl.textContent = finishTime.toLocaleTimeString([], { 
                        hour: '2-digit', minute: '2-digit', second: '2-digit' 
                    });
                }
            });
        });
    }

    setInterval(updateDisplay, 1000);
    updateDisplay();
});

const goalPill = document.getElementById('goal-pill');
const goalInput = document.getElementById('goal-input');

goalPill.addEventListener('click', () => {
    goalPill.style.display = 'none';
    goalInput.style.display = 'block';
    goalInput.focus();
    // Set value to current goal (strip the 'h')
    goalInput.value = goalPill.innerText.replace('h', '');
});

goalInput.addEventListener('input', (e) => {
    const val = parseFloat(e.target.value);
    if (val > 24) {
        e.target.value = 24;
    } else if (val < 1) {
        e.target.value = 8;
    }
});

goalInput.addEventListener('blur', () => {
   const val = saveGoal();
    goalInput.value = val;
});

goalInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') saveGoal();
});

function saveGoal() {
    const val = parseFloat(goalInput.value) || 8;
    const validatedVal = Math.min(Math.max(val, 0.5), 24);
    goalPill.innerText = validatedVal + 'h';
    goalPill.style.display = 'flex';
    goalInput.style.display = 'none';
    
    // Here you would typically save to chrome.storage
    chrome.storage.local.set({ dailyGoal: validatedVal });
    return validatedVal;
}