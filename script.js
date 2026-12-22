const audioFileInput = document.querySelector('#file');
const playButton = document.querySelector('#playButton');
const pauseButton = document.querySelector('#pauseButton');
const restartButton = document.querySelector('#restartButton');
const canvas = document.querySelector('#canvas');
const canvasCtx = canvas.getContext('2d');

let audioFile;
let audioCtx;
let analyzer;
let data;
let currentFile = null;
let barAmplitudeMultiplier = 2;

playButton.addEventListener("click", (event) => {
    const file = audioFileInput.files[0];
    
    if (!file) return;

    if (currentFile != file) {
        
        if (file) {
            if (currentFile) {
                audioFile.pause();
            }

            console.log("Loading Audio");
            currentFile = file;
            const fileURL = URL.createObjectURL(file);
            audioFile = new Audio(fileURL);
            audioFile.currentTime = 0;
            audioFile.play();
            getAudioContext();
        }
    }
    else {
        audioFile.play();
    }
    draw();
})

pauseButton.addEventListener("click", (event) => {
    if (audioFile) {
        audioFile.pause();
    }
})

restartButton.addEventListener("click", (event) => {
    if (audioFile) {
        audioFile.currentTime = 0;
    }
})

function getAudioContext () {
    audioCtx = new AudioContext();
    const source = audioCtx.createMediaElementSource(audioFile);
    analyzer = audioCtx.createAnalyser();

    source.connect(analyzer);
    analyzer.connect(audioCtx.destination);
    analyzer.fftSize = 128;
    
    data =  new Uint8Array(analyzer.frequencyBinCount);

    console.log(data);

    audioCtx.resume();
}

function draw () {
    if (!audioFile.paused) { 
        analyzer.getByteFrequencyData(data);

        canvasCtx.clearRect(0, 0, canvas.width, canvas.height);

        const barWidth = canvas.width / data.length;

        for (i = 0; i < data.length; i++) {
            canvasCtx.fillRect(barWidth * i, canvas.height - (data[i] * barAmplitudeMultiplier), barWidth, (data[i] * barAmplitudeMultiplier));
        }

        requestAnimationFrame(draw);
    }
}