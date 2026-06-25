'use client';

import { useEffect, useRef } from 'react';
import { PostureWebSocket } from '@/lib/websocket/client';
import { useSettings } from '@/stores/settingsStore';
import { useSensors } from '@/stores/sensorStore';
import { processReading, combinedStatus } from '@/lib/posture/analyzer';
import { ScoreTracker } from '@/lib/posture/scoring';
import { POSTURE_CONSTANTS } from '@/lib/posture/constants';
import { toast } from '@/stores/toastStore';
import { useSession } from '@/stores/sessionStore';
import type { SensorId, SensorReading } from '@/types';

const SIM_HZ = 20;

export function useWebSocketBridge() {
  const wsUrl = useSettings((s) => s.wsUrl);
  const demoMode = useSettings((s) => s.demoMode);
  const paused = useSensors((s) => s.paused);
  const reconnectNonce = useSensors((s) => s.reconnectNonce);

  const clientRef = useRef<PostureWebSocket | null>(null);
  const scoreRef = useRef(new ScoreTracker());
  const simIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const alertTimerRef = useRef<{ A: number | null; B: number | null }>({
    A: null,
    B: null,
  });

  // Sync window for scoring
  useEffect(() => {
    scoreRef.current.setWindow(POSTURE_CONSTANTS.SCORE_WINDOW_SEC);
  }, []);

  // Main effect — connection + demo simulation
  useEffect(() => {
    const { setConnection, setRaw, setProcessed, setScore, pushLog } =
      useSensors.getState();

    const handleReading = (reading: SensorReading) => {
      const state = useSensors.getState();
      if (state.paused) return;
      const settings = useSettings.getState();

      pushLog(reading);
      setRaw(reading.id, {
        pitch: reading.pitch,
        roll: reading.roll,
        ts: reading.ts,
      });

      const prev = state.sensors[reading.id]?.smoothed;
      const processed = processReading({
        reading,
        prevSmoothed: prev,
        offsets: settings.offsets,
        thresholds: settings.thresholds,
        signs: settings.signs,
      });
      setProcessed(reading.id, processed);

      // Score combined
      const other = state.sensors[reading.id === 'A' ? 'B' : 'A'];
      const overall = other
        ? combinedStatus(processed.status, other.status)
        : processed.status;
      scoreRef.current.push(overall, reading.ts);
      setScore(scoreRef.current.score(reading.ts));

      // Sustained alert
      checkAlert(reading.id, processed.status, reading.ts);
    };

    // Cleanup helpers
    const stopSim = () => {
      if (simIntervalRef.current) {
        clearInterval(simIntervalRef.current);
        simIntervalRef.current = null;
      }
    };
    const stopWs = () => {
      if (clientRef.current) {
        clientRef.current.close();
        clientRef.current = null;
      }
    };

    if (demoMode) {
      stopWs();
      setConnection({ kind: 'open' });
      const start = Date.now();
      simIntervalRef.current = setInterval(() => {
        const t = (Date.now() - start) / 1000;
        const aPitch = Math.sin(t * 0.4) * 15 + Math.sin(t * 0.13) * 8;
        const aRoll = Math.cos(t * 0.31) * 8;
        const bPitch = Math.sin(t * 0.27 + 1) * 10;
        const bRoll = Math.cos(t * 0.22) * 12 + Math.sin(t * 0.07) * 4;
        handleReading({ id: 'A', pitch: aPitch, roll: aRoll, ts: Date.now() });
        handleReading({ id: 'B', pitch: bPitch, roll: bRoll, ts: Date.now() });
      }, 1000 / SIM_HZ);
      return () => {
        stopSim();
      };
    }

    stopSim();
    const client = new PostureWebSocket(wsUrl);
    clientRef.current = client;

    const unsubState = client.onState((state) => setConnection(state));
    const unsubMsg = client.subscribe(handleReading);
    client.connect();

    return () => {
      unsubState();
      unsubMsg();
      stopWs();
    };
  }, [wsUrl, demoMode, reconnectNonce]);

  function checkAlert(id: SensorId, status: string, ts: number) {
    const settings = useSettings.getState();
    const warnMs = settings.thresholds.warnDuration * 1000;
    const t = alertTimerRef.current;

    if (status === 'bad') {
      if (t[id] == null) {
        t[id] = ts;
      } else if (ts - t[id]! > warnMs) {
        t[id] = ts; // reset so we don't spam
        const label = id === 'A' ? 'Boyun' : 'Sırt';
        useSession.getState().registerAlert(`${label} eğilimi sınırı aşıldı`);
        useSensors.getState().setAlertAt(ts);
        toast.warn(`${label} eğilimi`, 'Sırtınızı düzeltin.');
        if (settings.hapticEnabled && typeof navigator !== 'undefined') {
          try {
            navigator.vibrate?.(80);
          } catch {
            /* noop */
          }
        }
      }
    } else {
      t[id] = null;
    }
  }

  // Pause: drop new data but keep connection
  useEffect(() => {
    // no-op; handleReading checks paused live
  }, [paused]);
}
