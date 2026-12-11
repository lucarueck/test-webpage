// HIER JONIS GEBURTSDATUM IM FORMAT DD-MM-YYYY EINTRAGEN:
const CORRECT_PASSWORD = "14-12-1999"; 

const form = document.getElementById("unlock-form");
const passwordInput = document.getElementById("password-input");
const errorMsg = document.getElementById("error-msg");
const loginScreen = document.getElementById("login-screen");
const giftScreen = document.getElementById("gift-screen");
const tripleAudio = document.getElementById("triple-audio"); 
const raceAudio = document.getElementById("race-audio");

tripleAudio.load();
raceAudio.load();

let audioContext;

async function loadAudioBuffer(url) {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Audio konnte nicht geladen werden: ${url}`);

    const data = await response.arrayBuffer();
    return audioContext.decodeAudioData(data);
}

function playRaceBuffer(buffer) {
    const source = audioContext.createBufferSource();
    const gain = audioContext.createGain();

    source.buffer = buffer;
    source.loop = true;
    gain.gain.value = 1;
    source.connect(gain);
    gain.connect(audioContext.destination);
    source.start();
}

async function playSequenceWithWebAudio() {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) throw new Error("Web Audio wird nicht unterstützt.");

    if (!audioContext) audioContext = new AudioContextClass();
    await audioContext.resume();

    const [tripleBuffer, raceBuffer] = await Promise.all([
        loadAudioBuffer("./oh-baby-a-triple.mp3"),
        loadAudioBuffer("./tu-tu-tu-du-max-verstappen.mp3")
    ]);

    const source = audioContext.createBufferSource();
    const gain = audioContext.createGain();

    source.buffer = tripleBuffer;
    gain.gain.value = 1;
    source.connect(gain);
    gain.connect(audioContext.destination);

    source.onended = () => playRaceBuffer(raceBuffer);
    source.start();
}

function startRaceSoundFallback() {
    raceAudio.loop = true;
    raceAudio.volume = 1;
    raceAudio.play().catch((error) => {
        console.log("Der Loop-Sound konnte nicht abgespielt werden:", error);
    });
}

form.addEventListener("submit", function (e) {
    e.preventDefault();

    const enteredPassword = passwordInput.value.trim();

    if (enteredPassword === CORRECT_PASSWORD) {
        // 1. Login ausblenden, Geschenk einblenden
        loginScreen.style.display = "none";
        giftScreen.style.display = "block";

        // 2. Konfetti abfeuern (falls Bibliothek geladen wurde)
        if (typeof confetti === "function") {
            confetti({
                particleCount: 180,
                spread: 90,
                origin: { y: 0.55 }
            });
        }

        // 3. Triple-Sound abspielen und danach den Renn-Sound im Loop starten
        playSequenceWithWebAudio().catch((error) => {
            console.log("Web-Audio-Fehler – verwende HTML-Audio-Fallback:", error);

            tripleAudio.currentTime = 0;
            tripleAudio.volume = 1;
            tripleAudio.onended = startRaceSoundFallback;
            tripleAudio.play().catch(() => startRaceSoundFallback());
        });

    } else {
        // Falsches Passwort: Fehlermeldung zeigen & Input wackeln lassen
        errorMsg.style.display = "block";
        passwordInput.classList.remove("shake");
        void passwordInput.offsetWidth;
        passwordInput.classList.add("shake");
        passwordInput.value = "";
    }
});