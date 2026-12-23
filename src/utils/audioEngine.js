// Mesin musik latar berbasis Web Audio API + dukungan URL MP3/audio kustom.
// Menghasilkan instrumen lembut yang langsung dapat diputar tanpa ketergantungan link eksternal.

const TRACK_CONFIGS = {
  'senja-akustik': {
    stepMs: 2800,
    wave: 'triangle',
    subWave: 'sine',
    filterFreq: 1150,
    gainLevel: 0.085,
    melodyWave: 'sine',
    chords: [
      [174.61, 220.0, 261.63, 329.63], // Fmaj7
      [164.81, 196.0, 246.94, 293.66], // Em7
      [146.83, 174.61, 220.0, 261.63], // Dm7
      [130.81, 164.81, 196.0, 246.94], // Cmaj7
    ],
    melody: [523.25, 440.0, 392.0, 493.88, 440.0, 349.23, 329.63, 392.0],
  },
  'bintang-malam': {
    stepMs: 2100,
    wave: 'sine',
    subWave: 'triangle',
    filterFreq: 1900,
    gainLevel: 0.065,
    melodyWave: 'sine',
    chords: [
      [261.63, 329.63, 392.0], // C
      [220.0, 261.63, 329.63], // Am
      [174.61, 220.0, 261.63], // F
      [196.0, 246.94, 293.66], // G
    ],
    melody: [783.99, 659.25, 523.25, 659.25, 698.46, 587.33, 523.25, 587.33],
    musicBox: true,
  },
  'langkah-wisuda': {
    stepMs: 3200,
    wave: 'sine',
    subWave: 'sine',
    filterFreq: 1350,
    gainLevel: 0.08,
    melodyWave: 'triangle',
    chords: [
      [196.0, 246.94, 293.66, 369.99], // Gmaj7
      [146.83, 220.0, 293.66, 369.99], // Dmaj7
      [164.81, 196.0, 246.94, 329.63], // Em7
      [130.81, 196.0, 246.94, 293.66], // Cmaj9
    ],
    melody: [392.0, 493.88, 587.33, 739.99, 659.25, 587.33, 493.88, 587.33],
  },
  'janji-kita': {
    stepMs: 3400,
    wave: 'triangle',
    subWave: 'sine',
    filterFreq: 900,
    gainLevel: 0.075,
    melodyWave: 'sine',
    chords: [
      [220.0, 261.63, 329.63, 392.0], // Am7
      [174.61, 220.0, 261.63, 329.63], // Fmaj7
      [130.81, 196.0, 246.94, 329.63], // Cmaj7
      [196.0, 246.94, 329.63, 392.0], // G6
    ],
    melody: [329.63, 392.0, 440.0, 392.0, 349.23, 329.63, 293.66, 261.63],
  },
}

class RuangTuangAudio {
  constructor() {
    this.ctx = null
    this.master = null
    this.delay = null
    this.timer = null
    this.step = 0
    this.volume = 0.55
    this.isMuted = false
    this.currentTrackId = null
    this.htmlAudio = null
    this.isPlaying = false
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext
      if (!AudioCtx) return null
      this.ctx = new AudioCtx()
      this.master = this.ctx.createGain()
      this.master.gain.value = this.isMuted ? 0 : this.volume

      // Soft echo ambience so chords bloom gently
      this.delay = this.ctx.createDelay(1.0)
      this.delay.delayTime.value = 0.34
      const feedback = this.ctx.createGain()
      feedback.gain.value = 0.28
      const wetFilter = this.ctx.createBiquadFilter()
      wetFilter.type = 'lowpass'
      wetFilter.frequency.value = 1400

      this.delay.connect(wetFilter)
      wetFilter.connect(feedback)
      feedback.connect(this.delay)
      wetFilter.connect(this.master)

      this.master.connect(this.ctx.destination)
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {})
    }
    return this.ctx
  }

  setVolume(val) {
    this.volume = Math.max(0, Math.min(1, val))
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.isMuted ? 0 : this.volume, this.ctx.currentTime, 0.08)
    }
    if (this.htmlAudio) {
      this.htmlAudio.volume = this.isMuted ? 0 : this.volume
    }
  }

  setMuted(muted) {
    this.isMuted = muted
    this.setVolume(this.volume)
  }

  stop() {
    if (this.timer) {
      clearInterval(this.timer)
      this.timer = null
    }
    if (this.htmlAudio) {
      this.htmlAudio.pause()
      this.htmlAudio.currentTime = 0
      this.htmlAudio = null
    }
    this.isPlaying = false
    this.currentTrackId = null
  }

  playTone(freq, startTime, duration, type, peakGain, filterFreq, useDelay = true) {
    const ctx = this.ctx
    if (!ctx || !this.master) return

    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    const filter = ctx.createBiquadFilter()

    osc.type = type
    osc.frequency.setValueAtTime(freq, startTime)

    filter.type = 'lowpass'
    filter.frequency.setValueAtTime(filterFreq, startTime)
    filter.Q.setValueAtTime(0.8, startTime)

    gain.gain.setValueAtTime(0.0001, startTime)
    gain.gain.linearRampToValueAtTime(peakGain, startTime + Math.min(0.18, duration * 0.2))
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration)

    osc.connect(filter)
    filter.connect(gain)
    gain.connect(this.master)
    if (useDelay && this.delay) {
      const send = ctx.createGain()
      send.gain.value = 0.24
      gain.connect(send)
      send.connect(this.delay)
    }

    osc.start(startTime)
    osc.stop(startTime + duration + 0.08)
  }

  scheduleStep(config) {
    const ctx = this.ctx
    if (!ctx || !this.isPlaying) return
    const now = ctx.currentTime + 0.04
    const chord = config.chords[this.step % config.chords.length]
    const chordDur = (config.stepMs / 1000) * 1.18

    chord.forEach((freq, idx) => {
      this.playTone(
        freq,
        now + idx * 0.06,
        chordDur,
        idx === 0 ? config.subWave : config.wave,
        config.gainLevel * (idx === 0 ? 1.05 : 0.72),
        config.filterFreq,
        true
      )
    })

    // Two gentle melody notes per bar
    const mIdx1 = (this.step * 2) % config.melody.length
    const mIdx2 = (this.step * 2 + 1) % config.melody.length
    const noteDur = config.musicBox ? 1.35 : 1.85
    const noteGain = config.musicBox ? 0.055 : 0.048

    this.playTone(
      config.melody[mIdx1],
      now + 0.16,
      noteDur,
      config.melodyWave,
      noteGain,
      config.musicBox ? 2800 : config.filterFreq + 500,
      true
    )

    if (config.musicBox) {
      this.playTone(config.melody[mIdx1] * 2, now + 0.16, 0.7, 'sine', 0.018, 3600, true)
    }

    this.playTone(
      config.melody[mIdx2],
      now + config.stepMs / 2000 + 0.08,
      noteDur,
      config.melodyWave,
      noteGain * 0.85,
      config.musicBox ? 2600 : config.filterFreq + 400,
      true
    )

    this.step += 1
  }

  async play(trackId, customUrl = '') {
    this.stop()

    if (trackId === 'custom') {
      const trimmed = (customUrl || '').trim()
      if (!trimmed) {
        return {
          ok: false,
          error: 'Unggah file MP3/audio atau masukkan link lagu terlebih dahulu.',
        }
      }
      try {
        const audio = new Audio(trimmed)
        audio.loop = true
        audio.volume = this.isMuted ? 0 : this.volume
        this.htmlAudio = audio
        this.isPlaying = true
        this.currentTrackId = 'custom'
        await audio.play()
        return { ok: true }
      } catch {
        this.stop()
        return {
          ok: false,
          error: 'Audio tidak dapat diputar. Pastikan berkas atau tautan mengarah langsung ke MP3/M4A/WAV/OGG yang valid.',
        }
      }
    }

    const config = TRACK_CONFIGS[trackId] || TRACK_CONFIGS['senja-akustik']
    const ctx = this.ensureContext()
    if (!ctx) {
      return { ok: false, error: 'Browser tidak mendukung Web Audio API.' }
    }

    this.isPlaying = true
    this.currentTrackId = trackId
    this.step = 0
    this.scheduleStep(config)
    this.timer = setInterval(() => this.scheduleStep(config), config.stepMs)
    return { ok: true }
  }
}

export const audioEngine = new RuangTuangAudio()
