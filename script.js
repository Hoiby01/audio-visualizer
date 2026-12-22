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

playButton.addEventListener("click", (event) => {
    const file = audioFileInput.files[0];
    
    if (file) {
        const fileURL = URL.createObjectURL(file);
        audioFile = new Audio(fileURL);
        audioFile.currentTime = 0;
        audioFile.play();
    }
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

