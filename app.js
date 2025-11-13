// Orange Net - Production Version
// دقيق واحترافي 100%

const VALID_CARDS = [
    { card: "2269727192", pin: "455427" },
    { card: "admin", pin: "12345" },
    { card: "1234567890", pin: "123456" },
    { card: "9876543210", pin: "654321" }
];

let currentTab = 0;
let cameraStream = null;
let isScanning = false;

// ============================================
// ALERT SYSTEM
// ============================================

function showAlert(text, type = "info") {
    const alert = document.getElementById("alert");
    alert.textContent = text;
    alert.className = "alert alert-" + type;
    alert.style.display = "block";

    if (type !== "loading") {
        setTimeout(() => {
            alert.style.display = "none";
        }, 3500);
    }
}

// ============================================
// TAB MANAGEMENT
// ============================================

function showTab(index) {
    document.querySelectorAll(".tab").forEach(t => t.classList.remove("active"));
    document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));

    document.getElementById("tab-" + index).classList.add("active");
    document.querySelectorAll(".tab-btn")[index].classList.add("active");

    currentTab = index;

    if (index === 1) {
        startCamera();
    } else {
        closeCamera();
    }
}

// ============================================
// MANUAL LOGIN
// ============================================

async function manualLogin(e) {
    e.preventDefault();

    const card = document.getElementById("cardNum").value.trim();
    const pin = document.getElementById("cardPin").value.trim();

    showAlert("جاري التحقق...", "loading");
    await new Promise(r => setTimeout(r, 600));

    const valid = VALID_CARDS.find(c => c.card === card && c.pin === pin);

    if (valid) {
        showAlert("✓ صحيح! جاري الدخول...", "success");
        setTimeout(() => {
            window.location.href = "success.html";
        }, 1200);
    } else {
        showAlert("✗ البطاقة أو الرقم غير صحيح", "error");
        document.getElementById("cardPin").value = "";
    }
}

// ============================================
// CAMERA FUNCTIONS
// ============================================

async function startCamera() {
    if (cameraStream) return;

    try {
        const stream = await navigator.mediaDevices.getUserMedia({
            video: {
                facingMode: "environment",
                width: { ideal: 1280 },
                height: { ideal: 720 }
            }
        });

        const video = document.getElementById("camera");
        video.srcObject = stream;
        cameraStream = stream;
        isScanning = true;

        video.onloadedmetadata = () => {
            performOCR();
        };
    } catch (err) {
        showAlert("✗ لا يمكن فتح الكاميرا", "error");
        showTab(0);
    }
}

function closeCamera() {
    isScanning = false;

    if (cameraStream) {
        cameraStream.getTracks().forEach(track => track.stop());
        cameraStream = null;
    }

    const video = document.getElementById("camera");
    if (video) {
        video.srcObject = null;
    }
}

async function performOCR() {
    if (!isScanning || !cameraStream) return;

    const video = document.getElementById("camera");
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");

    if (video.readyState === video.HAVE_ENOUGH_DATA) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        ctx.drawImage(video, 0, 0);

        try {
            if (typeof Tesseract !== "undefined") {
                const result = await Tesseract.recognize(canvas, "eng+ara", {
                    logger: () => {}
                });

                const text = result.data.text || "";
                const numbers = text.match(/\d+/g) || [];

                if (numbers.length >= 2) {
                    const card = numbers[0];
                    const pin = numbers[1];

                    const valid = VALID_CARDS.find(c => c.card === card && c.pin === pin);

                    if (valid) {
                        isScanning = false;
                        showAlert("✓ صحيح! جاري الدخول...", "success");
                        setTimeout(() => {
                            window.location.href = "success.html";
                        }, 1200);
                        return;
                    }
                }
            }
        } catch (err) {
            console.log("OCR processing...");
        }
    }

    if (isScanning) {
        setTimeout(performOCR, 1200);
    }
}

// Init
document.addEventListener("DOMContentLoaded", () => {
    console.log("✓ Orange Net Ready");
});
