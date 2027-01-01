/**
 * High-Precision Client-Side Kinematic Hand Gesture Recognizer
 * Evaluates 3D landmark geometry and temporal stability for 42 signs
 */

export class GestureDetector {
  constructor() {
    this.lastCandidate = null;
    this.candidateCount = 0;
    this.requiredStability = 6;
    this.lastConfirmedSign = null;
    this.confirmedAt = 0;
    this.signLockMs = 1400;
    this.waveStartedAt = 0;
    this.waveExtremeX = null;
    this.waveDirection = 0;
    this.waveReversals = 0;
    this.waveMinX = Infinity;
    this.waveMaxX = -Infinity;
    this.receiveStartedAt = 0;
    this.receiveStartDistance = 0;
    this.receivePreviousDistance = 0;
    this.receiveInwardTravel = 0;
  }

  dist(p1, p2) {
    const dx = p1.x - p2.x;
    const dy = p1.y - p2.y;
    const dz = (p1.z || 0) - (p2.z || 0);
    return Math.sqrt(dx * dx + dy * dy + dz * dz);
  }

  getFingerStates(lm) {
    const wrist = lm[0];
    const indexTip = lm[8];
    const indexPip = lm[6];
    const middleTip = lm[12];
    const middlePip = lm[10];
    const ringTip = lm[16];
    const ringPip = lm[14];
    const pinkyTip = lm[20];
    const pinkyPip = lm[18];
    const thumbTip = lm[4];
    const thumbIp = lm[3];
    const thumbIndexMcp = this.dist(lm[4], lm[5]);

    return {
      thumb: this.dist(thumbTip, wrist) > this.dist(thumbIp, wrist) * 1.08 && thumbIndexMcp > 0.10 && this.dist(thumbTip, wrist) > thumbIndexMcp * 1.12,
      index: this.dist(indexTip, wrist) > this.dist(indexPip, wrist) * 1.12,
      middle: this.dist(middleTip, wrist) > this.dist(middlePip, wrist) * 1.12,
      ring: this.dist(ringTip, wrist) > this.dist(ringPip, wrist) * 1.12,
      pinky: this.dist(pinkyTip, wrist) > this.dist(pinkyPip, wrist) * 1.12
    };
  }

  isFlatHand(lm) {
    const states = this.getFingerStates(lm);
    return states.index && states.middle && states.ring && states.pinky;
  }

  isFistHand(lm) {
    const states = this.getFingerStates(lm);
    return !(states.index || states.middle || states.ring || states.pinky || states.thumb);
  }

  isIndexOnly(lm) {
    const s = this.getFingerStates(lm);
    return s.index && !s.middle && !s.ring && !s.pinky && !s.thumb;
  }

  isOpenPalm(lm) {
    const s = this.getFingerStates(lm);
    return s.thumb && s.index && s.middle && s.ring && s.pinky;
  }

  hasReliableHandShape(lm) {
    const palm = lm[9];
    const averageTipDistance = [lm[8], lm[12], lm[16], lm[20], lm[4]].reduce((sum, tip) => sum + this.dist(tip, palm), 0) / 5;
    const fingerSpread = [lm[8], lm[12], lm[16], lm[20]].reduce((sum, tip) => sum + this.dist(tip, palm), 0) / 4;
    return averageTipDistance > 0.065 && fingerSpread > 0.055;
  }

  palmFacesCamera(lm) {
    const wrist = lm[0];
    const indexMcp = lm[5];
    const pinkyMcp = lm[17];
    const ax = indexMcp.x - wrist.x;
    const ay = indexMcp.y - wrist.y;
    const az = (indexMcp.z || 0) - (wrist.z || 0);
    const bx = pinkyMcp.x - wrist.x;
    const by = pinkyMcp.y - wrist.y;
    const bz = (pinkyMcp.z || 0) - (wrist.z || 0);
    const normalX = ay * bz - az * by;
    const normalY = az * bx - ax * bz;
    const normalZ = ax * by - ay * bx;
    const normalLength = Math.sqrt(normalX ** 2 + normalY ** 2 + normalZ ** 2);

    return normalLength > 0 && Math.abs(normalZ) / normalLength > 0.65;
  }

  resetWaveTracking() {
    this.waveStartedAt = 0;
    this.waveExtremeX = null;
    this.waveDirection = 0;
    this.waveReversals = 0;
    this.waveMinX = Infinity;
    this.waveMaxX = -Infinity;
  }

  isWaving(lm, now) {
    const palmWidth = this.dist(lm[5], lm[17]);
    if (palmWidth < 0.04) {
      this.resetWaveTracking();
      return false;
    }

    const wristX = lm[0].x / palmWidth;
    if (!this.waveStartedAt || now - this.waveStartedAt > 1200) {
      this.resetWaveTracking();
      this.waveStartedAt = now;
      this.waveExtremeX = wristX;
      this.waveMinX = wristX;
      this.waveMaxX = wristX;
      return false;
    }

    this.waveMinX = Math.min(this.waveMinX, wristX);
    this.waveMaxX = Math.max(this.waveMaxX, wristX);
    const movement = wristX - this.waveExtremeX;

    if (this.waveDirection === 0) {
      if (Math.abs(movement) >= 0.35) {
        this.waveDirection = Math.sign(movement);
        this.waveExtremeX = wristX;
      }
    } else if (this.waveDirection * movement >= 0) {
      this.waveExtremeX = wristX;
    } else if (Math.abs(movement) >= 0.35) {
      this.waveDirection *= -1;
      this.waveReversals++;
      this.waveExtremeX = wristX;
    }

    return this.waveReversals >= 2
      && this.waveMaxX - this.waveMinX >= 0.8
      && now - this.waveStartedAt >= 350;
  }

  resetReceiveTracking() {
    this.receiveStartedAt = 0;
    this.receiveStartDistance = 0;
    this.receivePreviousDistance = 0;
    this.receiveInwardTravel = 0;
  }

  isReceiving(firstHand, secondHand, now) {
    if (!this.isOpenPalm(firstHand) || !this.isOpenPalm(secondHand)) {
      this.resetReceiveTracking();
      return false;
    }

    const distance = this.dist(firstHand[9], secondHand[9]);
    if (!this.receiveStartedAt || now - this.receiveStartedAt > 1500) {
      this.receiveStartedAt = now;
      this.receiveStartDistance = distance;
      this.receivePreviousDistance = distance;
      this.receiveInwardTravel = 0;
      return false;
    }

    this.receiveInwardTravel += Math.max(0, this.receivePreviousDistance - distance);
    this.receivePreviousDistance = distance;

    return now - this.receiveStartedAt >= 180
      && this.receiveStartDistance - distance >= 0.12
      && this.receiveInwardTravel >= 0.14;
  }

  evaluateSingleHandCandidate(states, wrist, thumbTip, thumbMcp, indexTip, indexMcp, middleTip, middleMcp) {
    const dPinch = this.dist(thumbTip, indexTip);
    const extCount = [states.index, states.middle, states.ring, states.pinky].filter(Boolean).length;
    const candidates = [];

    if (states.index && states.middle && !states.ring && !states.pinky && !states.thumb) {
      const dIdxMid = this.dist(indexTip, middleTip);
      const fingersAreSeparated = dIdxMid > 0.05;
      const fingersPointUp = indexTip.y < indexMcp.y - 0.02 && middleTip.y < middleMcp.y - 0.02;
      const fingersPointDown = indexTip.y > indexMcp.y + 0.02 && middleTip.y > middleMcp.y + 0.02;
      if (dIdxMid < 0.042) candidates.push({ sign: 'CROSSED_FINGERS', score: 0.95 });
      else if (fingersAreSeparated && fingersPointUp) candidates.push({ sign: 'TWO', score: 0.96 });
      else if (fingersPointDown) candidates.push({ sign: 'PEACE_INVERTED', score: 0.94 });
      else candidates.push({ sign: 'PEACE_VICTORY', score: 0.93 });
    }

    if (states.thumb && states.index && !states.middle && !states.ring && !states.pinky) {
      const dx = Math.abs(thumbTip.x - indexTip.x);
      const dy = Math.abs(thumbTip.y - indexTip.y);
      if (dx > 0.08 && dy > 0.06 && indexTip.y < indexMcp.y) candidates.push({ sign: 'SIGN_L', score: 0.96 });
      else candidates.push({ sign: 'ONE', score: 0.90 });
    }

    if (extCount === 4 && states.thumb) {
      candidates.push({ sign: 'FIVE', score: 0.94 });
    }

    if (extCount === 0 && states.thumb && thumbTip.y < thumbMcp.y - 0.04) candidates.push({ sign: 'YES_THUMBS_UP', score: 0.96 });
    if (extCount === 0 && states.thumb && thumbTip.y > thumbMcp.y + 0.04) candidates.push({ sign: 'NO_THUMBS_DOWN', score: 0.96 });
    if (!(states.index || states.middle || states.ring || states.pinky || states.thumb)) candidates.push({ sign: 'FIST', score: 0.94 });
    if (dPinch < 0.065 && states.middle && states.ring && states.pinky) candidates.push({ sign: 'OK_PERFECT', score: 0.96 });
    if (states.thumb && states.index && states.middle && !states.ring && !states.pinky) candidates.push({ sign: 'THREE_GERMAN', score: 0.93 });
    if (states.index && !states.middle && !states.ring && !states.pinky && !states.thumb) candidates.push({ sign: 'POINT_UP', score: 0.92 });
    if (states.thumb && states.pinky && !states.index && !states.middle && !states.ring) candidates.push({ sign: 'CALL_ME', score: 0.95 });
    if (states.index && states.middle && states.ring && !states.pinky) candidates.push({ sign: 'THREE', score: 0.92 });
    if (states.index && states.middle && states.ring && states.pinky && !states.thumb) candidates.push({ sign: 'FOUR', score: 0.94 });

    if (candidates.length === 0) return null;

    const sorted = [...candidates].sort((a, b) => b.score - a.score);
    const best = sorted[0];
    const second = sorted[1]?.score ?? 0;

    if (best.score < 0.90 || (best.score - second) < 0.08) {
      return null;
    }

    return { sign: best.sign, confidence: best.score };
  }

  evaluateGeometricFallback(states, wrist, thumbTip, thumbMcp, indexTip, indexMcp, middleTip, middleMcp) {
    const extCount = [states.index, states.middle, states.ring, states.pinky].filter(Boolean).length;
    const oneFingerExtended = states.index && !states.middle && !states.ring && !states.pinky && !states.thumb;
    const twoFingersExtended = states.index && states.middle && !states.ring && !states.pinky && !states.thumb;
    const allClosed = extCount === 0 && states.thumb;

    if (allClosed && thumbTip.y < thumbMcp.y) {
      return { sign: 'YES_THUMBS_UP', confidence: 0.89 };
    }

    if (oneFingerExtended) {
      const xGap = Math.abs(indexTip.x - wrist.x);
      const yGap = Math.abs(indexTip.y - wrist.y);
      if (xGap > 0.10 && yGap > 0.08) {
        return { sign: 'ONE', confidence: 0.88 };
      }
    }

    if (twoFingersExtended) {
      const dIdxMid = this.dist(indexTip, middleTip);
      const indexLifted = indexTip.y < indexMcp.y - 0.02;
      const middleLifted = middleTip.y < middleMcp.y - 0.02;
      if (dIdxMid > 0.05 && indexLifted && middleLifted) {
        return { sign: 'TWO', confidence: 0.90 };
      }
      if (dIdxMid < 0.04) {
        return { sign: 'CROSSED_FINGERS', confidence: 0.88 };
      }
    }

    if (!(states.index || states.middle || states.ring || states.pinky || states.thumb)) {
      return { sign: 'FIST', confidence: 0.87 };
    }

    return null;
  }

  processResults(multiHandLandmarks) {
    if (!multiHandLandmarks || multiHandLandmarks.length === 0) {
      this.candidateCount = 0;
      this.lastCandidate = null;
      this.lastEmittedSign = null;
      this.lastEmittedAt = 0;
      this.resetWaveTracking();
      this.resetReceiveTracking();
      return { sign: null, confidence: 0, fingerStates: null, handStates: [], numHands: 0 };
    }

    const numHands = multiHandLandmarks.length;
    let detectedSign = null;
    let confidence = 0.0;
    let primaryFingerStates = null;
    const handStates = [];

    if (numHands >= 2) {
      this.resetWaveTracking();
      const [h1, h2] = multiHandLandmarks;
      if (!this.hasReliableHandShape(h1) || !this.hasReliableHandShape(h2)) {
        this.candidateCount = 0;
        this.lastCandidate = null;
        return { sign: null, confidence: 0, fingerStates: null, handStates: [], numHands };
      }

      const dWrists = this.dist(h1[0], h2[0]);
      const dPalms = this.dist(h1[9], h2[9]);
      const dIndexTips = this.dist(h1[8], h2[8]);
      const dThumbTips = this.dist(h1[4], h2[4]);
      const f1 = this.getFingerStates(h1);
      const f2 = this.getFingerStates(h2);
      primaryFingerStates = f1;
      handStates.push(f1, f2);

      const f1Flat = this.isFlatHand(h1);
      const f2Flat = this.isFlatHand(h2);
      const f1Fist = this.isFistHand(h1);
      const f2Fist = this.isFistHand(h2);
      const f1IndexOnly = this.isIndexOnly(h1);
      const f2IndexOnly = this.isIndexOnly(h2);

      if (dWrists < 0.22 && dPalms < 0.18) {
        detectedSign = 'NAMASTE_PLEASE';
        confidence = 0.96;
      } else if (dIndexTips < 0.08 && dThumbTips < 0.10 && dWrists > 0.15) {
        detectedSign = 'HEART_HANDS';
        confidence = 0.97;
      } else if ((f1IndexOnly && !f2Fist && dWrists > 0.14) || (f2IndexOnly && !f1Fist && dWrists > 0.14)) {
        detectedSign = 'TIME_WATCH';
        confidence = 0.94;
      } else if ((f1IndexOnly && f2IndexOnly && dWrists > 0.15) || (f1Flat && f2Flat && dPalms < 0.15)) {
        detectedSign = 'PAIN_HURT';
        confidence = 0.93;
      } else if ((f1Fist && f2Flat && dPalms < 0.25) || (f2Fist && f1Flat && dPalms < 0.25)) {
        detectedSign = 'HELP';
        confidence = 0.95;
      } else if (f1Flat && f2Flat && h1[0].y < 0.48 && h2[0].y < 0.48 && dPalms > 0.22) {
        detectedSign = 'SURRENDER';
        confidence = 0.96;
      } else if (f1Flat && f2Flat && dPalms < 0.15) {
        detectedSign = 'CLAP_APPLAUSE';
        confidence = 0.94;
      } else if (this.isOpenPalm(h1) && this.isOpenPalm(h2) && dPalms < 0.22) {
        detectedSign = 'EMERGENCY';
        confidence = 0.95;
      }

      if (this.isReceiving(h1, h2, performance.now())) {
        detectedSign = 'RECEIVE';
        confidence = 0.96;
      }
    }

    if (numHands >= 2) {
      if (detectedSign) {
        if (detectedSign === this.lastCandidate) {
          this.candidateCount++;
        } else {
          this.lastCandidate = detectedSign;
          this.candidateCount = 1;
        }

        if (this.candidateCount >= this.requiredStability) {
          return { sign: detectedSign, confidence, fingerStates: primaryFingerStates, handStates, numHands };
        }
      } else {
        this.candidateCount = 0;
        this.lastCandidate = null;
      }

      return { sign: null, confidence: 0, fingerStates: primaryFingerStates, handStates, numHands };
    } else if (numHands >= 1) {
      const lm = multiHandLandmarks[0];
      this.resetReceiveTracking();
      if (!this.hasReliableHandShape(lm)) {
        this.candidateCount = 0;
        this.lastCandidate = null;
        this.resetWaveTracking();
        return { sign: null, confidence: 0, fingerStates: null, handStates: [], numHands };
      }

      const states = this.getFingerStates(lm);
      primaryFingerStates = states;
      handStates.push(states);

      const wrist = lm[0];
      const thumbTip = lm[4];
      const thumbMcp = lm[2];
      const indexTip = lm[8];
      const indexMcp = lm[5];
      const middleTip = lm[12];
      const middleMcp = lm[9];

      const candidate = this.evaluateSingleHandCandidate(states, wrist, thumbTip, thumbMcp, indexTip, indexMcp, middleTip, middleMcp);
      const fallback = this.evaluateGeometricFallback(states, wrist, thumbTip, thumbMcp, indexTip, indexMcp, middleTip, middleMcp);

      if (candidate && fallback) {
        if (candidate.sign === fallback.sign) {
          detectedSign = candidate.sign;
          confidence = Math.max(candidate.confidence, fallback.confidence);
        }
      } else if (candidate) {
        detectedSign = candidate.sign;
        confidence = candidate.confidence;
      } else if (fallback) {
        detectedSign = fallback.sign;
        confidence = fallback.confidence;
      }

      if (this.isOpenPalm(lm)) {
        const now = performance.now();
        const isWaving = this.isWaving(lm, now);
        const handIsStill = now - this.waveStartedAt >= 500
          && this.waveMaxX - this.waveMinX < 0.35;

        if (isWaving) {
          detectedSign = 'HELLO';
          confidence = 0.97;
        } else if (handIsStill) {
          if (this.palmFacesCamera(lm)) {
            detectedSign = 'STOP';
            confidence = 0.96;
          }
        } else {
          detectedSign = null;
          confidence = 0;
        }
      } else {
        this.resetWaveTracking();
      }
    }

    if (detectedSign) {
      if (detectedSign === this.lastCandidate) {
        this.candidateCount++;
      } else {
        this.lastCandidate = detectedSign;
        this.candidateCount = 1;
      }

      const now = performance.now();
      const signChangeLockActive = detectedSign !== 'HELLO'
        && this.lastConfirmedSign
        && this.lastConfirmedSign !== detectedSign
        && (now - this.confirmedAt) < this.signLockMs;
      const repeatLockActive = this.lastConfirmedSign === detectedSign && (now - this.confirmedAt) < 2200;

      if (this.candidateCount >= this.requiredStability) {
        if (signChangeLockActive) {
          return {
            sign: this.lastConfirmedSign,
            confidence: Math.max(confidence, 0.90),
            fingerStates: primaryFingerStates,
            handStates,
            numHands
          };
        }

        if (repeatLockActive) {
          return { sign: null, confidence: 0, fingerStates: primaryFingerStates, handStates, numHands };
        }

        this.lastConfirmedSign = detectedSign;
        this.confirmedAt = now;
        return { sign: detectedSign, confidence, fingerStates: primaryFingerStates, handStates, numHands };
      }
    } else {
      this.candidateCount = 0;
      this.lastCandidate = null;
    }

    return { sign: null, confidence: 0, fingerStates: primaryFingerStates, handStates, numHands };
  }
}
