chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'captureScreen') {
    console.log('Received captureScreen request from:', sender.tab.url);
    chrome.desktopCapture.chooseDesktopMedia(['screen', 'window', 'tab'], sender.tab, (streamId) => {
      if (streamId) {
        console.log('Desktop capture succeeded, streamId:', streamId);
        sendResponse({streamId: streamId});
      } else {
        console.log('Desktop capture failed or user canceled. StreamId:', streamId);
        sendResponse({});
      }
    });
    return true; // Keep channel open for async
  } else {
    console.log('Unknown action:', request.action);
  }
});