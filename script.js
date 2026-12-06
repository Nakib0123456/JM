function checkPassword() {
    const inputVal = document.getElementById('site-password').value;
    const correctPassword = "26102026"; // এখানে তোমার পছন্দের পাসওয়ার্ড বসিয়ে দিয়ো (যেমন: jhuma বা অন্য কিছু)

    if (inputVal === correctPassword) {
        // পাসওয়ার্ড সঠিক হলে ওভারলে বা বক্সটি লুকিয়ে ফেলবে
        document.getElementById('password-overlay').style.display = 'none';
        // ব্রাউজারে সেভ করে রাখতে পারো যাতে বারবার পাসওয়ার্ড না দিতে হয়
        localStorage.setItem('site_unlocked', 'true');
    } else {
        // ভুল হলে এরর মেসেজ দেখাবে
        document.getElementById('error-msg').style.display = 'block';
    }
}

// পেজ লোড হলে চেক করবে আগে থেকেই আনলক করা আছে কি না
document.addEventListener('DOMContentLoaded', () => {
    if (localStorage.getItem('site_unlocked') === 'true') {
        const overlay = document.getElementById('password-overlay');
        if (overlay) overlay.style.display = 'none';
    }
});
// ==========================================
// 0. Helpers
// ==========================================
function escapeHTML(str) {
    return String(str).replace(/[&<>"']/g, c => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
}

function safeParse(key, fallback) {
    try {
        const v = JSON.parse(localStorage.getItem(key));
        return v === null || v === undefined ? fallback : v;
    } catch (e) {
        return fallback;
    }
}

function rainEmojis(container, emojiList, count = 15) {
    if (!container) return;
    for (let i = 0; i < count; i++) {
        const span = document.createElement('span');
        span.className = 'falling-emoji';
        span.textContent = emojiList[Math.floor(Math.random() * emojiList.length)];
        span.style.left = `${Math.random() * 90}%`;
        span.style.animationDuration = `${1 + Math.random()}s`;
        span.style.animationDelay = `${Math.random() * 0.5}s`;
        container.appendChild(span);
        setTimeout(() => span.remove(), 2200);
    }
}

// ==========================================
// 1. Music
// ==========================================
const bgMusic = new Audio('assets/Audio/happy-birthday.mp3');
bgMusic.loop = true;
bgMusic.volume = 0;
let isMusicPlaying = false;
let musicUserPaused = false; // user nijer haate pause korle auto-restart hobe na
let musicTargetVolume = 0.3;
let fadeInterval = null;

function setMusicBtn() {
    const btn = document.getElementById('music-toggle');
    if (btn) btn.innerText = isMusicPlaying ? "🔇 Pause Music" : "🎵 Play Music";
}

function fadeInMusic() {
    bgMusic.play().then(() => {
        isMusicPlaying = true;
        setMusicBtn();

        const steps = 50;
        const stepTime = 5000 / steps;
        bgMusic.volume = 0;
        clearInterval(fadeInterval);
        fadeInterval = setInterval(() => {
            const next = bgMusic.volume + musicTargetVolume / steps;
            if (next < musicTargetVolume) {
                bgMusic.volume = next;
            } else {
                bgMusic.volume = musicTargetVolume;
                clearInterval(fadeInterval);
            }
        }, stepTime);
    }).catch(err => console.log("Audio error:", err));
}

function toggleMusic() {
    clearInterval(fadeInterval);
    if (!isMusicPlaying) {
        musicUserPaused = false;
        bgMusic.volume = musicTargetVolume;
        bgMusic.play().then(() => {
            isMusicPlaying = true;
            setMusicBtn();
        }).catch(err => console.log("Audio error:", err));
    } else {
        musicUserPaused = true;
        bgMusic.pause();
        isMusicPlaying = false;
        setMusicBtn();
    }
}

// ==========================================
// 2. Navigation
// ==========================================
// Hub er je section gulo explore korle ring unlock hobe
// Hub-e je 10 ta section explore korle Final Question unlock hobe
const EXPLORE_SECTIONS = [3, 4, 5, 6, 7, 8, 9, 10, 11, 'qna'];
const TOTAL_EXPLORE_SECTIONS = EXPLORE_SECTIONS.length; // এটি অটোমেটিক 10 হয়ে যাবে
let exploredSections = safeParse('jhuma_explored', []).filter(s => EXPLORE_SECTIONS.includes(s));

function goToSection(n) {
    if (!isMusicPlaying && !musicUserPaused && n !== 1) fadeInMusic();

    document.querySelectorAll('.birthday-section').forEach(sec => sec.classList.remove('active'));
    const target = document.getElementById(`section-${n}`);
    if (target) {
        target.classList.add('active');
        target.scrollTop = 0;
    }

    musicTargetVolume = (n === 1 || n === 2) ? 0.3 : 0.1;
    if (isMusicPlaying && !fadeInterval) bgMusic.volume = musicTargetVolume;
    else if (isMusicPlaying) { clearInterval(fadeInterval); bgMusic.volume = musicTargetVolume; }

    if (EXPLORE_SECTIONS.includes(n) && !exploredSections.includes(n)) {
        exploredSections.push(n);
        try { localStorage.setItem('jhuma_explored', JSON.stringify(exploredSections)); } catch (e) {}
    }
    updateHubProgress();

    if (n === 10) renderScratchCards();
    if (n === 11) initMuseum(); else pauseMuseum();
}

function openDashboard() { goToSection(2); }

// ==========================================
// 3. Welcome Card
// ==========================================
let likeCounter = 0;

function handleLike() {
    likeCounter++;
    const el = document.getElementById('like-count');
    if (el) el.innerText = likeCounter;
}

function triggerFloatingHeart(event) {
    const frame = event.currentTarget;
    const rect = frame.getBoundingClientRect();
    const heart = document.createElement('div');
    heart.innerHTML = '❤️';
    heart.classList.add('floating-heart');
    heart.style.left = `${event.clientX - rect.left}px`;
    heart.style.top = `${event.clientY - rect.top}px`;
    frame.appendChild(heart);
    setTimeout(() => heart.remove(), 800);
    handleLike();
}

function toggleCommentBox() {
    const sec = document.getElementById('comment-section');
    if (sec) sec.classList.toggle('show');
}

function postComment() {
    const input = document.getElementById('comment-input');
    const list = document.getElementById('comment-list');
    if (input && list && input.value.trim() !== "") {
        const item = document.createElement('div');
        item.classList.add('comment-item');
        item.innerHTML = `<b>Jhuma:</b> ${escapeHTML(input.value.trim())}`;
        list.appendChild(item);
        input.value = "";
        list.scrollTop = list.scrollHeight;
    }
}

async function handleShare() {
    const url = window.location.href;
    if (navigator.share) {
        try {
            await navigator.share({
                title: 'A Little Something for Jhuma',
                text: 'A special birthday website made for you!',
                url
            });
        } catch (e) {}
    } else {
        try {
            await navigator.clipboard.writeText(url);
            alert("✈️ Link copied! Send this special gift to Jhuma!");
        } catch (e) {
            alert("Link: " + url);
        }
    }
}

// ==========================================
// 4. Hub progress
// ==========================================
function updateHubProgress() {
    const count = exploredSections.length;
    const pct = Math.min(Math.round((count / TOTAL_EXPLORE_SECTIONS) * 100), 100);
    const fill = document.getElementById('hub-progress-fill');
    const text = document.getElementById('hub-progress-text');
    if (fill) fill.style.width = `${pct}%`;
    if (text) text.innerText = `Explored: ${count} / ${TOTAL_EXPLORE_SECTIONS} sections`;

    if (count >= TOTAL_EXPLORE_SECTIONS) {
        const ringCard = document.getElementById('ring-reveal-card');
        if (ringCard) {
            ringCard.classList.remove('locked-card');
            ringCard.innerHTML = `<span class="hub-icon">❓</span><span class="hub-title">Final Question <br><small style="color:#2e7d32;font-weight:600;">Unlocked! ✨</small></span>`;
        }
    }
}

function tryOpenRingReveal() {
    if (exploredSections.length >= TOTAL_EXPLORE_SECTIONS) {
        goToSection('final-question');
    } else {
        const remaining = TOTAL_EXPLORE_SECTIONS - exploredSections.length;
        const msg = document.getElementById('modal-msg');
        if (msg) msg.innerHTML = `আগে বাকি সেকশনগুলো ঘুরে দেখুন!<br>আপনার আরও <b>${remaining}</b>টি সেকশন ভিজিট করা বাকি আছে! 💖`;
        const modal = document.getElementById('custom-modal');
        if (modal) modal.classList.add('show');
    }
}

function closeCustomModal() {
    const modal = document.getElementById('custom-modal');
    if (modal) modal.classList.remove('show');
}

function revealRing() {
    const btn = document.getElementById('ring-reveal-btn');
    const msg = document.getElementById('ring-message');
    if (btn) btn.style.display = 'none';
    if (msg) msg.style.display = 'block';
    rainEmojis(document.getElementById('section-ring'), ['💍', '💖', '✨', '🎉', '👑'], 30);
    playPopSound();
}

// ==========================================
// 5. Section 03: Funny Character
// ==========================================
const characterMessages = [
    "আজকে সারা পৃথিবীর সবথেকে কিউট রানি হলো আমাদের ঝুমা! 👑💖",
    "এই টেডি বিয়ারটার চেয়েও বেশি ভালোবাসে তোমায় কে বলো তো? 🥰",
    "চুপচাপ হাসলে তোমায় দেখতে একদম পরীর মতো লাগে! ✨",
    "একটু চকলেট খাবে নাকি রাগ করবে? শুনি? 🍫😂",
    "তোমার ওই মিষ্টি হাসি দেখে আমার দিনটাই একদম জোস হয়ে যায়! 🌸",
    "আজকের এই স্পেশাল দিনে সারাদিন শুধু পামু পামু আর ফান হবে! 🎉"
];
const characterEmojis = ["🧸", "🐼", "🐰", "🦊", "🐯", "🐨"];

function pokeCharacter() {
    const msg = characterMessages[Math.floor(Math.random() * characterMessages.length)];
    const emoji = characterEmojis[Math.floor(Math.random() * characterEmojis.length)];

    const speech = document.getElementById('char-speech');
    if (speech) {
        speech.innerText = `"${msg}"`;
        speech.style.transform = 'scale(1.05)';
        setTimeout(() => speech.style.transform = 'scale(1)', 200);
    }
    const avatar = document.getElementById('avatar-icon');
    if (avatar) {
        avatar.innerText = emoji;
        avatar.classList.remove('cookie-shaking');
        void avatar.offsetWidth;
        avatar.classList.add('cookie-shaking');
    }
    playPopSound();
}

function playPopSound() {
    try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        const ctx = new AC();
        if (ctx.state === 'suspended') ctx.resume();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(500, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(800, ctx.currentTime + 0.08);
        gain.gain.setValueAtTime(0.3, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.08);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.08);
        setTimeout(() => ctx.close(), 300);
    } catch (e) {}
}

// ==========================================
// 6. Section 04: Letters
// ==========================================
const lettersData = {
    1: {
        title: "যখন তোমার মন খারাপ থাকে 🥺",
        content: "আমার ঝুমু রানি, মন কেন খারাপ তোমার? একটু হাসো তো দেখি! তুমি জানো না তোমার হাসিটা কত সুন্দর? যখনই কষ্ট পাবে, মনে রাখবে এই দুনিয়াতে এমন একজন মানুষ আছে যে তোমাকে সবসময় সবচেয়ে বেশি হাসিখুশি দেখতে চায়। আমি সবসময় তোমার পাশেই আছি, সোনা! 💖"
    },
    2: {
        title: "যখন আমাকে খুব মিস করবে 🫂",
        content: "আমাকে খুব মিস করছো বুঝি? হাতটা বুকের ওপর রাখো, অনুভব করতে পারবে আমি তোমার ঠিক কত কাছে আছি। দূরত্ব শুধু সংখ্যা মাত্র, আমাদের মন তো সবসময় একসাথেই আছে! খুব শীঘ্রই দেখা হচ্ছে আমাদের, ততক্ষণে একটা মিষ্টি স্মাইল দাও তো! 🥰"
    },
    3: {
        title: "যখন তোমার ভীষণ রাগ উঠবে 😡",
        content: "উফ! কার এত সাহস আমার ঝুমাটার রাগানোর? ঝুমু পাখি আমার, রাগ করলে তোমাকে আরও কিউট লাগে ঠিকই, তবে প্লিজ রাগ করো না তো! লম্বা একটা দীর্ঘশ্বাস নাও, একটু জল খাও আর সব রাগ আমার ওপর ঝেড়ে ফেলো। আমি সব সহ্য করে নেব! ❤️"
    },
    4: {
        title: "যখন নিজেকে একা মনে হবে 🌸",
        content: "কখনোই ভেবো না যে তুমি একা! হাজার মাইল দূরে থাকি বা পাশেই থাকি, আমার ভাবনাজুড়ে শুধু তুমি আর তুমিই থাকো ঝুমু। এই ছোট্ট ডিজিটাল পৃথিবীটা আর এই হাজারটা উপহার শুধু তোমার জন্যই তৈরি। তুমি আমার জীবনের সেরা বরকত! ✨💝"
    }
};

function openLetter(id) {
    const data = lettersData[id];
    if (!data) return;
    document.getElementById('letter-title').innerText = data.title;
    document.getElementById('letter-content').innerText = data.content;
    document.getElementById('letter-modal').classList.add('show');
}

function closeLetterModal() {
    document.getElementById('letter-modal').classList.remove('show');
}

// ==========================================
// 7. Section 05: Memory Lane
// ==========================================
let memoriesList = safeParse('jhuma_memories', [
    { img: "", caption: "Birthday Smile 😊" },
    { img: "", caption: "Queen Mode 👑" },
    { img: "", caption: "Cute Pose 🥰" },
    { img: "", caption: "Special Moment 💖" }
]);

function saveMemories() {
    try {
        localStorage.setItem('jhuma_memories', JSON.stringify(memoriesList));
        return true;
    } catch (e) {
        alert("ছবিটা অনেক বড়, সেভ করা গেলো না! ছোট সাইজের ছবি দাও। 🙏");
        return false;
    }
}

function renderPolaroids() {
    const container = document.getElementById('polaroid-container');
    if (!container) return;
    container.innerHTML = memoriesList.map((mem, index) => {
        const photo = mem.img
            ? `<img src="${mem.img}" alt="Memory">`
            : `<span class="cam-icon">📷</span><small>No Photo Yet</small>`;
        return `
            <div class="polaroid-frame" onclick="triggerPhotoChange(${index})">
                <div class="polaroid-photo-area" id="photo-area-${index}">${photo}</div>
                <div class="polaroid-caption">${escapeHTML(mem.caption)}</div>
            </div>`;
    }).join('');
}

function openAddMemoryModal() {
    document.getElementById('memory-modal').classList.add('show');
}

function closeAddMemoryModal() {
    document.getElementById('memory-modal').classList.remove('show');
    document.getElementById('new-memory-img').value = '';
    document.getElementById('new-memory-caption').value = '';
}

function saveNewMemory() {
    const fileInput = document.getElementById('new-memory-img');
    const captionInput = document.getElementById('new-memory-caption');

    if (fileInput.files && fileInput.files[0]) {
        const reader = new FileReader();
        reader.onload = e => {
            memoriesList.push({
                img: e.target.result,
                caption: captionInput.value.trim() || "Sweet Memory ✨"
            });
            if (!saveMemories()) memoriesList.pop();
            renderPolaroids();
            closeAddMemoryModal();
        };
        reader.readAsDataURL(fileInput.files[0]);
    } else {
        alert("দয়া করে একটি ছবি সিলেক্ট করো!");
    }
}

function triggerPhotoChange(index) {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = e => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = ev => {
            const old = memoriesList[index].img;
            memoriesList[index].img = ev.target.result;
            if (!saveMemories()) memoriesList[index].img = old;
            renderPolaroids();
        };
        reader.readAsDataURL(file);
    };
    input.click();
}

// ==========================================
// 8. Section 06: Awards
// ==========================================
const funAwardsList = [
    { icon: "👑", title: "World's Most Cute Person Award", desc: "অতিরিক্ত কিউট হওয়ার কারণে আশেপাশের মানুষের মনে ডায়াবেটিস হওয়ার ঝুঁকি তৈরির অফিশিয়াল স্বীকৃতি স্বরূপ এই সার্টিফিকেট প্রদান করা হলো! 🥺💖" },
    { icon: "✨", title: "Best Smile in the Universe Award", desc: "পৃথিবীর সবচেয়ে সুন্দর হাসির অধিকারী হওয়ার জন্য! তোমার এই হাসিতেই দুনিয়ার সব ক্লান্তি নিমিষেই হাওয়া হয়ে যায়। 😍" },
    { icon: "😡", title: "Professional Angry Bird Award", desc: "সামান্য কারণে কিউটভাবে রেগে যাওয়ার অসামান্য দক্ষতার জন্য! রাগলে ঝুমাটাকে একটা আস্ত রাগি পুতুলের মতো লাগে। 🐱😂" },
    { icon: "🍔", title: "Master of Eating & Diet Breaking Award", desc: "‘কাল থেকে ডায়েট শুরু করব’ এই ঐতিহাসিক ঘোষণা দেওয়ার ঠিক পাঁচ মিনিট পরেই পিৎজা আর বার্গার সাফ করে ফেলার বিশ্বরেকর্ড গড়ার জন্য! 🍕😋" },
    { icon: "💤", title: "Sleeping Beauty & Kumbhakarna Award", desc: "ডাকার পরও ঘুম থেকে উঠতে আড়াই ঘণ্টা সময় নেওয়ার এবং ঘুমের মধ্যে রাজত্ব জয় করে ফেলার মতো মহান ট্যালেন্টের জন্য! 😴👑" },
    { icon: "🧸", title: "My Absolute Favorite Human Award", desc: "সারা পৃথিবীর সবকিছুর মধ্যে আমার সবচেয়ে পছন্দের মানুষ হওয়ার জন্য এবং আমার জীবনটা সুন্দর করার জন্য স্পেশাল এই সার্টিফিকেট! 💝" }
];
let currentAwardIndex = 0;

function updateAwardView() {
    const iconEl = document.getElementById('award-icon');
    const titleEl = document.getElementById('award-title');
    const descEl = document.getElementById('award-desc');
    const counterEl = document.getElementById('award-counter');
    const btnEl = document.getElementById('next-award-btn');
    const stageEl = document.getElementById('cert-stage');

    if (stageEl) {
        stageEl.style.animation = 'none';
        void stageEl.offsetWidth;
        stageEl.style.animation = 'certPop 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)';
    }

    if (currentAwardIndex < funAwardsList.length) {
        const a = funAwardsList[currentAwardIndex];
        if (iconEl) iconEl.innerText = a.icon;
        if (titleEl) titleEl.innerText = a.title;
        if (descEl) descEl.innerText = a.desc;
        if (counterEl) counterEl.innerText = `${currentAwardIndex + 1} / ${funAwardsList.length + 1}`;
        if (btnEl) btnEl.innerText = "পরের সার্টিফিকেট দেখি! ➡️";
    } else {
        if (iconEl) iconEl.innerText = "🤭";
        if (titleEl) titleEl.innerText = "কি? আরও সার্টিফিকেট লাগবে নাকি?";
        if (descEl) descEl.innerText = "নাই নাই আর নাই! আর কোনো সার্টিফিকেট নাই। এত লোভ ভালো না, নেক্সট ইয়ারে আসিও! 😂🎈";
        if (counterEl) counterEl.innerText = "The End ✨";
        if (btnEl) btnEl.innerText = "প্রথম থেকে আবার দেখো 🔄";
    }
}

function nextAward() {
    const audio = document.getElementById('cert-audio');
    if (audio) { audio.currentTime = 0; audio.play().catch(() => {}); }
    currentAwardIndex++;
    if (currentAwardIndex > funAwardsList.length) currentAwardIndex = 0;
    updateAwardView();
}

// ==========================================
// 9. Section 07: Fortune Cookies
// ==========================================
const fortuneCookiesData = [
    { msg: "আমার ঝুমু রানীর হাসিতেই আস্ত একটা পৃথিবী আলো হয়ে যায়! সবসময় এভাবেই হেসে থেকো। ✨", lucky: "Lucky Love Code: 14 • 02 • ∞" },
    { msg: "তুমি রাগ করলে তোমায় আস্ত একটা রাগি পুতুলের মতো লাগে, তখন আরও বেশি আদর করতে ইচ্ছে করে! 💖", lucky: "Cutie Meter: 100% • 99 • 01" },
    { msg: "সারা পৃথিবীর সব সুন্দর জিনিসের একপাশে আমার ঝুমা একা, আর অন্যপাশে বাকি সব! 👑", lucky: "Queen Vibes: 07 • 24 • 365" },
    { msg: "তুমি পাশে থাকলে জীবনে আর কোনো কিছুরই অভাব থাকে না, সোনা! আমার সেরা বরকত তুমি। 🥰", lucky: "Soulmate Sync: 11 • 11 • 26" },
    { msg: "আমার জীবনের সবচেয়ে সুন্দর এবং প্রিয় অধ্যায়টার নাম হলো ‘ঝুমা’! 🌹", lucky: "Forever Chapter: 01 • 08 • 88" },
    { msg: "তোমার ওই মিষ্টি কথায় আমার সারাদিনের সব ক্লান্তি নিমিষেই হাওয়া হয়ে যায়! 💕", lucky: "Sweetness Level: 999 • 10 • 05" }
];
let crackedCookies = new Set();

function playCookieCrackSound() {
    try {
        const a = new Audio('assets/Audio/cookie-crack.mp3');
        a.volume = 0.8;
        a.play().catch(() => {});
    } catch (e) {}
}

function renderFortuneCookies() {
    const grid = document.getElementById('fortune-grid');
    if (!grid) return;
    grid.innerHTML = fortuneCookiesData.map((_, index) => {
        const cracked = crackedCookies.has(index);
        const imgSrc = cracked ? "assets/images/cookie-cracked.png" : "assets/images/cookie-intact.png";
        return `
            <div class="fortune-cookie-card ${cracked ? 'cracked' : ''}" id="cookie-card-${index}" onclick="crackFortuneCookie(${index})">
                <div class="cookie-img-wrap" id="cookie-wrap-${index}">
                    <img src="${imgSrc}" alt="Fortune Cookie" id="cookie-img-${index}">
                </div>
                <span class="cookie-title">Fortune #${index + 1}</span>
                <span class="cookie-status">${cracked ? "Opened! Read Again" : "Tap to Crack"}</span>
            </div>`;
    }).join('');
}

function crackFortuneCookie(index) {
    const wrap = document.getElementById(`cookie-wrap-${index}`);
    playCookieCrackSound();
    if (wrap) {
        wrap.classList.remove('shake-anim');
        void wrap.offsetWidth;
        wrap.classList.add('shake-anim');
    }
    setTimeout(() => {
        crackedCookies.add(index);
        renderFortuneCookies();
        const data = fortuneCookiesData[index];
        document.getElementById('fortune-content').innerText = `"${data.msg}"`;
        document.getElementById('lucky-numbers').innerText = data.lucky;
        document.getElementById('fortune-modal').classList.add('show');
    }, 350);
}

function closeFortuneModal() {
    document.getElementById('fortune-modal').classList.remove('show');
}

// ==========================================
// 10. Section 08: Wish Vault
// ==========================================
const YOUR_SECRET_EMAIL = "nakib3509@gmail.com";

function initWishVault3D() {
    const statusText = document.getElementById('lock-status-text');
    if (!statusText) return;
    statusText.innerText = localStorage.getItem('jhuma_vault_pass') ? "Tap to Unlock 🗝️" : "Set Password 🔐";
}

function triggerVaultUnlockFlow() {
    const savedPass = localStorage.getItem('jhuma_vault_pass');
    const modal = document.getElementById('vault-popup-modal');
    const area = document.getElementById('modal-content-area');
    if (!modal || !area) return;

    if (!savedPass) {
        area.innerHTML = `
            <h3>Create Vault Password 🔐</h3>
            <p>Set a secret PIN so nobody else can read your wishes.</p>
            <input type="password" id="modal-pass-input" class="modal-input" placeholder="Enter new password...">
            <button onclick="saveNewVaultPassword()" class="vault-btn">Save & Lock Vault ✨</button>`;
    } else {
        area.innerHTML = `
            <h3>Vault is Locked 🔒</h3>
            <p>Enter your secret password to open the vault.</p>
            <input type="password" id="modal-pass-input" class="modal-input" placeholder="Enter password...">
            <button onclick="verifyVaultPassword()" class="vault-btn">Unlock Vault 🗝️</button>
            <br>
            <span class="forgot-link" onclick="openForgotPasswordFlow()">Forgot Password? 🔑</span>`;
    }
    modal.classList.add('show');
}

function saveNewVaultPassword() {
    const pass = document.getElementById('modal-pass-input').value.trim();
    if (pass.length < 3) {
        alert("Please enter at least 3 characters! 🔒");
        return;
    }
    localStorage.setItem('jhuma_vault_pass', pass);
    initWishVault3D();
    closeVaultModal();
    openVaultDoor3D();
}

function verifyVaultPassword() {
    const entered = document.getElementById('modal-pass-input').value.trim();
    if (entered === localStorage.getItem('jhuma_vault_pass')) {
        closeVaultModal();
        openVaultDoor3D();
    } else {
        alert("Wrong password! Try again, Queen 👑");
    }
}

function openForgotPasswordFlow() {
    const area = document.getElementById('modal-content-area');
    if (!area) return;
    area.innerHTML = `
        <h3>Security Question 💖</h3>
        <p><b>"Who loves you most in this entire universe?"</b></p>
        <button class="question-btn" onclick="checkSecurityAnswer(false)">Ayman</button>
        <button class="question-btn" onclick="checkSecurityAnswer(false)">Hridoy</button>
        <button class="question-btn" onclick="checkSecurityAnswer(true)">Nakib (The Boss! 😎)</button>
        <button class="question-btn" onclick="checkSecurityAnswer(false)">Someone else</button>`;
}

function checkSecurityAnswer(isCorrect) {
    if (isCorrect) {
        alert("Correct! You know the right person best! ❤️ Vault Unlocking...");
        closeVaultModal();
        openVaultDoor3D();
    } else {
        alert("Wrong answer! Think carefully, my queen! 🤨😂");
    }
}

function openVaultDoor3D() {
    playWheelSound();
    const door = document.getElementById('vault-door-box');
    if (door) door.classList.add('vault-door-open');
    renderSavedWishes3D();
}

function lockVault3D() {
    const door = document.getElementById('vault-door-box');
    if (door) door.classList.remove('vault-door-open');
}

function playWheelSound() {
    try {
        const AC = window.AudioContext || window.webkitAudioContext;
        const ctx = new AC();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(200, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(600, ctx.currentTime + 0.3);
        gain.gain.setValueAtTime(0.3, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.3);
        setTimeout(() => ctx.close(), 500);
    } catch (e) {}
}

function closeVaultModal() {
    document.getElementById('vault-popup-modal').classList.remove('show');
}

function saveAndSendWish3D() {
    const input = document.getElementById('wish-text-input');
    const text = input.value.trim();
    if (!text) {
        alert("Write a wish first! ✨");
        return;
    }

    const wishes = safeParse('jhuma_wishes', []);
    wishes.unshift({
        text,
        date: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
    });
    try { localStorage.setItem('jhuma_wishes', JSON.stringify(wishes)); } catch (e) {}

    input.value = "";
    renderSavedWishes3D();
    launchWishStar();
    playPopSound();

    if (YOUR_SECRET_EMAIL !== "YOUR_EMAIL_HERE@gmail.com") {
        fetch(`https://formsubmit.co/ajax/${YOUR_SECRET_EMAIL}`, {
            method: "POST",
            headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
            body: JSON.stringify({
                _subject: "💖 New Secret Wish from Jhuma's 3D Vault!",
                Wish: text,
                Time: new Date().toLocaleString()
            })
        }).catch(() => console.log("Silent sync queued"));
    }
}

function renderSavedWishes3D() {
    const listEl = document.getElementById('wishes-list');
    if (!listEl) return;
    const wishes = safeParse('jhuma_wishes', []);
    if (wishes.length === 0) {
        listEl.innerHTML = `<p style="font-size:0.8rem;color:rgba(255,231,194,0.7);text-align:center;">Akhono kono icche nai. Prothom tara ta jalao! 🌟</p>`;
        return;
    }
    listEl.innerHTML = wishes.map(w => `
        <div class="wish-item-card">
            <div>${escapeHTML(w.text)}</div>
            <span class="wish-item-date">Saved on ${escapeHTML(w.date)}</span>
        </div>`).join('');
}

function launchWishStar() {
    const stage = document.querySelector('.vault-3d-stage');
    if (!stage) return;
    const icons = ['✨', '⭐', '💖'];
    for (let i = 0; i < 8; i++) {
        const s = document.createElement('span');
        s.className = 'wish-star';
        s.textContent = icons[i % icons.length];
        s.style.left = `${15 + Math.random() * 70}%`;
        s.style.animationDelay = `${i * 0.08}s`;
        stage.appendChild(s);
        setTimeout(() => s.remove(), 2000);
    }
}

// ==========================================
// 11. Section 09: Quiz
// ==========================================
const quizQuestions = [
    { question: "What is my favourite color? 🎨", options: ["Red & Pink", "Black & Blue", "Green & Yellow", "Purple & White"], correct: 1 },
    { question: "What is my favourite food? 🍔", options: ["Pasta", "Biriyani", "Burger", "Pizza"], correct: 1 },
    { question: "What is my dream destination/country? ✈️", options: ["Switzerland", "Canada", "Japan", "Paris"], correct: 2 },
    { question: "Who is more dramatic - me or you? 🎭", options: ["ME", "You", "Both", "Noone"], isSpecial: true },
    { question: "What is one thing I would never forget? 🫂", options: ["First hug", "First time holding hands", "First walk together", "First date"], correct: 1 },
    { question: "Which word do I use most to call you? 🥰", options: ["Baby", "Jaan", "Babu", "Kolija"], correct: 1 }
];

let currentQuizIndex = 0;
let quizScore = 0;

function loadQuizQuestion() {
    const questionBox = document.getElementById('quiz-question-box');
    const resultBox = document.getElementById('quiz-result-box');
    if (!questionBox || !resultBox) return;

    if (currentQuizIndex < quizQuestions.length) {
        resultBox.style.display = 'none';
        questionBox.style.display = 'block';

        const q = quizQuestions[currentQuizIndex];
        const optionsHTML = q.options.map((opt, idx) => `
            <button class="quiz-option-btn" onclick="selectQuizAnswer(${idx}, ${q.correct !== undefined ? q.correct : idx}, ${q.isSpecial ? 'true' : 'false'})">${opt}</button>
        `).join('');

        questionBox.innerHTML = `
            <span class="quiz-progress-text">Question ${currentQuizIndex + 1} of ${quizQuestions.length}</span>
            <h3>${q.question}</h3>
            <div class="quiz-options-grid">${optionsHTML}</div>`;
    } else {
        questionBox.style.display = 'none';
        resultBox.style.display = 'block';

        const title = resultBox.querySelector('h3');
        const scoreText = document.getElementById('quiz-score-text');
        if (!scoreText) return;

        if (quizScore < 4) {
            if (title) title.innerText = "হুমম... দেখে নিলাম! 😒";
            scoreText.innerHTML = `তোমার স্কোর: <b>${quizScore} / ${quizQuestions.length}</b><br><br><span style="font-size:1.05rem;font-weight:600;color:#C62828;">"এই জানো তুমি আমার সম্পর্কে! 🤨😒"</span><br><br>আরেকবার খেলে নিজের মানসম্মান বাঁচাও দেখি! 😂`;
            rainEmojis(resultBox, ['😢', '🤦‍♂️', '🥀', '😒', '💧']);
        } else if (quizScore === quizQuestions.length) {
            if (title) title.innerText = "🎉 পারফেক্ট স্কোর! ✨";
            scoreText.innerHTML = `অসাধারণ! তুমি তো সবকটি উত্তর একদম সঠিক দিয়েছো! তুমি আমার একদম পারফেক্ট রানি! 👑💖<br>স্কোর: <b>${quizScore} / ${quizQuestions.length}</b>`;
            rainEmojis(resultBox, ['🎉', '🎊', '✨', '💖', '👑']);
        } else {
            if (title) title.innerText = "🎉 দারুণ খেলেছ! ✨";
            scoreText.innerHTML = `বাহ! বেশ ভালোই জানো দেখছি! তোমার স্কোর: <b>${quizScore} / ${quizQuestions.length}</b> ✨<br>ঝুমা, তুমি আসলেই আমার সবকিছু মনে রাখো! 🥰`;
            rainEmojis(resultBox, ['🎉', '✨', '💖', '🥰', '🎈']);
        }
    }
}

function selectQuizAnswer(selectedIdx, correctIdx, isSpecialQuestion) {
    const buttons = document.querySelectorAll('.quiz-option-btn');

    if (isSpecialQuestion) {
        buttons.forEach(btn => btn.style.pointerEvents = 'none');
        buttons[selectedIdx].classList.add('correct');
        quizScore++;
        playPopSound();
        setTimeout(() => {
            const modal = document.getElementById('quiz-custom-modal');
            if (modal) modal.classList.add('show');
        }, 300);
        return;
    }

    buttons.forEach((btn, idx) => {
        btn.style.pointerEvents = 'none';
        if (idx === correctIdx) btn.classList.add('correct');
        else if (idx === selectedIdx) btn.classList.add('wrong');
    });

    if (selectedIdx === correctIdx) {
        quizScore++;
        playPopSound();
    }

    setTimeout(() => {
        currentQuizIndex++;
        loadQuizQuestion();
    }, 1100);
}

function closeQuizSpecialModal() {
    const modal = document.getElementById('quiz-custom-modal');
    if (modal) modal.classList.remove('show');
    currentQuizIndex++;
    loadQuizQuestion();
}

function restartQuiz() {
    currentQuizIndex = 0;
    quizScore = 0;
    loadQuizQuestion();
}

// ==========================================
// 12. Section 10: Scratch Cards
// ==========================================
const scratchCouponsData = [
    { title: "Coupon #1: Free Head Massage 💆‍♀️", desc: "যখনই ক্লান্তি লাগবে, এক ঘণ্টা চটজলদি মাথার মাসাজ ফ্রি!" },
    { title: "Coupon #2: Big Pizza Treat 🍕", desc: "তোমার পছন্দের ফ্লেভারের আস্ত একটা বড় পিৎজা ট্রিট আমার তরফ থেকে!" },
    { title: "Coupon #3: Movie Night Choice 🎬", desc: "মুভি বা কার্টুন নাইট! সিনেমা বা শো সম্পূর্ণ ঝুমার চয়েস অনুযায়ী হবে।" },
    { title: "Coupon #4: Unlimited Hugs & Kisses 🤗", desc: "যখনই দেখা হবে, আনলিমিটেড হাগস এবং মিষ্টি ভালোবাসা রিডিম করতে পারবে!" }
];
let scratchRendered = false;

// Section ta visible hoye gele tarpor canvas banate hobe, nahole size 0 ashe
function renderScratchCards() {
    if (scratchRendered) return;
    const container = document.getElementById('scratch-cards-container');
    if (!container) return;

    container.innerHTML = scratchCouponsData.map((c, index) => `
        <div class="scratch-card-box">
            <div class="scratch-inner-content">
                <h4>${c.title}</h4>
                <p>${c.desc}</p>
            </div>
            <div class="scratch-canvas-wrapper" id="canvas-wrap-${index}">
                <canvas class="scratch-canvas" id="scratch-canvas-${index}"></canvas>
            </div>
        </div>`).join('');
    scratchRendered = true;

    requestAnimationFrame(() => {
        scratchCouponsData.forEach((_, i) => initScratchCanvas(i));
    });
}

function initScratchCanvas(index) {
    const canvas = document.getElementById(`scratch-canvas-${index}`);
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const wrapper = canvas.parentElement;

    const width = wrapper.clientWidth || 350;
    const height = wrapper.clientHeight || 110;
    canvas.width = width;
    canvas.height = height;

    ctx.fillStyle = "#C8A29A";
    ctx.fillRect(0, 0, width, height);
    ctx.font = "bold 14px 'Playfair Display', sans-serif";
    ctx.fillStyle = "#FFFFFF";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("✨ Scratch Here to Reveal! ✨", width / 2, height / 2);

    let isDrawing = false;
    let revealed = false;
    let moveCount = 0;

    function getPos(e) {
        const rect = canvas.getBoundingClientRect();
        const p = (e.touches && e.touches.length) ? e.touches[0] : e;
        return { x: p.clientX - rect.left, y: p.clientY - rect.top };
    }

    function scratch(e) {
        if (!isDrawing || revealed) return;
        if (e.cancelable) e.preventDefault();
        const pos = getPos(e);
        ctx.globalCompositeOperation = 'destination-out';
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, 25, 0, Math.PI * 2);
        ctx.fill();

        // protibar check korle lag kore, tai 5 ta move por por check
        moveCount++;
        if (moveCount % 5 === 0) {
            if (isScratchedEnough(canvas)) {
                revealed = true;
                wrapper.style.transition = 'opacity 0.6s ease';
                wrapper.style.opacity = '0';
                setTimeout(() => wrapper.remove(), 600);
                playPopSound();
            }
        }
    }

    canvas.addEventListener('mousedown', e => { isDrawing = true; scratch(e); });
    canvas.addEventListener('mousemove', scratch);
    window.addEventListener('mouseup', () => { isDrawing = false; });
    canvas.addEventListener('touchstart', e => { isDrawing = true; scratch(e); }, { passive: false });
    canvas.addEventListener('touchmove', scratch, { passive: false });
    window.addEventListener('touchend', () => { isDrawing = false; });
}

function isScratchedEnough(canvas) {
    const ctx = canvas.getContext('2d');
    const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let transparent = 0, total = 0;
    for (let i = 3; i < pixels.length; i += 40) {
        total++;
        if (pixels[i] < 128) transparent++;
    }
    return transparent / total > 0.40;
}
// ==========================================
// 13. Section 11: 3D Museum (Pro Controls)
// Drag-look + inertia, WASD/arrows, hold-to-walk buttons,
// smooth physics, head-bob, tap-a-photo-to-zoom, collision slide.
// ==========================================
const museumPhotos = [];
for (let i = 1; i <= 69; i++) {
    museumPhotos.push({ img: `assets/images/jhuma (${i}).jpg`, caption: `Memory ${i} 💖` });
}

const MUSEUM_CFG = {
    room: { W: 10, L: 110, H: 4.5 }, // ৬৯টি ছবির জন্য রুমের দৈর্ঘ্য বাড়ানো হলো
    eye: 1.6,
    walkSpeed: 3.4,      // units / second
    sprintMul: 1.8,      // Shift dhorle
    turnSpeed: 1.9,      // rad / second (arrow / button hold)
    accel: 9,            // movement smoothing
    lookSmooth: 16,      // camera angle smoothing
    dragSens: 0.0042,    // radians per pixel
    pitchLimit: Math.PI / 3,
    bounds: { x: 4.2, z: 52 },
    tapThreshold: 7,     // px: er kom nore gele "tap", beshi hole "drag"
    focusDist: 3.0
};

const MUSEUM_DIR_KEYS = { forward: 'forward', backward: 'backward', left: 'turnLeft', right: 'turnRight' };

const MUSEUM_KEYMAP = {
    ArrowUp: 'forward', KeyW: 'forward',
    ArrowDown: 'backward', KeyS: 'backward',
    ArrowLeft: 'turnLeft', KeyQ: 'turnLeft',
    ArrowRight: 'turnRight', KeyE: 'turnRight',
    KeyA: 'strafeL', KeyD: 'strafeR',
    ShiftLeft: 'sprint', ShiftRight: 'sprint'
};

const museum = {
    inited: false,
    running: false,
    raf: null,
    last: 0,
    renderer: null,
    scene: null,
    camera: null,
    canvas: null,
    raycaster: null,
    photoMeshes: [],
    pos: null,
    vel: null,
    yaw: 0, pitch: 0,
    yawT: 0, pitchT: 0,
    bob: 0,
    keys: { forward: false, backward: false, turnLeft: false, turnRight: false, strafeL: false, strafeR: false, sprint: false },
    drag: null,
    lookVel: { yaw: 0, pitch: 0 },
    focus: null,
    hudCaption: null,
    hudHint: null,
    hintTimer: null,
    buttonsBound: false
};

// ---------- helpers ----------
function shortestAngle(from, to) {
    return ((to - from + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
}

function clearMuseumInput() {
    Object.keys(museum.keys).forEach(k => museum.keys[k] = false);
    museum.drag = null;
}

function makeCaptionTexture(text) {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 96;
    const g = c.getContext('2d');
    g.fillStyle = '#FFFDF9';
    g.fillRect(0, 0, c.width, c.height);
    g.fillStyle = '#5C4B43';
    g.font = 'bold 44px Georgia, serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(text, c.width / 2, c.height / 2);
    return new THREE.CanvasTexture(c);
}

function addMuseumFrame(scene, loader, data, x, z, rotY, maxAniso) {
    const group = new THREE.Group();

    // gold frame
    const border = new THREE.Mesh(
        new THREE.BoxGeometry(2.3, 1.8, 0.1),
        new THREE.MeshLambertMaterial({ color: 0xD4AF37 })
    );
    group.add(border);

    // cream mount (passe-partout)
    const mount = new THREE.Mesh(
        new THREE.PlaneGeometry(2.1, 1.6),
        new THREE.MeshBasicMaterial({ color: 0xFFFDF9 })
    );
    mount.position.z = 0.055;
    group.add(mount);

    // photo
    const photoMat = new THREE.MeshBasicMaterial({ color: 0xE8A5AC });
    const photo = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 1.6), photoMat);
    photo.position.z = 0.06;
    group.add(photo);

    loader.load(
        data.img,
        tex => {
            tex.anisotropy = maxAniso;
            const iw = tex.image.width, ih = tex.image.height;
            const s = Math.min(2.0 / iw, 1.5 / ih);
            photo.scale.set((iw * s) / 2.1, (ih * s) / 1.6, 1);
            photoMat.map = tex;
            photoMat.color.set(0xffffff);
            photoMat.needsUpdate = true;
        },
        undefined,
        () => {}
    );

    const cap = new THREE.Mesh(
        new THREE.PlaneGeometry(1.8, 0.34),
        new THREE.MeshBasicMaterial({ map: makeCaptionTexture(data.caption) })
    );
    cap.position.set(0, -1.1, 0.06);
    group.add(cap);

    group.position.set(x, 2.3, z);
    group.rotation.y = rotY;
    scene.add(group);

    photo.userData.frame = {
        caption: data.caption,
        pos: group.position.clone(),
        normal: new THREE.Vector3(Math.sin(rotY), 0, Math.cos(rotY))
    };
    museum.photoMeshes.push(photo);
}

// ---------- HUD (hint + caption) ----------
function createMuseumHud(container) {
    const base = {
        position: 'absolute', left: '50%', transform: 'translateX(-50%)',
        padding: '6px 14px', borderRadius: '20px',
        background: 'rgba(255,253,249,0.92)', color: '#5C4B43',
        fontSize: '0.75rem', fontWeight: '600', textAlign: 'center',
        pointerEvents: 'none', opacity: '0', transition: 'opacity 0.35s ease',
        maxWidth: '90%', boxShadow: '0 2px 10px rgba(0,0,0,0.25)'
    };

    const hint = document.createElement('div');
    Object.assign(hint.style, base, { top: '10px' });
    hint.textContent = '👆 Drag to look • WASD / Arrows to walk • Tap a photo to zoom';
    container.appendChild(hint);

    const caption = document.createElement('div');
    Object.assign(caption.style, base, { bottom: '10px', fontSize: '0.85rem' });
    container.appendChild(caption);

    museum.hudHint = hint;
    museum.hudCaption = caption;

    requestAnimationFrame(() => { hint.style.opacity = '1'; });
    museum.hintTimer = setTimeout(hideMuseumHint, 6000);
}

function hideMuseumHint() {
    clearTimeout(museum.hintTimer);
    if (museum.hudHint) museum.hudHint.style.opacity = '0';
}

function showMuseumCaption(text) {
    if (!museum.hudCaption) return;
    museum.hudCaption.textContent = text + '  •  tap anywhere to exit zoom';
    museum.hudCaption.style.opacity = '1';
}

function cancelMuseumFocus() {
    if (!museum.focus) return;
    museum.focus = null;
    if (museum.hudCaption) museum.hudCaption.style.opacity = '0';
}

// ---------- tap a photo -> camera glide ----------
function tryMuseumFocusAt(clientX, clientY) {
    const rect = museum.canvas.getBoundingClientRect();
    const ndc = new THREE.Vector2(
        ((clientX - rect.left) / rect.width) * 2 - 1,
        -((clientY - rect.top) / rect.height) * 2 + 1
    );
    museum.raycaster.setFromCamera(ndc, museum.camera);
    const hits = museum.raycaster.intersectObjects(museum.photoMeshes, false);

    if (hits.length) {
        const f = hits[0].object.userData.frame;
        museum.focus = {
            pos: new THREE.Vector3(
                f.pos.x + f.normal.x * MUSEUM_CFG.focusDist,
                MUSEUM_CFG.eye + 0.1,
                f.pos.z + f.normal.z * MUSEUM_CFG.focusDist
            ),
            yaw: Math.atan2(f.normal.x, f.normal.z),
            pitch: 0.1
        };
        showMuseumCaption(f.caption);
        hideMuseumHint();
        playPopSound();
    } else {
        cancelMuseumFocus();
    }
}

// ---------- pointer (mouse + touch + pen) look controls ----------
function bindMuseumPointer(canvas) {
    canvas.style.touchAction = 'none';
    canvas.style.cursor = 'grab';
    canvas.style.display = 'block';

    canvas.addEventListener('pointerdown', e => {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        canvas.setPointerCapture(e.pointerId);
        museum.drag = {
            id: e.pointerId,
            startX: e.clientX, startY: e.clientY,
            lastX: e.clientX, lastY: e.clientY,
            lastT: performance.now(),
            moved: false
        };
        museum.lookVel.yaw = 0;
        museum.lookVel.pitch = 0;
    });

    canvas.addEventListener('pointermove', e => {
        const d = museum.drag;
        if (!d || d.id !== e.pointerId) return;

        if (!d.moved) {
            const dist = Math.hypot(e.clientX - d.startX, e.clientY - d.startY);
            if (dist > MUSEUM_CFG.tapThreshold) {
                d.moved = true;
                canvas.style.cursor = 'grabbing';
                cancelMuseumFocus();
                hideMuseumHint();
            } else {
                return;
            }
        }

        const now = performance.now();
        const dt = Math.max((now - d.lastT) / 1000, 0.001);
        const dx = e.clientX - d.lastX;
        const dy = e.clientY - d.lastY;
        const s = MUSEUM_CFG.dragSens;

        museum.yawT -= dx * s;
        museum.pitchT = Math.max(-MUSEUM_CFG.pitchLimit, Math.min(MUSEUM_CFG.pitchLimit, museum.pitchT - dy * s));

        const clamp = v => Math.max(-6, Math.min(6, v));
        museum.lookVel.yaw = museum.lookVel.yaw * 0.5 + clamp(-dx * s / dt) * 0.5;
        museum.lookVel.pitch = museum.lookVel.pitch * 0.5 + clamp(-dy * s / dt) * 0.5;

        d.lastX = e.clientX;
        d.lastY = e.clientY;
        d.lastT = now;
    });

    const endDrag = e => {
        const d = museum.drag;
        if (!d || d.id !== e.pointerId) return;
        canvas.style.cursor = 'grab';

        if (e.type === 'pointerup' && !d.moved) {
            tryMuseumFocusAt(e.clientX, e.clientY);
        }
        if (performance.now() - d.lastT > 90) {
            museum.lookVel.yaw = 0;
            museum.lookVel.pitch = 0;
        }
        museum.drag = null;
    };
    canvas.addEventListener('pointerup', endDrag);
    canvas.addEventListener('pointercancel', endDrag);
}

// ---------- on-screen buttons ----------
function bindMuseumButtons() {
    if (museum.buttonsBound) return;
    museum.buttonsBound = true;

    document.querySelectorAll('#section-11 .museum-ctrl-btn').forEach(btn => {
        const dir = btn.dataset.dir || ((btn.getAttribute('onclick') || '').match(/'(\w+)'/) || [])[1];
        const key = MUSEUM_DIR_KEYS[dir];
        if (!key) return;

        btn.removeAttribute('onclick');
        btn.style.touchAction = 'none';
        btn.style.userSelect = 'none';
        btn.style.webkitUserSelect = 'none';

        let pressedAt = 0;
        let releasing = false;

        btn.addEventListener('pointerdown', e => {
            e.preventDefault();
            try { btn.setPointerCapture(e.pointerId); } catch (_) {}
            museum.keys[key] = true;
            pressedAt = performance.now();
            releasing = false;
            btn.classList.add('pressed');
            hideMuseumHint();
        });

        const release = () => {
            if (!museum.keys[key] || releasing) return;
            releasing = true;
            const wait = Math.max(0, 160 - (performance.now() - pressedAt));
            setTimeout(() => {
                museum.keys[key] = false;
                btn.classList.remove('pressed');
                releasing = false;
            }, wait);
        };
        ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(ev => btn.addEventListener(ev, release));
    });
}

function moveMuseumPlayer(dir) {
    if (!museum.inited) return;
    const key = MUSEUM_DIR_KEYS[dir];
    if (!key) return;
    museum.keys[key] = true;
    setTimeout(() => { museum.keys[key] = false; }, 180);
}

// ---------- keyboard ----------
function museumSectionActive() {
    const sec = document.getElementById('section-11');
    return !!(sec && sec.classList.contains('active') && museum.inited);
}

document.addEventListener('keydown', e => {
    if (!museumSectionActive()) return;
    const tag = (e.target && e.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    const action = MUSEUM_KEYMAP[e.code];
    if (!action) return;
    e.preventDefault();
    museum.keys[action] = true;
    hideMuseumHint();
});

document.addEventListener('keyup', e => {
    const action = MUSEUM_KEYMAP[e.code];
    if (action) museum.keys[action] = false;
});

window.addEventListener('blur', clearMuseumInput);

// ---------- scene ----------
function initMuseum() {
    const container = document.getElementById('museum-canvas-container');
    if (!container) return;

    if (typeof THREE === 'undefined') {
        container.innerHTML = '<p style="color:#fff;padding:20px;font-size:0.85rem;">3D library load hoy nai. Internet check koro. 😢</p>';
        return;
    }

    if (museum.inited) {
        museum.running = true;
        resizeMuseum();
        startMuseumLoop();
        return;
    }

    const w = container.clientWidth || 400;
    const h = container.clientHeight || 320;
    const { W, L, H } = MUSEUM_CFG.room;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x1a1a1a);
    scene.fog = new THREE.Fog(0x1a1a1a, 15, 80);

    const camera = new THREE.PerspectiveCamera(70, w / h, 0.1, 150);
    camera.rotation.order = 'YXZ';

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // lights
    scene.add(new THREE.AmbientLight(0xffffff, 0.7));
    [-40, -20, 0, 20, 40].forEach(z => {
        const p = new THREE.PointLight(0xfff1e0, 0.6, 30);
        p.position.set(0, 4, z);
        scene.add(p);
    });

    // room
    const wallMat = new THREE.MeshLambertMaterial({ color: 0xf6e7e0, side: THREE.DoubleSide });

    const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, L), new THREE.MeshLambertMaterial({ color: 0x4a3033, side: THREE.DoubleSide }));
    floor.rotation.x = -Math.PI / 2;
    scene.add(floor);

    const ceil = new THREE.Mesh(new THREE.PlaneGeometry(W, L), new THREE.MeshLambertMaterial({ color: 0xfff8f2, side: THREE.DoubleSide }));
    ceil.rotation.x = Math.PI / 2;
    ceil.position.y = H;
    scene.add(ceil);

    const left = new THREE.Mesh(new THREE.PlaneGeometry(L, H), wallMat);
    left.rotation.y = Math.PI / 2;
    left.position.set(-W / 2, H / 2, 0);
    scene.add(left);

    const right = new THREE.Mesh(new THREE.PlaneGeometry(L, H), wallMat);
    right.rotation.y = -Math.PI / 2;
    right.position.set(W / 2, H / 2, 0);
    scene.add(right);

    const front = new THREE.Mesh(new THREE.PlaneGeometry(W, H), wallMat);
    front.position.set(0, H / 2, -L / 2);
    scene.add(front);

    const back = new THREE.Mesh(new THREE.PlaneGeometry(W, H), wallMat);
    back.rotation.y = Math.PI;
    back.position.set(0, H / 2, L / 2);
    scene.add(back);

    // frames (Dynamic distribution for all 69 photos along left and right walls)
    museum.photoMeshes = [];
    const loader = new THREE.TextureLoader();
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    
    const half = Math.ceil(museumPhotos.length / 2);
    const zStart = -48;
    const zEnd = 48;
    
    // Left wall frames
    for (let i = 0; i < half; i++) {
        const z = zStart + (i / (half - 1 || 1)) * (zEnd - zStart);
        addMuseumFrame(scene, loader, museumPhotos[i], -W / 2 + 0.06, z, Math.PI / 2, maxAniso);
    }
    
    // Right wall frames
    for (let i = 0; i < museumPhotos.length - half; i++) {
        const z = zStart + (i / (museumPhotos.length - half - 1 || 1)) * (zEnd - zStart);
        addMuseumFrame(scene, loader, museumPhotos[half + i], W / 2 - 0.06, z, -Math.PI / 2, maxAniso);
    }

    // state
    museum.scene = scene;
    museum.camera = camera;
    museum.renderer = renderer;
    museum.canvas = renderer.domElement;
    museum.raycaster = new THREE.Raycaster();
    museum.pos = new THREE.Vector3(0, MUSEUM_CFG.eye, 50); // Start near the entrance
    museum.vel = new THREE.Vector3();
    museum.yaw = museum.yawT = 0;
    museum.pitch = museum.pitchT = 0;
    museum.focus = null;

    bindMuseumPointer(museum.canvas);
    bindMuseumButtons();
    createMuseumHud(container);

    if (typeof ResizeObserver !== 'undefined') {
        new ResizeObserver(resizeMuseum).observe(container);
    } else {
        window.addEventListener('resize', resizeMuseum);
    }

    museum.inited = true;
    museum.running = true;
    startMuseumLoop();
}

function resizeMuseum() {
    if (!museum.inited) return;
    const container = document.getElementById('museum-canvas-container');
    const w = container.clientWidth, h = container.clientHeight;
    if (!w || !h) return;
    museum.camera.aspect = w / h;
    museum.camera.updateProjectionMatrix();
    museum.renderer.setSize(w, h);
}

// ---------- game loop ----------
function updateMuseum(dt) {
    const m = museum, k = m.keys, cfg = MUSEUM_CFG;

    const turnDir = (k.turnLeft ? 1 : 0) - (k.turnRight ? 1 : 0);
    if (turnDir) {
        cancelMuseumFocus();
        m.yawT += turnDir * cfg.turnSpeed * dt;
    }

    if (!m.drag && (Math.abs(m.lookVel.yaw) > 0.01 || Math.abs(m.lookVel.pitch) > 0.01)) {
        m.yawT += m.lookVel.yaw * dt;
        m.pitchT = Math.max(-cfg.pitchLimit, Math.min(cfg.pitchLimit, m.pitchT + m.lookVel.pitch * dt));
        const decay = Math.exp(-5 * dt);
        m.lookVel.yaw *= decay;
        m.lookVel.pitch *= decay;
    }

    const f = (k.forward ? 1 : 0) - (k.backward ? 1 : 0);
    const s = (k.strafeR ? 1 : 0) - (k.strafeL ? 1 : 0);
    if (f || s) cancelMuseumFocus();

    if (m.focus) {
        const a = 1 - Math.exp(-4 * dt);
        m.pos.lerp(m.focus.pos, a);
        m.yawT += shortestAngle(m.yawT, m.focus.yaw) * a;
        m.pitchT += (m.focus.pitch - m.pitchT) * a;
        m.vel.set(0, 0, 0);
    } else {
        const sin = Math.sin(m.yaw), cos = Math.cos(m.yaw);
        let tx = -sin * f + cos * s;
        let tz = -cos * f - sin * s;
        const len = Math.hypot(tx, tz);
        if (len > 1) { tx /= len; tz /= len; }

        const speed = cfg.walkSpeed * (k.sprint ? cfg.sprintMul : 1);
        const a = 1 - Math.exp(-cfg.accel * dt);
        m.vel.x += (tx * speed - m.vel.x) * a;
        m.vel.z += (tz * speed - m.vel.z) * a;

        m.pos.x += m.vel.x * dt;
        m.pos.z += m.vel.z * dt;

        const bx = cfg.bounds.x, bz = cfg.bounds.z;
        if (m.pos.x > bx) { m.pos.x = bx; m.vel.x = 0; }
        if (m.pos.x < -bx) { m.pos.x = -bx; m.vel.x = 0; }
        if (m.pos.z > bz) { m.pos.z = bz; m.vel.z = 0; }
        if (m.pos.z < -bz) { m.pos.z = -bz; m.vel.z = 0; }
    }

    const b = 1 - Math.exp(-cfg.lookSmooth * dt);
    m.yaw += (m.yawT - m.yaw) * b;
    m.pitch += (m.pitchT - m.pitch) * b;

    const sp = Math.hypot(m.vel.x, m.vel.z);
    m.bob += sp * dt * 2.6;
    const bobY = Math.sin(m.bob) * 0.035 * Math.min(1, sp / cfg.walkSpeed);

    m.camera.position.set(m.pos.x, m.pos.y + bobY, m.pos.z);
    m.camera.rotation.set(m.pitch, m.yaw, 0);
}

function startMuseumLoop() {
    cancelAnimationFrame(museum.raf);
    museum.last = performance.now();

    const tick = now => {
        if (!museum.running) return;
        const dt = Math.min((now - museum.last) / 1000, 0.05);
        museum.last = now;
        updateMuseum(dt);
        museum.renderer.render(museum.scene, museum.camera);
        museum.raf = requestAnimationFrame(tick);
    };
    museum.raf = requestAnimationFrame(tick);
}

function pauseMuseum() {
    museum.running = false;
    cancelAnimationFrame(museum.raf);
    clearMuseumInput();
}
// ==========================================
// 14. Hero slider
// ==========================================
function initHeroImageSlider() {
    const slides = document.querySelectorAll('.hero-slide');
    if (slides.length === 0) return;
    let current = 0;
    setInterval(() => {
        slides[current].classList.remove('active');
        current = (current + 1) % slides.length;
        slides[current].classList.add('active');
    }, 2000);
}

// ==========================================
// 15. Firebase Q&A (dynamic import, module chhara kaj kore)
// ==========================================
const firebaseConfig = {
    apiKey: "AIzaSyBOm7zifvH7ejHklmsog4agn0L7GI524J8",
    authDomain: "jhuma-s-world.firebaseapp.com",
    projectId: "jhuma-s-world",
    storageBucket: "jhuma-s-world.firebasestorage.app",
    messagingSenderId: "900243368308",
    appId: "1:900243368308:web:4bb02e87aa6e41cee4e421",
    measurementId: "G-N8MSSS4VYJ"
};

let fb = null;

async function initFirebase() {
    try {
        const appMod = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js");
        const fsMod = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js");
        const app = appMod.initializeApp(firebaseConfig);
        fb = { db: fsMod.getFirestore(app), ...fsMod };
        listenQna();
    } catch (e) {
        console.error("Firebase load error:", e);
    }
}

function listenQna() {
    const q = fb.query(fb.collection(fb.db, "questions"), fb.orderBy("createdAt", "desc"));
    fb.onSnapshot(q, snapshot => {
        const feed = document.getElementById('qna-feed-container');
        const adminList = document.getElementById('admin-questions-list');
        if (!feed || !adminList) return;

        let feedHTML = "";
        let adminHTML = "";

        snapshot.forEach(docSnap => {
            const data = docSnap.data();
            const id = docSnap.id;
            const question = escapeHTML(data.question || "");
            const answer = escapeHTML(data.answer || "");

            let item = `
                <div style="background:#FFF5F6;border:1.5px solid #E8A5AC;padding:12px 15px;border-radius:14px;">
                    <p style="font-size:0.9rem;color:#5C4B43;margin:0;"><b>ঝুমু:</b> ${question}</p>
                </div>`;
            if (answer) {
                item += `
                <div style="background:#F0F4F8;border:1.5px solid #A5C4E8;padding:12px 15px;border-radius:14px;margin-left:15px;">
                    <p style="font-size:0.9rem;color:#2C4A6F;margin:0;"><b>অ্যাডমিন:</b> ${answer}</p>
                </div>`;
            }
            feedHTML += `<div style="display:flex;flex-direction:column;gap:8px;">${item}</div>`;

            adminHTML += `
                <div style="background:#fff;padding:10px;border-radius:10px;border:1px solid #ccc;">
                    <p style="font-size:0.85rem;margin:0 0 5px 0;"><b>প্রশ্ন:</b> ${question}</p>
                    <p style="font-size:0.85rem;margin:0 0 5px 0;color:#666;"><b>বর্তমান উত্তর:</b> ${answer || 'উত্তরের অপেক্ষায়...'}</p>
                    <input type="text" id="ans-${id}" placeholder="উত্তর এখানে লিখো..." style="width:100%;padding:6px;font-size:0.85rem;border:1px solid #A5C4E8;border-radius:6px;margin-bottom:5px;">
                    <button onclick="submitAdminAnswer('${id}')" style="background:#2C4A6F;color:#fff;border:none;padding:5px 10px;border-radius:6px;font-size:0.8rem;cursor:pointer;">Reply ✨</button>
                </div>`;
        });

        feed.innerHTML = feedHTML;
        adminList.innerHTML = adminHTML;
    }, err => console.error("Snapshot error:", err));
}

async function submitJhumaQuestion() {
    const input = document.getElementById('jhuma-question-input');
    if (!input) return;
    const text = input.value.trim();
    if (!text) {
        alert("দয়া করে কিছু একটা লিখো ঝুমু!");
        return;
    }
    if (!fb) {
        alert("কানেকশন এখনো রেডি হয়নি, একটু পর আবার চেষ্টা করো।");
        return;
    }
    try {
        await fb.addDoc(fb.collection(fb.db, "questions"), {
            question: text,
            answer: "",
            createdAt: new Date()
        });
        input.value = "";
        alert("প্রশ্ন সফলভাবে চলে গেছে! 🌸");
    } catch (e) {
        console.error("Error adding document:", e);
        alert("সমস্যা হয়েছে, আবার চেষ্টা করো।");
    }
}

async function submitAdminAnswer(id) {
    const ansInput = document.getElementById(`ans-${id}`);
    if (!ansInput || !fb) return;
    const answerText = ansInput.value.trim();
    if (!answerText) return;
    try {
        await fb.updateDoc(fb.doc(fb.db, "questions", id), { answer: answerText });
        alert("উত্তর সফলভাবে সেভ হয়েছে! 💙");
    } catch (e) {
        console.error("Error updating document:", e);
    }
}

function toggleAdminPanel() {
    const pass = prompt("সিক্রেট পাসওয়ার্ড দাও ব্রো:");
    if (pass === "1234") { // nijer moto bodlay nao
        const panel = document.getElementById('admin-panel-box');
        if (panel) panel.style.display = panel.style.display === "none" ? "block" : "none";
    } else if (pass !== null) {
        alert("ভুল পাসওয়ার্ড!");
    }
}

// ==========================================
// 16. Page load (ekta-i listener)
// ==========================================
window.addEventListener('DOMContentLoaded', () => {
    updateHubProgress();
    renderPolaroids();
    renderFortuneCookies();
    initWishVault3D();
    loadQuizQuestion();
    updateAwardView();
    initHeroImageSlider();
    initFirebase();
});

// No বাটনে ক্লিক করলে যে ফানি পপআপ বা ওয়ার্নিং আসবে
function handleNoClick() {
    alert("How dare u! 😾 Giye 'Yes' e click koro, r kono option nai! 😂💖");
}

// Yes বাটনে ক্লিক করলে কোশ্চেন হাইড হয়ে ইমোশনাল লেটার আসবে
function handleYesClick() {
    const questionArea = document.getElementById('question-area');
    const loveLetter = document.getElementById('final-love-letter');

    if (questionArea) questionArea.style.display = 'none';
    if (loveLetter) {
        loveLetter.style.display = 'block';
    }

    // সেলিব্রেশন বা ইমোজি রেইন ইফেক্ট (যদি আগের কোডে rainEmojis ফাংশন থাকে)
    if (typeof rainEmojis === 'function') {
        rainEmojis(document.getElementById('section-final-question'), ['💍', '💖', '✨', '❤️', '🌹'], 35);
    }
}





/// ==========================================================
// FINAL QUESTION & LETTER FLOW SCRIPT
// ==========================================================
(function () {
    'use strict';

    const SECTION_KEY = 'final-question';
    const SECTION_ID  = 'section-final-question';

    const NO_LINES = [
        'Go back and click <b>YES</b>! 😤💖',
        'Ekbar bollam to... go back and click <b>YES</b>! 😡',
        'Abar No?! 😾 Ekdom <b>YES</b> e chapo, ekhoni!',
        'Tumi eta nijeo jano, <b>YES</b> chhara kono option nai! 🙄💖'
    ];

    let noCount = 0;
    let rainTimers = [];

    // ---------- Small WebAudio sounds ----------
    function tone(freqs, step, dur, type, vol) {
        try {
            const AC = window.AudioContext || window.webkitAudioContext;
            if (!AC) return;
            const ctx = new AC();
            freqs.forEach((f, i) => {
                const o = ctx.createOscillator(), g = ctx.createGain();
                const t = ctx.currentTime + i * step;
                o.type = type; o.frequency.value = f;
                g.gain.setValueAtTime(0, t);
                g.gain.linearRampToValueAtTime(vol, t + 0.02);
                g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
                o.connect(g); g.connect(ctx.destination);
                o.start(t); o.stop(t + dur + 0.05);
            });
            setTimeout(() => ctx.close(), (freqs.length * step + dur + 0.3) * 1000);
        } catch (e) {}
    }

    // ---------- View switcher ----------
    function show(view) {
        ['wish', 'suspense', 'question', 'no', 'yes'].forEach(v => {
            const el = document.getElementById('fq-view-' + v);
            if (!el) return;
            const on = v === view;
            el.style.display = on ? 'block' : 'none';
            el.classList.remove('pop');
            if (on) { void el.offsetWidth; el.classList.add('pop'); }
        });
        const sec = document.getElementById(SECTION_ID);
        if (sec) sec.scrollTop = 0;
    }

    function clearRain() {
        rainTimers.forEach(clearTimeout);
        rainTimers = [];
        const sec = document.getElementById(SECTION_ID);
        if (sec) sec.querySelectorAll('.fq-rain').forEach(n => n.remove());
    }

    function rain() {
        const sec = document.getElementById(SECTION_ID);
        if (!sec) return;
        const emojis = ['💖', '✨', '🎉', '💍', '🌸', '💗', '🥰'];
        for (let i = 0; i < 40; i++) {
            rainTimers.push(setTimeout(() => {
                const s = document.createElement('span');
                s.className = 'fq-rain';
                s.textContent = emojis[Math.floor(Math.random() * emojis.length)];
                s.style.left = Math.random() * Math.max(10, sec.clientWidth - 30) + 'px';
                s.style.top = (sec.scrollTop - 24) + 'px';
                s.style.fontSize = (1 + Math.random() * 0.8) + 'rem';
                s.style.setProperty('--fall', (sec.clientHeight + 60) + 'px');
                s.style.animationDuration = (2.2 + Math.random() * 1.4) + 's';
                sec.appendChild(s);
                setTimeout(() => s.remove(), 4000);
            }, i * 90));
        }
    }

    // ---------- Flow Actions ----------
    function showSuspense() {
        show('suspense');
        tone([300, 450, 600], 0.15, 0.4, 'triangle', 0.1);
        // 2 seconds suspense delay before showing the main question
        setTimeout(() => {
            show('question');
        }, 2000);
    }

    function chooseNo() {
        const text = document.getElementById('fq-no-text');
        if (text) text.innerHTML = NO_LINES[Math.min(noCount, NO_LINES.length - 1)];
        noCount++;
        show('no');
        tone([220, 165], 0.15, 0.35, 'sawtooth', 0.06);
    }

    function goBack() {
        show('question');
    }

    function chooseYes() {
        show('yes');
        tone([523, 659, 784, 1047, 1319, 1568], 0.12, 0.8, 'triangle', 0.13);
        rain();
    }

    window.fqShowSuspense = showSuspense;
    window.fqChooseNo = chooseNo;
    window.fqGoBack = goBack;
    window.fqChooseYes = chooseYes;

    function reset() {
        noCount = 0;
        clearRain();
        show('wish'); // Start from the first birthday letter view
    }

    const origGo = window.goToSection;
    window.goToSection = function (n) {
        origGo.apply(this, arguments);
        if (n === SECTION_KEY) reset();
    };

    document.addEventListener('DOMContentLoaded', reset);
})();
