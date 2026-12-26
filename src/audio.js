const SacredAudio = (() => {
      let ctx = null, masterGain = null, bgmGain = null, reverbNode = null, wetGain = null, pinkNoiseBuffer = null;
      const fxNodes=new Set();
      function trackFX(...nodes){for(const n of nodes){fxNodes.add(n);n.onended=()=>fxNodes.delete(n)}}
      function cancelEffects(){
        if(ctx)for(const n of fxNodes){try{n.stop(ctx.currentTime+.018)}catch{}}
        fxNodes.clear();
      }
      let enabled = true, bgmRunning = false, bgmChordTimer = null, bgmChimeTimer = null, chordStep = 0;
      const CHORDS = [
        [146.83, 220.00, 329.63, 369.99],
        [123.47, 185.00, 293.66, 440.00],
        [196.00, 293.66, 369.99, 440.00],
        [164.81, 220.00, 329.63, 493.88]
      ];
      const SHIMMER = [587.33, 659.25, 739.99, 880.00, 987.77, 1174.66];

      function ensureContext() {
        if (!enabled) return null;
        if (!ctx) {
          const AC = window.AudioContext || window.webkitAudioContext;
          if (!AC) return null;
          ctx = new AC();
          masterGain = ctx.createGain(); masterGain.gain.value = 0.54; masterGain.connect(ctx.destination);
          bgmGain = ctx.createGain(); bgmGain.gain.value = 0.0001; bgmGain.connect(masterGain);

          const sr = ctx.sampleRate, len = Math.floor(sr * 2.6);
          const imp = ctx.createBuffer(2, len, sr);
          for (let ch = 0; ch < 2; ch++) {
            const d = imp.getChannelData(ch); let lp = 0;
            for (let i = 0; i < len; i++) {
              lp = lp * 0.64 + (Math.random() * 2 - 1) * 0.36;
              d[i] = lp * Math.pow(1 - i / len, 2.95) * 0.44;
            }
          }
          reverbNode = ctx.createConvolver(); reverbNode.buffer = imp;
          wetGain = ctx.createGain(); wetGain.gain.value = 0.46;
          reverbNode.connect(wetGain); wetGain.connect(masterGain);
          const send = ctx.createGain(); send.gain.value = 1.45;
          bgmGain.connect(send); send.connect(reverbNode);

          const nLen = Math.floor(sr * 1.2);
          pinkNoiseBuffer = ctx.createBuffer(1, nLen, sr);
          const o = pinkNoiseBuffer.getChannelData(0);
          let b0=0,b1=0,b2=0,b3=0,b4=0,b5=0,b6=0;
          for (let i = 0; i < nLen; i++) {
            const w = Math.random() * 2 - 1;
            b0=0.99886*b0+w*0.0555179; b1=0.99332*b1+w*0.0750759; b2=0.969*b2+w*0.153852;
            b3=0.8665*b3+w*0.3104856; b4=0.55*b4+w*0.5329522; b5=-0.7616*b5-w*0.016898;
            o[i] = (b0+b1+b2+b3+b4+b5+b6+w*0.5362)*0.075; b6 = w*0.115926;
          }
        }
        if (ctx.state === 'suspended') ctx.resume().catch(() => {});
        return ctx;
      }

      function playChord(freqs) {
        if (!ctx || !enabled || !bgmRunning || document.hidden) return;
        const now = ctx.currentTime, total = 13.2;
        const bus = ctx.createGain();
        bus.gain.setValueAtTime(0.0001, now); bus.gain.linearRampToValueAtTime(1.0, now + 3.2);
        bus.gain.setValueAtTime(1.0, now + 8.6); bus.gain.exponentialRampToValueAtTime(0.0001, now + total);
        const lp = ctx.createBiquadFilter(); lp.type = 'lowpass';
        lp.frequency.setValueAtTime(520, now); lp.frequency.linearRampToValueAtTime(720, now + 6); lp.frequency.linearRampToValueAtTime(480, now + total);
        bus.connect(lp); lp.connect(bgmGain);
        freqs.forEach((f, idx) => {
          const vg = ctx.createGain(); vg.gain.value = idx === 0 ? 0.048 : 0.036;
          const oA = ctx.createOscillator(), oB = ctx.createOscillator();
          oA.type = idx === 0 ? 'sine' : 'triangle'; oB.type = 'sine';
          oA.frequency.setValueAtTime(f, now); oB.frequency.setValueAtTime(f * 1.0022, now);
          if (idx >= 2) {
            const oC = ctx.createOscillator(), gC = ctx.createGain();
            oC.type = 'sine'; oC.frequency.setValueAtTime(f * 2, now); gC.gain.value = 0.14;
            oC.connect(gC); gC.connect(vg); oC.start(now); oC.stop(now + total + 0.1);
          }
          oA.connect(vg); oB.connect(vg); vg.connect(bus);
          oA.start(now); oA.stop(now + total + 0.1); oB.start(now); oB.stop(now + total + 0.1);
        });
      }

      function scheduleShimmer() {
        if (!bgmRunning) return;
        bgmChimeTimer = setTimeout(() => {
          if (bgmRunning && enabled && ctx && !document.hidden) playTone(SHIMMER[Math.floor(Math.random() * SHIMMER.length)], 0, 3.2, 0.022);
          scheduleShimmer();
        }, 3600 + Math.random() * 3400);
      }

      function startBgm() {
        const c = ensureContext(); if (!c || !enabled) return;
        const now = c.currentTime;
        bgmGain.gain.cancelScheduledValues(now);
        bgmGain.gain.setValueAtTime(Math.max(0.0001, bgmGain.gain.value), now);
        bgmGain.gain.linearRampToValueAtTime(0.85, now + 2.4);
        if (bgmRunning) return;
        bgmRunning = true;
        const next = () => { if (!bgmRunning) return; playChord(CHORDS[chordStep++ % CHORDS.length]); bgmChordTimer = setTimeout(next, 8600); };
        next(); scheduleShimmer();
      }

      function stopBgm() {
        bgmRunning = false; clearTimeout(bgmChordTimer); clearTimeout(bgmChimeTimer);
        if (ctx && bgmGain) {
          const now = ctx.currentTime;
          bgmGain.gain.cancelScheduledValues(now);
          bgmGain.gain.setValueAtTime(Math.max(0.0001, bgmGain.gain.value), now);
          bgmGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.65);
        }
      }

      function playSlide(delay = 0, duration = 0.16, freq = 1350, vol = 0.16) {
        const c = ensureContext(); if (!c || !pinkNoiseBuffer) return;
        const st = c.currentTime + delay, src = c.createBufferSource(); src.buffer = pinkNoiseBuffer;
        const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.setValueAtTime(freq * 0.82, st);
        bp.frequency.exponentialRampToValueAtTime(freq * 1.25, st + duration); bp.Q.value = 1.65;
        const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 3900;
        const g = c.createGain(); g.gain.setValueAtTime(0.0001, st);
        g.gain.linearRampToValueAtTime(vol, st + duration * 0.28); g.gain.exponentialRampToValueAtTime(0.0001, st + duration);
        src.connect(bp); bp.connect(lp); lp.connect(g); g.connect(masterGain);
        trackFX(src);src.start(st, Math.random() * 0.6, duration + 0.04);
      }

      function playTone(freq, delay = 0, dur = 1.8, vol = 0.11) {
        const c = ensureContext(); if (!c) return;
        const st = c.currentTime + delay, out = c.createGain();
        out.gain.setValueAtTime(0.0001, st); out.gain.linearRampToValueAtTime(vol, st + 0.016);
        out.gain.exponentialRampToValueAtTime(0.0001, st + dur);
        const o1 = c.createOscillator(), o2 = c.createOscillator(), o3 = c.createOscillator();
        o1.type = o2.type = o3.type = 'sine';
        o1.frequency.setValueAtTime(freq, st); o2.frequency.setValueAtTime(freq * 2, st); o3.frequency.setValueAtTime(freq * 3.004, st);
        const g2 = c.createGain(); g2.gain.setValueAtTime(0.16, st); g2.gain.exponentialRampToValueAtTime(0.001, st + dur * 0.55);
        const g3 = c.createGain(); g3.gain.setValueAtTime(0.045, st); g3.gain.exponentialRampToValueAtTime(0.0005, st + Math.min(0.45, dur * 0.3));
        o1.connect(out); o2.connect(g2); g2.connect(out); o3.connect(g3); g3.connect(out);
        out.connect(masterGain); out.connect(reverbNode);
        trackFX(o1,o2,o3);o1.start(st); o1.stop(st + dur + 0.05); o2.start(st); o2.stop(st + dur + 0.05); o3.start(st); o3.stop(st + dur + 0.05);
      }

      function playBowl(freq, delay = 0, dur = 2.6, vol = 0.06) {
        const c = ensureContext(); if (!c) return;
        const st = c.currentTime + delay, oA = c.createOscillator(), oB = c.createOscillator();
        oA.type = oB.type = 'sine'; oA.frequency.setValueAtTime(freq, st); oB.frequency.setValueAtTime(freq * 1.003, st);
        const g = c.createGain(); g.gain.setValueAtTime(0.0001, st); g.gain.linearRampToValueAtTime(vol, st + 0.55);
        g.gain.exponentialRampToValueAtTime(0.0001, st + dur);
        oA.connect(g); oB.connect(g); g.connect(masterGain); g.connect(reverbNode);
        trackFX(oA,oB);oA.start(st); oA.stop(st + dur + 0.05); oB.start(st); oB.stop(st + dur + 0.05);
      }

      document.addEventListener('visibilitychange', () => {
        if (!ctx || !bgmGain) return;
        const now = ctx.currentTime;
        bgmGain.gain.cancelScheduledValues(now);
        bgmGain.gain.setTargetAtTime(document.hidden ? 0.0001 : (enabled && bgmRunning ? 0.85 : 0.0001), now, document.hidden ? 0.2 : 0.6);
      });

      return {
        cancelEffects, isEnabled: () => enabled,
        setEnabled: (v) => { enabled = v; if (v) { ensureContext(); startBgm(); } else {cancelEffects();stopBgm();} if(masterGain)masterGain.gain.setTargetAtTime(v?.54:0,ctx.currentTime,.018); },
        unlockAndStartBgm: () => { ensureContext(); if (enabled) startBgm(); },
        playStoneAwaken: () => {
          if (!enabled) return;
          playBowl(146.83, 0, 3.0, 0.088); playBowl(220.00, 0.25, 2.8, 0.055);
          playTone(880.00, 0.85, 2.0, 0.042); playTone(1174.66, 1.15, 2.0, 0.036); playTone(1318.51, 1.42, 2.2, 0.034);
        },
        playSacredDescent: (offset=0) => {
          if (!enabled) return;
          playSlide(0, 0.6, 2300, 0.05);
          [1760, 1479.98, 1318.51, 1174.66, 880].forEach((f, i) => playTone(f, 0.06 + i * 0.14, 1.9, 0.048 - i * 0.004));
          playSlide(Math.max(0,1.25-offset), 0.15, 1180, 0.13); playSlide(Math.max(0,1.48-offset), 0.16, 1320, 0.14); playSlide(Math.max(0,1.71-offset), 0.18, 1460, 0.16);
          playTone(587.33, Math.max(0,1.70-offset), 2.4, 0.068); playTone(880.00, Math.max(0,1.76-offset), 2.4, 0.055);
        },
        playShuffle: () => {
          if (!enabled) return;
          playSlide(0.06, 0.16, 1200, 0.14); playSlide(0.40, 0.17, 1420, 0.16);
          playSlide(0.74, 0.15, 1180, 0.13); playSlide(1.00, 0.22, 1620, 0.15);
          playTone(1174.66, 1.06, 1.1, 0.032);
        },
        playCardFlip: (id) => {
          if (!enabled) return;
          playSlide(0, 0.22, 1550, 0.18);
          const map = { stella: [587.33, 880, 1318.51], luna: [440, 659.25, 987.77], solis: [523.25, 783.99, 1174.66] };
          (map[id] || map.stella).forEach((f, i) => playTone(f, 0.16 + i * 0.095, 2.0, 0.075 - i * 0.01));
        },
        playPassTurn: () => { if (!enabled) return; playSlide(0, 0.2, 1480, 0.15); playTone(880, 0.24, 1.45, 0.055); playTone(1318.51, 0.34, 1.65, 0.045); },
        playMagicUnseal: () => {
          if (!enabled) return;
          playBowl(293.66, 0, 2.5, 0.055); playBowl(440, 0.08, 2.4, 0.042); playSlide(0.05, 0.45, 2600, 0.055);
          [587.33, 739.99, 880, 1108.73, 1318.51, 1760, 2349.32].forEach((f, i) => playTone(f, 0.14 + i * 0.155 + i * i * 0.006, 2.2 - i * 0.1, 0.068 - i * 0.004));
        },
        playSealClose: () => { if (!enabled) return; playTone(880, 0, 0.8, 0.045); playTone(587.33, 0.09, 1.1, 0.04); },
        playCopyTick: () => { if (!enabled) return; playTone(1760, 0, 0.42, 0.045); }
      };
    })();
export { SacredAudio };
