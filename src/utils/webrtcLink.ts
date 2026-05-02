/** Browser-only WebRTC helpers. Signaling is out-of-band (paste / QR / AirDrop). */

const ICE: RTCConfiguration = {
  iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
};

function waitIceGatheringComplete(pc: RTCPeerConnection, timeoutMs = 20000): Promise<void> {
  if (pc.iceGatheringState === "complete") return Promise.resolve();
  return new Promise((resolve, reject) => {
    const t = window.setTimeout(() => {
      pc.removeEventListener("icegatheringstatechange", onIce);
      reject(new Error("Timed out waiting for network info. Try again."));
    }, timeoutMs);
    const onIce = () => {
      if (pc.iceGatheringState === "complete") {
        window.clearTimeout(t);
        pc.removeEventListener("icegatheringstatechange", onIce);
        resolve();
      }
    };
    pc.addEventListener("icegatheringstatechange", onIce);
    onIce();
  });
}

/** SDP is ASCII — base64 keeps paste-friendly one-line blobs */
export function encodeSdp(sdp: string): string {
  return btoa(sdp);
}

export function decodeSdp(b64: string): string {
  const t = b64.trim().replace(/\s/g, "");
  return atob(t);
}

export interface HostSession {
  pc: RTCPeerConnection;
  dataChannel: RTCDataChannel;
  offerPayload: string;
}

/** Host: creates offer + outgoing data channel (non-trickle: full SDP). */
export async function startHostSession(): Promise<HostSession> {
  const pc = new RTCPeerConnection(ICE);
  const dataChannel = pc.createDataChannel("p2p", { ordered: true });
  const offer = await pc.createOffer();
  await pc.setLocalDescription(offer);
  await waitIceGatheringComplete(pc);
  const sdp = pc.localDescription?.sdp;
  if (!sdp) throw new Error("Could not create connection offer.");
  return { pc, dataChannel, offerPayload: encodeSdp(sdp) };
}

export interface GuestSession {
  pc: RTCPeerConnection;
  dataChannel: Promise<RTCDataChannel>;
  answerPayload: string;
}

/** Guest: consumes offer SDP, returns answer SDP + incoming channel. */
export async function startGuestSession(offerPayload: string): Promise<GuestSession> {
  const pc = new RTCPeerConnection(ICE);
  const dataChannel = new Promise<RTCDataChannel>((resolve) => {
    pc.ondatachannel = (ev) => resolve(ev.channel);
  });
  const offer: RTCSessionDescriptionInit = {
    type: "offer",
    sdp: decodeSdp(offerPayload),
  };
  await pc.setRemoteDescription(offer);
  const answer = await pc.createAnswer();
  await pc.setLocalDescription(answer);
  await waitIceGatheringComplete(pc);
  const sdp = pc.localDescription?.sdp;
  if (!sdp) throw new Error("Could not create connection answer.");
  return { pc, dataChannel, answerPayload: encodeSdp(sdp) };
}

/** Host: apply guest's answer SDP. */
export async function hostApplyAnswer(
  pc: RTCPeerConnection,
  answerPayload: string
): Promise<void> {
  const answer: RTCSessionDescriptionInit = {
    type: "answer",
    sdp: decodeSdp(answerPayload),
  };
  await pc.setRemoteDescription(answer);
}

export function closePeer(pc: RTCPeerConnection | null): void {
  try {
    pc?.getSenders().forEach((s) => s.track?.stop());
    pc?.close();
  } catch {
    // ignore
  }
}
