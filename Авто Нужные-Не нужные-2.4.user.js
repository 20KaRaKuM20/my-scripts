// ==UserScript==
// @name         Авто Нужные/Не нужные
// @namespace    http://tampermonkey.net/
// @version      2.4
// @description  Спочатку "Убрать", потім "Добавить", далі на наступну сторінку (логіка як у скрипті 1.txt)
// @author       ChatGPT
// @match        https://animesss.com/user/cards/?name=*
// @grant        none
// ==/UserScript==

(function () {
    'use strict';

    if (window.hasRunAutoNeedScript) return;
    window.hasRunAutoNeedScript = true;

    let isRunning = JSON.parse(localStorage.getItem('auto_need_running')) ?? false;

    function wait(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    function createStatusPanel() {
        let panel = document.createElement('div');
        panel.id = 'custom-script-status-panel';
        panel.style.position = 'fixed';
        panel.style.top = '10px';
        panel.style.left = '10px';
        panel.style.background = 'rgba(0, 0, 0, 0.8)';
        panel.style.color = '#fff';
        panel.style.padding = '10px';
        panel.style.borderRadius = '8px';
        panel.style.fontSize = '14px';
        panel.style.zIndex = '9999';
        panel.style.display = 'flex';
        panel.style.alignItems = 'center';
        panel.style.gap = '10px';

        let statusText = document.createElement('span');
        statusText.id = 'custom-script-status-text';
        panel.appendChild(statusText);

        let toggleButton = document.createElement('button');
        toggleButton.style.border = 'none';
        toggleButton.style.color = '#fff';
        toggleButton.style.padding = '5px 10px';
        toggleButton.style.borderRadius = '5px';
        toggleButton.style.cursor = 'pointer';
        toggleButton.style.fontSize = '14px';
        panel.appendChild(toggleButton);

        document.body.appendChild(panel);

        function updateStatus() {
            statusText.innerText = isRunning ? 'Працює ✅' : 'Зупинено ❌';
            toggleButton.innerText = isRunning ? '⏸' : '▶';
            toggleButton.style.background = isRunning ? '#ff5252' : '#4caf50';
        }

        toggleButton.addEventListener('click', () => {
            isRunning = !isRunning;
            localStorage.setItem('auto_need_running', JSON.stringify(isRunning));
            updateStatus();
            if (isRunning) {
                console.log("Скрипт запущено...");
                runProcess();
            } else {
                console.log("Скрипт зупинено.");
            }
        });

        updateStatus();
    }

    async function runProcess() {
        if (!isRunning) return;

        const block = document.querySelector(".action_list_show_block");
        if (!block) {
            console.log("❌ Блок з кнопками не знайдено!");
            return;
        }

        const addBtn = block.querySelector("button.btn-green");
        const removeBtn = block.querySelector("button.btn-red");

        if (!addBtn || !removeBtn) {
            console.log("❌ Не знайдені потрібні кнопки!");
            return;
        }

        console.log("👉 Натискаю 'Убрать карты на странице с ненужных'");
        removeBtn.click();
        await wait(1600);

        console.log("👉 Натискаю 'Добавить карты на странице в ненужные'");
        addBtn.click();
        await wait(1600);

        goToNextPage();
    }

    function goToNextPage() {
        if (!isRunning) return;

        // як у файлі 1.txt — беремо перше доступне посилання з пагінації
        let nextPageLink = document.querySelector('.pagination__pages-btn a');
        if (nextPageLink) {
            console.log("➡ Перехід на наступну сторінку:", nextPageLink.href);
            window.location.href = nextPageLink.href;
        } else {
            console.log("✅ Остання сторінка, далі нема куди.");
            isRunning = false;
            localStorage.setItem('auto_need_running', JSON.stringify(false));
            document.getElementById('custom-script-status-text').innerText = "Завершено 🏁";
        }
    }

    window.addEventListener('load', () => {
        createStatusPanel();
        if (isRunning) runProcess();
    });
})();
