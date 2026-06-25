using UnityEngine;
using UnityEngine.InputSystem;
using NativeWebSocket;
using System.Collections.Generic;

[System.Serializable]
public class SensorData
{
    public string id;
    public float pitch;
    public float roll;
}

public class WebSocketBridge : MonoBehaviour
{
    [Header("Sunucu")]
    public string serverUrl = "ws://localhost:8765";

    [Header("Hedef Kemikler")]
    public Transform neckBone;
    public Transform spineBone;

    [Header("Canli Veri (Inspector)")]
    public float neckPitch;
    public float neckRoll;
    public float spinePitch;
    public float spineRoll;

    [Header("Kalibrasyon Offsetleri (Space ile sifirla)")]
    public float neckPitchOffset = 0f;
    public float neckRollOffset = 0f;
    public float spinePitchOffset = 0f;
    public float spineRollOffset = 0f;

    [Header("Yon Ayari")]
    public float pitchSign = -1f;
    public float rollSign = 1f;

    [Header("Hassasiyet & Limit")]
    [Tooltip("Hareketi azalt (0.5 = yarisi kadar doner)")]
    [Range(0.1f, 1.0f)]
    public float sensitivity = 0.5f;
    [Tooltip("Olu bolge - bu acidan kucuk hareketleri yoksay")]
    [Range(0f, 10f)]
    public float deadZone = 2f;
    [Tooltip("Maks egilme acisi")]
    [Range(10f, 90f)]
    public float maxAngle = 45f;

    [Header("Yumusatma (0=anlik, 1=cok yumusak)")]
    [Range(0f, 0.95f)]
    public float smoothing = 0.4f;

    [Header("Debug")]
    public bool logMessages = false;
    public bool autoReconnect = true;

    private WebSocket websocket;
    private Queue<string> messageQueue = new Queue<string>();
    private readonly object lockObj = new object();
    private bool reconnecting = false;

    private float lastNeckPitchRaw, lastNeckRollRaw;
    private float lastSpinePitchRaw, lastSpineRollRaw;
    private float smoothNeckP, smoothNeckR;
    private float smoothSpineP, smoothSpineR;

    async void Start()
    {
        await Connect();
    }

    async System.Threading.Tasks.Task Connect()
    {
        websocket = new WebSocket(serverUrl);
        websocket.OnOpen += () => { Debug.Log("✅ WS baglandi"); reconnecting = false; };
        websocket.OnError += (e) => Debug.LogError("❌ WS hata: " + e);
        websocket.OnClose += (e) =>
        {
            Debug.LogWarning("⚠️ WS kapandi");
            if (autoReconnect && !reconnecting)
            {
                reconnecting = true;
                Invoke(nameof(Reconnect), 2f);
            }
        };
        websocket.OnMessage += (bytes) =>
        {
            string msg = System.Text.Encoding.UTF8.GetString(bytes);
            lock (lockObj) { messageQueue.Enqueue(msg); }
        };
        await websocket.Connect();
    }

    async void Reconnect()
    {
        Debug.Log("🔁 Yeniden baglaniliyor...");
        await Connect();
    }

    void Update()
    {
        #if !UNITY_WEBGL || UNITY_EDITOR
        websocket?.DispatchMessageQueue();
        #endif

        if (Keyboard.current != null && Keyboard.current.spaceKey.wasPressedThisFrame)
            Calibrate();

        lock (lockObj)
        {
            while (messageQueue.Count > 0)
                ProcessMessage(messageQueue.Dequeue());
        }
    }

    public void Calibrate()
    {
        neckPitchOffset = lastNeckPitchRaw;
        neckRollOffset = lastNeckRollRaw;
        spinePitchOffset = lastSpinePitchRaw;
        spineRollOffset = lastSpineRollRaw;
        Debug.Log($"⚙️ Kalibre edildi! " +
                  $"A(P={neckPitchOffset:F1} R={neckRollOffset:F1}) " +
                  $"B(P={spinePitchOffset:F1} R={spineRollOffset:F1})");
    }

    float NormalizeAngle(float angle)
    {
        while (angle > 180f) angle -= 360f;
        while (angle < -180f) angle += 360f;
        return angle;
    }

    /// <summary>
    /// Olu bolge uygula: kucuk degerleri sifirla
    /// </summary>
    float ApplyDeadZone(float value, float threshold)
    {
        if (Mathf.Abs(value) < threshold) return 0f;
        // Olu bolge sonrasi yumusak gecis
        return Mathf.Sign(value) * (Mathf.Abs(value) - threshold);
    }

    /// <summary>
    /// Sensor degerini robot acisina cevir
    /// </summary>
    float ProcessAngle(float raw, float offset, float sign, bool wrapAround = false)
    {
        float diff;
        if (wrapAround)
            diff = NormalizeAngle(raw - offset);
        else
            diff = raw - offset;

        // Olu bolge
        diff = ApplyDeadZone(diff, deadZone);

        // Isaret ve hassasiyet uygula
        float result = diff * sign * sensitivity;

        // Limit
        return Mathf.Clamp(result, -maxAngle, maxAngle);
    }

    void ProcessMessage(string json)
    {
        SensorData data;
        try { data = JsonUtility.FromJson<SensorData>(json); }
        catch (System.Exception e)
        {
            Debug.LogWarning("Parse: " + e.Message);
            return;
        }

        if (data == null || string.IsNullOrEmpty(data.id)) return;

        if (logMessages)
            Debug.Log($"[{data.id}] P={data.pitch:F2} R={data.roll:F2}");

        if (data.id == "A")
        {
            lastNeckPitchRaw = data.pitch;
            lastNeckRollRaw = data.roll;

            float pTarget = ProcessAngle(data.pitch, neckPitchOffset, pitchSign, false);
            float rTarget = ProcessAngle(data.roll, neckRollOffset, rollSign, true);

            smoothNeckP = Mathf.Lerp(pTarget, smoothNeckP, smoothing);
            smoothNeckR = Mathf.Lerp(rTarget, smoothNeckR, smoothing);

            neckPitch = smoothNeckP;
            neckRoll = smoothNeckR;

            if (neckBone != null)
                neckBone.localRotation = Quaternion.Euler(smoothNeckP, 0, smoothNeckR);
        }
        else if (data.id == "B")
        {
            lastSpinePitchRaw = data.pitch;
            lastSpineRollRaw = data.roll;

            float pTarget = ProcessAngle(data.pitch, spinePitchOffset, pitchSign, false);
            float rTarget = ProcessAngle(data.roll, spineRollOffset, rollSign, true);

            smoothSpineP = Mathf.Lerp(pTarget, smoothSpineP, smoothing);
            smoothSpineR = Mathf.Lerp(rTarget, smoothSpineR, smoothing);

            spinePitch = smoothSpineP;
            spineRoll = smoothSpineR;

            if (spineBone != null)
                spineBone.localRotation = Quaternion.Euler(smoothSpineP, 0, smoothSpineR);
        }
    }

    async void OnApplicationQuit()
    {
        autoReconnect = false;
        if (websocket != null && websocket.State == WebSocketState.Open)
            await websocket.Close();
    }

    async void OnDestroy()
    {
        autoReconnect = false;
        if (websocket != null && websocket.State == WebSocketState.Open)
            await websocket.Close();
    }
}