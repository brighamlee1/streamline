export function useNotificationSound() {
    let audioContext = null;

    function getAudioContext() {
        if (typeof window === 'undefined') return null;

        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextClass) return null;

        if (!audioContext) {
            try {
                audioContext = new AudioContextClass();
            } catch (error) {
                console.warn('[sound] Unable to create audio context', error);
                return null;
            }
        }

        return audioContext;
    }

    function unlock() {
        const context = getAudioContext();
        if (!context) return;

        if (context.state === 'suspended') {
            context.resume().catch(() => {});
        }
    }

    async function play() {
        const context = getAudioContext();
        if (!context) return;

        try {
            if (context.state === 'suspended') await context.resume();
            if (context.state !== 'running') return;

            const now = context.currentTime;
            const notes = [
                { frequency: 783.99, start: 0, duration: 0.18 },
                { frequency: 1046.5, start: 0.16, duration: 0.32 }
            ];

            notes.forEach(({ frequency, start, duration }) => {
                const oscillator = context.createOscillator();
                const gain = context.createGain();

                oscillator.type = 'sine';
                oscillator.frequency.setValueAtTime(frequency, now + start);
                gain.gain.setValueAtTime(0.0001, now + start);
                gain.gain.exponentialRampToValueAtTime(0.2, now + start + 0.02);
                gain.gain.exponentialRampToValueAtTime(0.0001, now + start + duration);

                oscillator.connect(gain);
                gain.connect(context.destination);

                oscillator.start(now + start);
                oscillator.stop(now + start + duration + 0.05);
            });
        } catch (error) {
            console.warn('[sound] Unable to play notification sound', error);
        }
    }

    onMounted(() => {
        window.addEventListener('pointerdown', unlock);
        window.addEventListener('keydown', unlock);
    });

    onBeforeUnmount(() => {
        window.removeEventListener('pointerdown', unlock);
        window.removeEventListener('keydown', unlock);

        if (audioContext) {
            audioContext.close().catch(() => {});
            audioContext = null;
        }
    });

    return { play, unlock };
}

export default useNotificationSound;
