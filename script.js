const video = document.getElementById('video');
const canvas = document.getElementById('overlay');
const loadingDiv = document.getElementById('loading');
const registerBtn = document.getElementById('registerBtn');
const personNameInput = document.getElementById('personName');
const statusDiv = document.getElementById('status');

let labeledFaceDescriptors = [];
let faceMatcher = null;

const MODEL_URL = 'https://justadudewhohacks.github.io/face-api.js/models';

async function loadModels() {
    try {
        loadingDiv.textContent = "Loading face recognition models...";

        await faceapi.nets.ssdMobilenetv1.loadFromUri(MODEL_URL);
        await faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL);
        await faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL);

        loadingDiv.textContent = "Models loaded! Starting camera...";
        loadingDiv.classList.remove('text-yellow-400');
        loadingDiv.classList.add('text-green-400');

        startVideo();
        loadSavedFaces();
    } catch (error) {
        console.error("Model loading error:", error);
        loadingDiv.textContent = "Error loading models. Check console for details.";
        loadingDiv.classList.remove('text-yellow-400');
        loadingDiv.classList.add('text-red-400');
    }
}

async function startVideo() {
    try {
        const stream = await navigator.mediaDevices.getUserMedia({
            video: {
                facingMode: 'user',
                width: { ideal: 640 },
                height: { ideal: 480 }
            }
        });
        video.srcObject = stream;
        statusDiv.textContent = "Camera ready! Say hello to the camera.";
    } catch (err) {
        console.error("Webcam access error:", err);
        statusDiv.textContent = "Webcam access denied. Please allow camera permission.";
        loadingDiv.textContent = "";
    }
}

function loadSavedFaces() {
    const savedData = localStorage.getItem('face_database');
    if (savedData) {
        try {
            const parsed = JSON.parse(savedData);
            labeledFaceDescriptors = parsed.map(f => {
                const descriptors = f.descriptors.map(d => new Float32Array(d));
                return new faceapi.LabeledFaceDescriptors(f.label, descriptors);
            });

            if (labeledFaceDescriptors.length > 0) {
                faceMatcher = new faceapi.FaceMatcher(labeledFaceDescriptors, 0.6);
                statusDiv.textContent = `Loaded ${labeledFaceDescriptors.length} saved face(s).`;
            }
        } catch (e) {
            console.error("Error loading saved faces:", e);
        }
    }
    registerBtn.disabled = false;
}

function saveFacesToStorage() {
    const dataToSave = labeledFaceDescriptors.map(f => ({
        label: f.label,
        descriptors: f.descriptors.map(d => Array.from(d))
    }));
    localStorage.setItem('face_database', JSON.stringify(dataToSave));
}

video.addEventListener('play', () => {
    const displaySize = {
        width: video.videoWidth || 640,
        height: video.videoHeight || 480
    };
    faceapi.matchDimensions(canvas, displaySize);

    setInterval(async () => {
        if (video.paused || video.ended) return;

        const detections = await faceapi.detectAllFaces(video, new faceapi.SsdMobilenetv1Options())
            .withFaceLandmarks()
            .withFaceDescriptors();

        const resizedDetections = faceapi.resizeResults(detections, displaySize);
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        if (faceMatcher && labeledFaceDescriptors.length > 0) {
            resizedDetections.forEach(detection => {
                const bestMatch = faceMatcher.findBestMatch(detection.descriptor);
                const box = detection.detection.box;
                const label = bestMatch.toString();

                const color = bestMatch.label === 'Unknown' ? '#ef4444' : '#60a5fa';
                const drawBox = new faceapi.draw.DrawBox(box, {
                    label: label,
                    color: color,
                    lineColor: color
                });
                drawBox.draw(canvas);
            });
        }
    }, 100);
});

registerBtn.addEventListener('click', async () => {
    const name = personNameInput.value.trim();
    if (!name) {
        personNameInput.focus();
        return;
    }

    registerBtn.disabled = true;
    registerBtn.innerHTML = '<i class="bx bx-loader px-2 rotate-180"></i> Detecting...';

    try {
        const detection = await faceapi.detectSingleFace(video, new faceapi.SsdMobilenetv1Options())
            .withFaceLandmarks()
            .withFaceDescriptor();

        if (!detection) {
            alert("Face not detected clearly. Please position your face properly in camera view.");
            registerBtn.disabled = false;
            registerBtn.innerHTML = '<i class="bx bxs-camera"></i> Capture & Register';
            return;
        }

        let existingIndex = labeledFaceDescriptors.findIndex(f => f.label === name);
        if (existingIndex > -1) {
            labeledFaceDescriptors[existingIndex].descriptors.push(detection.descriptor);
            statusDiv.textContent = `Updated existing registration for "${name}".`;
        } else {
            labeledFaceDescriptors.push(new faceapi.LabeledFaceDescriptors(name, [detection.descriptor]));
            statusDiv.textContent = `New person "${name}" registered successfully!`;
        }

        faceMatcher = new faceapi.FaceMatcher(labeledFaceDescriptors, 0.6);
        saveFacesToStorage();

        personNameInput.value = '';
        personNameInput.focus();
    } catch (error) {
        console.error("Registration error:", error);
        alert("Error during registration. Please try again.");
    } finally {
        registerBtn.disabled = false;
        registerBtn.innerHTML = '<i class="bx bxs-camera"></i> Capture & Register';
    }
});

loadModels();