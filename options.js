function loadData() {
    chrome.storage.local.get(['highScore', 'dataCubes'], (res) => {
        document.getElementById('opt-highscore').innerText = Math.floor(res.highScore || 0);
        document.getElementById('opt-datacubes').innerText = res.dataCubes || 0;
    });
}

document.addEventListener('DOMContentLoaded', loadData);

document.getElementById('btn-reset').addEventListener('click', () => {
    if (confirm("Are you sure you want to delete all your progress?")) {
        chrome.storage.local.set({
            highScore: 0,
            dataCubes: 0,
            equippedSkin: 'default',
            unlockedSkins: ['default']
        }, () => {
            loadData();
            const msg = document.getElementById('msg-reset');
            msg.classList.remove('hidden');
            setTimeout(() => msg.classList.add('hidden'), 3000);
        });
    }
});
