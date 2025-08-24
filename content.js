// Global variables for audio control
let audioRecorder = null;
let audioStream = null;
let audioInterval = null;
let audioRunning = false;

function startAutoAdmit(allowedName = "Mr. Neo") {
  console.log("👀 Auto-admit system starting… (allowed name =", allowedName, ")");

  // Define observer here so we can stop it later
  let observer;

  function handleMeetRequest() {
    console.log("🔍 Checking for Meet join request...");

    const container = document.querySelector('[data-key^="notification-"]');
    if (!container) {
      console.log("⏳ No join request found.");
      return;
    }

    // Find the user name (ignore Admit/Deny spans)
    const nameEl = Array.from(container.querySelectorAll("span"))
      .find(span => !/admit|deny/i.test(span.textContent.trim()));
    const userName = nameEl ? nameEl.textContent.trim() : "Unknown";
    console.log("👤 Join request from:", userName);

    // Check if name matches
    if (userName.toLowerCase() !== allowedName.toLowerCase()) {
      console.log(`❌ Name mismatch: expected "${allowedName}", got "${userName}".`);
      return;
    }

    // Find Admit button
    const admitBtn = Array.from(container.querySelectorAll("button span"))
      .find(span => span.textContent.trim().toLowerCase() === "admit");

    if (admitBtn) {
      console.log("✅ Admit button found, clicking...");
      admitBtn.closest("button").click();
      console.log(`🎉 User admitted: ${userName}`);

      // Close notification after admitting
      setTimeout(() => {
        console.log("🧹 Closing notification…");
        container.remove();

        // Stop observer immediately after success
        if (observer) {
          observer.disconnect();
          console.log("🛑 Auto-admit system stopped after admitting user.");
        }
      }, 800);
    } else {
      console.log("⚠️ Admit button not found for:", userName);
    }
  }

  // Create observer
  observer = new MutationObserver(() => {
    console.log("🔄 DOM changed, checking...");
    handleMeetRequest();
  });

  observer.observe(document.body, { childList: true, subtree: true });

  console.log("🚀 Auto-admit system initialized.");
  return observer;
}



console.log('Content script loaded');

function SendRequest(meetingCode) {

  console.log("Extracted meeting code:", meetingCode);

  // fetch('https://your-api-endpoint.com/meeting', {
  //   method: 'POST',
  //   headers: {
  //     'Content-Type': 'application/json'
  //   },
  //   body: JSON.stringify({ code: meetingCode })
  // })
  // .then(response => response.json())
  // .then(data => {
  //   console.log('Meeting code sent successfully:', data);
  // })
  // .catch(error => {
  //   console.error('Error sending meeting code:', error);
  // });

  startAutoAdmit();

}

function initializeAgent(settings) {
  // console.log("Agent initialized with tab link:", settings.url);

  // Extract meeting code from Google Meet URL and send it
  const match = settings.url.match(/meet\.google\.com\/([a-zA-Z0-9-]+)/);
  if (match && match[1]) {
    SendRequest(match[1]);
  } else {
    console.log("No meeting code found in URL:", settings.url);
  }

  // // Example: click the first button found
  // const btn = document.querySelector("button");
  // if (btn) {
  //   btn.click();
  //   console.log("Clicked button on page");
  // } else {
  //   console.log("No button found to click");
  // }
}

// Listen for messages from popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  console.log("Message received in content script:", request);

  switch (request.action) {
    case "initializeAgent":
      initializeAgent(request); // request carries { url }
      sendResponse({ status: "success", url: request.url });
      break;

    default:
      sendResponse({ status: "error", message: "Unknown action" });
  }

  return true;
});


// Listen for messages from popup
// chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
//   console.log('Message received in content script:', request);
  
//   switch (request.action) {
//     case 'initializeAgent':
//       console.log('Initializing agent with settings:', request.settings);
//       initializeAgent(request.settings);
//       sendResponse({status: 'success'});
//       break;

//     case 'getStatus':
//       sendResponse({
//         status: 'success',
//         audioRunning,
//         isCapturing,
//         screenCaptureInterval: !!screenCaptureInterval
//       });
//       break;
//     default:
//       sendResponse({status: 'error', message: 'Unknown action'});
//   }
  
//   return true; // Keep message channel open for async response
// });