# Narrator voice engines

The optional voices in Manufacturing Point (press T) load their programs from here. HeadTTS also needs Transformers.js 4.0.0, which it still gets from jsDelivr. Each voice still downloads its recordings (the voice model) from Hugging Face the first time it is used.

| Program | License |
| --- | --- |
| kokoro-js 1.2.0 | Apache-2.0 |
| Transformers.js 3.3.3 (inside kokoro-js) | Apache-2.0 |
| ONNX Runtime Web | MIT |
| phonemizer | Apache-2.0 |
| piper-tts-web 1.0.5 | MIT |
| piper-wasm 1.0.0 | MIT |
| kitten-tts-webgpu 0.1.1 | MIT |
| HeadTTS 1.3.0 | MIT |

Their license texts are in `LICENSES.txt`.
