/**
 * Audio Controller
 * Handles sound effects and background music with volume controls
 */
class AudioController {
    constructor() {
        this.muted = false;
        this.bgmVolume = 0.4;
        this.sfxVolume = 0.5;
        this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();

        // BGM Playlist - 7 tracks
        this.bgmTracks = [
            'audio/bgm1.mp3',
            'audio/bgm2.mp3',
            'audio/bgm3.mp3',
            'audio/bgm4.mp3',
            'audio/bgm5.mp3',
            'audio/bgm6.mp3',
            'audio/bgm7.mp3'
        ];
        this.currentTrackIndex = Math.floor(Math.random() * this.bgmTracks.length);

        this.bgm = new Audio(this.bgmTracks[this.currentTrackIndex]);
        this.bgm.loop = false;
        this.bgm.volume = this.bgmVolume;

        // Auto-play next track when current ends
        this.bgm.addEventListener('ended', () => {
            this.nextTrack();
        });

        this.bgm.addEventListener('error', (e) => {
            console.error('BGM Error, skipping to next:', e);
            this.nextTrack();
        });
    }

    setBgmVolume(value) {
        this.bgmVolume = value / 100;
        this.bgm.volume = this.bgmVolume;
    }

    setSfxVolume(value) {
        this.sfxVolume = value / 100;
    }

    nextTrack() {
        this.currentTrackIndex = (this.currentTrackIndex + 1) % this.bgmTracks.length;
        this.bgm.src = this.bgmTracks[this.currentTrackIndex];
        this.bgm.volume = this.bgmVolume;
        if (!this.muted) {
            this.bgm.play().catch(e => console.log('Autoplay blocked:', e));
        }
    }

    toggleMute() {
        this.muted = !this.muted;
        if (this.muted) {
            this.bgm.pause();
        } else {
            this.tryPlayBgm();
        }
        return this.muted;
    }

    async ensureContext() {
        if (this.audioCtx.state === 'suspended') {
            await this.audioCtx.resume();
        }
    }

    tryPlayBgm() {
        if (!this.muted) {
            this.bgm.volume = this.bgmVolume;
            this.bgm.play().catch(e => console.log('Autoplay blocked:', e));
        }
    }

    startBgm() {
        this.tryPlayBgm();
    }

    stopBgm() {
        this.bgm.pause();
    }

    playTone(freq, type, duration) {
        if (this.muted) return;
        this.ensureContext();

        const osc = this.audioCtx.createOscillator();
        const gain = this.audioCtx.createGain();

        osc.type = type;
        osc.frequency.setValueAtTime(freq, this.audioCtx.currentTime);

        // Use SFX volume
        gain.gain.setValueAtTime(this.sfxVolume * 0.3, this.audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.audioCtx.currentTime + duration);

        osc.connect(gain);
        gain.connect(this.audioCtx.destination);

        osc.start();
        osc.stop(this.audioCtx.currentTime + duration);
    }

    playClick() {
        this.playTone(600, 'sine', 0.1);
    }

    playWin() {
        if (this.muted) return;
        setTimeout(() => this.playTone(523.25, 'sine', 0.2), 0);
        setTimeout(() => this.playTone(659.25, 'sine', 0.2), 200);
        setTimeout(() => this.playTone(783.99, 'sine', 0.4), 400);
    }

    playDraw() {
        if (this.muted) return;
        this.playTone(200, 'square', 0.5);
    }
}
