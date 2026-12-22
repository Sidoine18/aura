// Original synthesized soundscape: no audio files, starts only on user request
let ctx: AudioContext | null = null, master: GainNode, timer = 0, on = false

export function chime(freq: number, volume = 0.12) {
  if (!on || !ctx) return
  const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime
  o.frequency.value = freq
  g.gain.setValueAtTime(volume, t)
  g.gain.exponentialRampToValueAtTime(0.001, t + 2.5)
  o.connect(g).connect(master); o.start(); o.stop(t + 2.6)
}

export async function setSound(value: boolean) {
  if (!ctx) {
    ctx = new AudioContext(); master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination)
    for (const f of [130.8, 196, 329.6]) {
      const o = ctx.createOscillator(), g = ctx.createGain()
      o.frequency.value = f; g.gain.value = 0.035; o.connect(g).connect(master); o.start()
    }
  }
  await ctx.resume()
  on = value
  master.gain.setTargetAtTime(value ? 1 : 0, ctx.currentTime, 0.4)
  clearInterval(timer)
  const notes = [523.3, 587.3, 659.3, 784, 880]
  if (value) timer = window.setInterval(() => chime(notes[Math.floor(Math.random() * 5)], 0.06), 1800)
}

document.addEventListener('visibilitychange', () => {
  if (ctx) void (document.hidden ? ctx.suspend() : ctx.resume())
})
