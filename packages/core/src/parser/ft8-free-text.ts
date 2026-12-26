import { FT8MessageType, type FrameMessage, type FreeTextMode } from '@tx5dr/contracts';
import { FT8MessageParser } from './ft8-message-parser.js';

const FREE_TEXT = /^[A-Za-z0-9 +./?-]{1,13}$/;
const COMPACT_GREETING = /^(?:(?:TNX|TKS|THX|TU|GL)(?:73|88)|(?:73|88)(?:TNX|TKS|TU)|HNY(?:[0-9]{2}|[0-9]{4})|TEST[0-9]{1,4}|FT8TEST)$/;

/** Decoder metadata, when available, distinguishes identical rendered payloads. */
export function isFT8FreeText(frame: Pick<FrameMessage, 'message' | 'isFreeText'>, mode: FreeTextMode): boolean {
  if (mode === 'protocol') return frame.isFreeText === true;
  if (mode === 'smart' && frame.isFreeText !== undefined) return frame.isFreeText;

  const raw = frame.message.trim();
  if (!FREE_TEXT.test(raw) || FT8MessageParser.rawContainsUndecodedCallsign(raw)) return false;
  const text = raw.toUpperCase();
  if (/^CQ(?: |$)/.test(text) || FT8MessageParser.parseMessage(text).type !== FT8MessageType.UNKNOWN) return false;

  // Compact greetings otherwise look like single callsigns. Keep ambiguous
  // alphanumeric tokens, portable calls and telemetry out of this exemption.
  if (COMPACT_GREETING.test(text) || /^(?:73|88)$/.test(text)) return true;
  if (!/[A-Z]/.test(text)) return false;
  if (!/[0-9]/.test(text)) return true;
  return /(?:^| )(?:TNX|TKS|THX|TU|HI|HELLO|GOOD|LUCK|PSE|QSY|QSL|GL|HNY|XMAS|TEST|LOVE|HAPPY|DE|UR|DX|73|88)(?:[ ?.]+|$)/.test(text)
    || text.includes('?');
}
