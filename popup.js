document.addEventListener('DOMContentLoaded', () => {
    const btnFillScore = document.getElementById('btnFillScore');
    const btnFillEmpty = document.getElementById('btnFillEmpty');
    const btnFillStudents = document.getElementById('btnFillStudents');
    const statusDiv = document.getElementById('status');

    function sendAction(actionName, data) {
        chrome.tabs.query({active: true, currentWindow: true}, (tabs) => {
            if (tabs.length === 0 || !tabs[0].url.includes("docs.google.com/forms")) {
                statusDiv.innerText = "❌ Harus dibuka di tab Google Form!";
                statusDiv.style.color = "#ea4335";
                return;
            }
            chrome.tabs.sendMessage(tabs[0].id, {action: actionName, value: data}, (response) => {
                if (chrome.runtime.lastError) {
                    statusDiv.innerText = "❌ Mohon refresh halaman Google Form terlebih dahulu!";
                    statusDiv.style.color = "#ea4335";
                } else if (response && response.status === "success") {
                    statusDiv.innerText = `✅ Berhasil mengisi ${response.count} elemen!`;
                    statusDiv.style.color = "#0f9d58";
                } else if (response && response.status === "error") {
                    statusDiv.innerText = `❌ Error: ${response.message}`;
                    statusDiv.style.color = "#ea4335";
                }
            });
        });
    }

    const btnMagic = document.getElementById('btnMagic');

    function getPayload() {
        return {
            userGroup: "B5",
            userNim: "G1A025174",
            students: [
                { nim: "G1A025022", nama: "NATASYA AURA PUTRI AHMAD" },
                { nim: "G1A025040", nama: "MUHAMMAD RAFI' NAUFAREL" },
                { nim: "G1A025052", nama: "CLAIRINE ZERLINA HANIFAH" },
                { nim: "G1A025066", nama: "INGRID GAYATRI" },
                { nim: "G1A025076", nama: "WAHYUDI" },
                { nim: "G1A025078", nama: "CHRISTIAN ALLAN" },
                { nim: "G1A025080", nama: "DZAKI AMRU SYAFI" },
                { nim: "G1A025092", nama: "SIXTEENOVA ARINI RAHMATIKA" },
                { nim: "G1A025114", nama: "CHINTYA PUTRI NABILAH" },
                { nim: "G1A025164", nama: "ATHIFATUL JANNAH" },
                { nim: "-", nama: "-" }
            ]
        };
    }

    if(btnMagic) {
        btnMagic.addEventListener('click', () => {
            sendAction("magic_fill", getPayload());
        });
    }

    if(btnFillStudents) {
        btnFillStudents.addEventListener('click', () => {
            sendAction("fill_students", getPayload());
        });
    }

    if(btnFillScore) {
        btnFillScore.addEventListener('click', () => {
            sendAction("fill_scales_random", null);
        });
    }
});
