function readWorkedTime() {
  const timerDiv = document.getElementById("totalInTime");
  if (!timerDiv) return null;
  const parts = Array.from(timerDiv.querySelectorAll("span"))
    .map(span => span.textContent.trim().padStart(2, "0"))
    .filter(text => text !== "");
  return parts.length >= 2 ? parts.join(':') : null;
}

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type === "GET_WORKED_TIME") {
    const time = readWorkedTime();
    if (time) sendResponse({ time: time });
  }
  return true; 
});