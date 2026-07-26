// Shop Logic for ChromaCube
const SHOP_ITEMS = [
    { id: 'default', name: 'Cyan Core', cost: 0, color: '#66fcf1' },
    { id: 'neon_pink', name: 'Synth Pink', cost: 50, color: '#ff00ff' },
    { id: 'plasma', name: 'Plasma Yellow', cost: 100, color: '#ffff00' },
    { id: 'crimson', name: 'Crimson Rage', cost: 200, color: '#ff0033' }
];

function renderShop() {
    const shopContainer = document.getElementById('shop-items');
    shopContainer.innerHTML = '';
    
    chrome.storage.local.get(['dataCubes', 'unlockedSkins', 'equippedSkin'], (res) => {
        const cubes = res.dataCubes || 0;
        const unlocked = res.unlockedSkins || ['default'];
        const equipped = res.equippedSkin || 'default';
        
        SHOP_ITEMS.forEach(item => {
            const isUnlocked = unlocked.includes(item.id);
            const isEquipped = equipped === item.id;
            
            const div = document.createElement('div');
            div.className = `shop-item ${isEquipped ? 'equipped' : ''}`;
            
            // Generate visual cube preview
            div.innerHTML = `
                <div style="width:30px; height:30px; background:${item.color}; margin: 0 auto 10px auto; box-shadow: 0 0 10px ${item.color};"></div>
                <div style="font-size: 12px; font-weight: bold;">${item.name}</div>
                ${isUnlocked ? (isEquipped ? '<div class="cost">EQUIPPED</div>' : '<div class="cost">EQUIP</div>') : `<div class="cost">${item.cost} CUBES</div>`}
            `;
            
            div.addEventListener('click', () => {
                if (isUnlocked && !isEquipped) {
                    chrome.storage.local.set({equippedSkin: item.id}, renderShop);
                } else if (!isUnlocked && cubes >= item.cost) {
                    // Purchase
                    const newUnlocked = [...unlocked, item.id];
                    chrome.storage.local.set({
                        dataCubes: cubes - item.cost,
                        unlockedSkins: newUnlocked,
                        equippedSkin: item.id
                    }, renderShop);
                } else if (!isUnlocked && cubes < item.cost) {
                    // Flash red
                    div.style.borderColor = 'red';
                    setTimeout(() => div.style.borderColor = '', 200);
                }
            });
            
            shopContainer.appendChild(div);
        });
    });
}

// Re-render shop when the shop button is clicked
document.getElementById('btn-shop').addEventListener('click', renderShop);
