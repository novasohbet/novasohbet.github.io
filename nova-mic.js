// 48 kHz mono. Keep capture independent of layout and rendering work.
class NovaMic extends AudioWorkletProcessor {
  constructor() {
    super();
    this.frame = new Float32Array(960);
    this.used = 0;
    this.active = true;
    this.port.onmessage = () => { this.active = false; };
  }
  process(inputs) {
    if (!this.active) return false;
    const channel = inputs[0]?.[0];
    if (!channel) return true;
    for (let i = 0; i < channel.length; i++) {
      this.frame[this.used++] = channel[i];
      if (this.used === 960) {
        this.port.postMessage(this.frame, [this.frame.buffer]);
        this.frame = new Float32Array(960);
        this.used = 0;
      }
    }
    return true;
  }
}
registerProcessor('nova-mic', NovaMic);
