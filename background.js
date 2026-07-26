// Initialize default data on installation
chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.get(['highScore', 'dataCubes', 'equippedSkin', 'unlockedSkins'], (result) => {
    let defaults = {};
    if (result.highScore === undefined) defaults.highScore = 0;
    if (result.dataCubes === undefined) defaults.dataCubes = 0;
    if (result.equippedSkin === undefined) defaults.equippedSkin = 'default';
    if (result.unlockedSkins === undefined) defaults.unlockedSkins = ['default'];
    
    if (Object.keys(defaults).length > 0) {
      chrome.storage.local.set(defaults, () => {
        console.log("ChromaCube default settings initialized.");
      });
    }
  });
});
