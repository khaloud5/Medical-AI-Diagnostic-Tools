// ECG Rhythm Classification Model
// Loads a Teachable Machine (MobileNet transfer-learning CNN, TensorFlow.js) image
// model and classifies an uploaded ECG waveform image.
//
// More Teachable Machine API functions:
// https://github.com/googlecreativelab/teachablemachine-community/tree/master/libraries/image

const MODEL_URL = "https://teachablemachine.withgoogle.com/models/1jRYeGn3w/";

let model, labelContainer, maxPredictions;

// Load the image model
async function init() {
    const modelURL = MODEL_URL + 'model.json';
    const metadataURL = MODEL_URL + 'metadata.json';

    model = await tmImage.load(modelURL, metadataURL);
    maxPredictions = model.getTotalClasses();

    labelContainer = document.getElementById('label-container');
    labelContainer.innerHTML = '';
    for (let i = 0; i < maxPredictions; i++) {
        labelContainer.appendChild(document.createElement('div'));
    }
}

async function predict() {
    // predict can take in an image, video, or canvas HTML element
    const image = document.getElementById('imagePreview');
    const prediction = await model.predict(image, false);
    for (let i = 0; i < maxPredictions; i++) {
        const classPrediction =
            prediction[i].className + ': ' + prediction[i].probability.toFixed(2);
        labelContainer.childNodes[i].innerHTML = classPrediction;
    }
}

function readURL(input) {
    if (input.files && input.files[0]) {
        const reader = new FileReader();
        reader.onload = function (e) {
            $('#imagePreview').attr('src', e.target.result);
            $('#imagePreview').hide();
            $('#imagePreview').fadeIn(650);
        };
        reader.readAsDataURL(input.files[0]);
        init().then(() => {
            predict();
        });
    }
}

$('#imageUpload').change(function () {
    readURL(this);
});
