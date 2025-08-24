document.addEventListener('DOMContentLoaded', function() {
  const startButton = document.getElementById('start');
  const statusIndicator = document.getElementById('status-indicator');
  const statusText = document.getElementById('status-text');
  
  // Check current status
  chrome.storage.local.get(['agentActive'], function(data) {
    if (data.agentActive) {
      setActiveState(true);
    } 
  });

  // Check if active tab is a Google Meet tab
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    const activeTab = tabs[0];
    if (!activeTab.url.includes('https://meet.google.com/')) {
      startButton.disabled = true;
      startButton.textContent = 'Not a Meet tab';
    }
  });


  // Start button handler
  startButton.addEventListener('click', () => {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const activeTab = tabs[0];

      startButton.disabled = true;
      startButton.textContent = 'Agent Initialised';


      statusIndicator.classList.remove('inactive');
      statusIndicator.classList.add('active');
      statusText.textContent = 'Active';
      startButton.style.backgroundColor = '#4CAF50'; // Green

      chrome.tabs.sendMessage(activeTab.id, {
        action: "initializeAgent",
        url: activeTab.url
      });
    });
  });
});