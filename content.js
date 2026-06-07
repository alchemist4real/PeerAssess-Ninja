// This content script runs in the context of the Google Form page.

// ── Fire click sequence (robust) ─────────────────────────
function fireClick(el) {
    if (!el) return false;
    ['mouseover', 'mousedown', 'click', 'mouseup'].forEach(ev =>
        el.dispatchEvent(new MouseEvent(ev, { bubbles: true, cancelable: true }))
    );
    return true;
}

// ── Type into textarea/input (React-safe) ───────
function typeInto(el, text) {
    if (!el) return;
    el.focus();
    const proto = el.tagName === 'TEXTAREA'
        ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, 'value')?.set;
    if (setter) setter.call(el, text); else el.value = text;
    ['input', 'change', 'blur'].forEach(ev =>
        el.dispatchEvent(new Event(ev, { bubbles: true }))
    );
}

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === "magic_fill") {
        const data = request.value;
        const students = data.students;
        
        let filledCount = 0;
        
        // 1. Fill Group
        const groupRadio = document.querySelector(`[role="radio"][data-value="${data.userGroup}"]`);
        if (groupRadio && groupRadio.getAttribute('aria-checked') !== 'true') {
            fireClick(groupRadio);
            filledCount++;
        }

        // 2. Fill texts
        // Use a more robust selector that catches inputs without type="text"
        const inputs = document.querySelectorAll('input.whsOnd, textarea, input[type="text"]');
        if (inputs.length > 0) {
            // Google forms usually have EXACTLY 23 text inputs for this specific form:
            // The first is NIM, the next 22 are pairs of Nama, NIM for 11 students.
            // If the user's form is exactly this, we can safely just pick the last 23 inputs.
            if (inputs.length >= 23) {
                let offset = inputs.length - 22; 
                typeInto(inputs[offset - 1], data.userNim);
                filledCount++;
                
                let studentIdx = 0;
                for (let i = offset; i < inputs.length; i += 2) {
                    if (studentIdx < students.length) {
                        typeInto(inputs[i], students[studentIdx].nama);
                        typeInto(inputs[i+1], students[studentIdx].nim);
                        studentIdx++;
                        filledCount += 2;
                    }
                }
            } else {
                console.warn(`Input teks hanya ${inputs.length}, kurang dari 23.`);
            }
        }
        
        // 3. Fill Scales Randomly
        const groups = document.querySelectorAll('[role="radiogroup"]');
        groups.forEach(group => {
            const radio3 = group.querySelector('[role="radio"][data-value="3"]');
            const radio4 = group.querySelector('[role="radio"][data-value="4"]');
            
            if (radio3 && radio4) {
                const choice = Math.random() > 0.3 ? radio4 : radio3;
                if (choice.getAttribute('aria-checked') !== 'true') {
                    fireClick(choice);
                    filledCount++;
                }
            }
        });
        
        sendResponse({status: "success", count: filledCount});
        return true;
    }
});
