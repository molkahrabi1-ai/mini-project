const canvas = document.getElementById('memeCanvas');
const ctx = canvas.getContext('2d');
const imageInput = document.getElementById('imageInput');
const textInput = document.getElementById('textInput');
const addTextBtn = document.getElementById('addTextBtn');
const downloadBtn = document.getElementById('downloadBtn');
const shareBtn = document.getElementById('shareBtn');
const galerieList = document.getElementById('galerieList');
const clearGalleryBtn = document.getElementById('clearGallery');

// 1. نادي للـ Inputs الجدد (ثبت في الـ IDs في الـ HTML)
const textColor = document.getElementById('textColor');
const textSize = document.getElementById('textSize');

let image;
let textElements = []; 
let selectedTextIndex = -1;

// --- 2. التحميل (Upload) ---
imageInput.addEventListener('change', (e) => {
    const reader = new FileReader();
    reader.onload = (event) => {
        image = new Image();
        image.onload = () => {
            canvas.width = image.width;
            canvas.height = image.height;
            generateMeme();
        };
        image.src = event.target.result;
    };
    reader.readAsDataURL(e.target.files[0]);
});

// --- 3. الرسم الأساسي (Generate Meme) ---
function generateMeme() {
    if (!image) return;
    
    // مسح الـ Canvas ورسم التصويرة
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);

    // Loop على كل جملة زادها المستعمل
    textElements.forEach(el => {
        // نستخدمو القيم اللي جاية من الـ Inputs لكل جملة
        ctx.font = `${el.size}px 'Anton', sans-serif`; 
        ctx.textAlign = 'center';
        ctx.fillStyle = el.color; // هوني الفايدة: اللون يجي ملـ object
        
        // فازة باش الكتيبه تبدا واضحة (Contour)
        ctx.strokeStyle = 'black';
        ctx.lineWidth = el.size / 15;
        ctx.strokeText(el.text, el.x, el.y);
        
        ctx.fillText(el.text, el.x, el.y);
    });
}

// --- 4. إضافة نص جديد ---
addTextBtn.addEventListener('click', () => {
    if (textInput.value.trim() === "" || !image) return;
    
    // نزيدو الجملة ومعاها اللون والحجم اللي اختارهم المستعمل توا
    textElements.push({
        text: textInput.value.toUpperCase(),
        x: canvas.width / 2,
        y: canvas.height / 2,
        size: textSize.value, // ياخذ الحجم من الـ Input
        color: textColor.value // ياخذ اللون من الـ Input
    });
    
    textInput.value = "";
    generateMeme();
});

// --- 5. التحديث اللحظي (Real-time Update) ---
// إذا تحب تبدل الحجم أو اللون متاع آخر نص زدتوا
textColor.addEventListener('input', () => {
    if (textElements.length > 0) {
        textElements[textElements.length - 1].color = textColor.value;
        generateMeme();
    }
});

textSize.addEventListener('input', () => {
    if (textElements.length > 0) {
        textElements[textElements.length - 1].size = textSize.value;
        generateMeme();
    }
});

// --- 6. Drag & Drop Logic ---
function getMousePos(e) {
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
        x: (clientX - rect.left) * (canvas.width / rect.width),
        y: (clientY - rect.top) * (canvas.height / rect.height)
    };
}

canvas.addEventListener('mousedown', (e) => {
    const pos = getMousePos(e);
    // لوجيك باش نعرفو كليكيت فوق النص ولا لا
    selectedTextIndex = textElements.findIndex(el => 
        Math.abs(pos.x - el.x) < 150 && Math.abs(pos.y - el.y) < 50
    );
});

canvas.addEventListener('mousemove', (e) => {
    if (selectedTextIndex === -1) return;
    const pos = getMousePos(e);
    textElements[selectedTextIndex].x = pos.x;
    textElements[selectedTextIndex].y = pos.y;
    generateMeme();
});

window.addEventListener('mouseup', () => selectedTextIndex = -1);

// --- 7. Download & Gallery ---
downloadBtn.addEventListener('click', () => {
    const dataURL = canvas.toDataURL("image/png");
    let gallery = JSON.parse(localStorage.getItem('myMemes') || '[]');
    gallery.push(dataURL);
    localStorage.setItem('myMemes', JSON.stringify(gallery));
    displayGallery();
    
    const link = document.createElement('a');
    link.download = 'meme-supinfo.png';
    link.href = dataURL;
    link.click();
});

shareBtn.addEventListener('click', async () => {
    const dataURL = canvas.toDataURL("image/png");
    const blob = await (await fetch(dataURL)).blob();
    const file = new File([blob], 'meme.png', { type: 'image/png' });

    if (navigator.share) {
        try {
            await navigator.share({
                files: [file],
                title: 'Mon Meme',
                text: 'Regardez le meme que j\'ai créé !',
            });
        } catch (err) { console.log("Erreur de partage"); }
    } else {
        alert("Le partage n'est pas supporté sur ce navigateur.");
    }
});

function displayGallery() {
    galerieList.innerHTML = '';
    let gallery = JSON.parse(localStorage.getItem('myMemes') || '[]');
    gallery.reverse().forEach(src => {
        const img = document.createElement('img');
        img.src = src;
        img.style.width = "100px"; // زينة خفيفة للـ gallery
        img.style.margin = "5px";
        galerieList.appendChild(img);
    });
}

clearGalleryBtn.addEventListener('click', () => { 
    localStorage.removeItem('myMemes'); 
    displayGallery(); 
});

window.onload = displayGallery;