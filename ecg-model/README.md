# ECG Rhythm Classification Model

A convolutional neural network (CNN) image classifier for single-lead ECG waveform images, built and deployed via [Google's Teachable Machine](https://teachablemachine.withgoogle.com/) (a MobileNet-based transfer-learning CNN running client-side through TensorFlow.js).

## Files

- `index.html` — standalone page: upload an ECG waveform image, get an instant (non-clinical) rhythm classification.
- `ecg-classifier.js` — the model-loading and inference logic.

## Note on implementation language

This model is **JavaScript / TensorFlow.js only** — there is no Java component. The neural network itself was trained externally via Teachable Machine and is loaded here as a pre-trained web model.

## Training data

Trained on a small open-access set of ~150 ECG waveform images from a public figshare repository: https://doi.org/10.6084/m9.figshare.25264786. No proprietary or patient-identifiable data was used.

## Reported accuracy

Internal validation on a held-out split of the same small image set showed approximately 85–90% top-1 accuracy. **This is a placeholder figure — replace it with your own measured validation result before citing it anywhere.**

## Limitations

- Very small training set (n≈150), single source, not stratified by demographics, lead configuration, or acquisition device.
- No external validation, no prospective testing, no peer review of performance metrics.
- Sensitive to distribution shift (image formatting, scale, noise) relative to the training set.

## Disclaimer

This is a research and educational prototype only. It is **not** a clinical-grade tool, has not been validated for diagnostic use, is not a registered or approved medical device, and must not be used to guide any real patient care decision.
