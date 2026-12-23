const audioFileInput = document.querySelector('#file');
const playButton = document.querySelector('#playButton');
const pauseButton = document.querySelector('#pauseButton');
const restartButton = document.querySelector('#restartButton');
const canvas = document.querySelector('#canvas');
const canvasCtx = canvas.getContext('2d');
const amplitudeSlider = document.querySelector('#amplitudeSlider');
const gapSlider = document.querySelector('#gapSlider');
const hueSlider = document.querySelector('#hueOffsetSlider');

let audioFile;
let audioCtx;
let analyzer;
let data;
let currentFile = null;
let barAmplitudeMultiplier = 2;
let gapWidth = 3;
let hueOffset = 0;
let currentVolume;
let canvasScaleMultiplier;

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

function draw() {
    canvas.width = screen.width;
    canvas.height = screen.height;
    if (!audioFile.paused) { 
        analyzer.getByteFrequencyData(data);
        
        canvasCtx.clearRect(0, 0, canvas.width, canvas.height);
        
        canvasCtx.translate(0, canvas.height);
        canvasCtx.scale(1, -1);
        
        //Set canvas size by volume
        getVolume(data);
        let canvasScale = calculateCanvasScaleMultiplier();
        console.log(canvasScale);
        canvasCtx.translate(canvas.width / 2, canvas.height / 2);
        canvasCtx.scale(canvasScale, canvasScale);
        canvasCtx.translate(-canvas.width / 2, -canvas.height / 2);

        const barWidth = (canvas.width - data.length * gapWidth) / data.length;
        
        for (let i = 0; i < data.length; i++) {
            canvasCtx.fillStyle = `hsl(${i / data.length * 360 + hueOffset}, 80%, 60%)`;
            
            canvasCtx.fillRect(barWidth * i + (gapWidth * i), data[i] * barAmplitudeMultiplier, barWidth, data[i] * barAmplitudeMultiplier);
        }

        requestAnimationFrame(draw);
    }
}

amplitudeSlider.addEventListener("input", (event) => {
    barAmplitudeMultiplier = amplitudeSlider.value;
})

gapSlider.addEventListener("input", (event) => {
    gapWidth = gapSlider.value;
})

hueSlider.addEventListener("input", (event) => {
    hueOffset = Number(hueSlider.value);
})

function getVolume (data) {
    let dataTotal = 0;
    for (i = 0; i < data.length; i++) {
        dataTotal += data[i];
    }
    currentVolume = dataTotal / data.length;
}

function remap(value, inMin, inMax, outMin, outMax) {
    return ((value - inMin) * (outMax - outMin)) / (inMax - inMin) + outMin;
}

function calculateCanvasScaleMultiplier () {
    return remap(currentVolume, 0, 200, .5, 1.5);
}
