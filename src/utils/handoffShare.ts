export type CopyOutcome = 'clipboard' | 'exec-command' | 'failed';
export type ShareOutcome = 'shared' | 'cancelled' | 'fallback-copied' | 'unavailable';

export interface ClipboardAndShareDeps {
  writeClipboard?: (text: string) => Promise<void>;
  execCommandCopy?: (text: string) => boolean;
  nativeShare?: (data: { title: string; text: string }) => Promise<void>;
}

function defaultExecCommandCopy(text: string): boolean {
  if (typeof document === 'undefined' || !document.body) {
    return false;
  }
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', 'true');
  textarea.style.position = 'fixed';
  textarea.style.insetInlineStart = '-9999px';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);

  try {
    textarea.select();
    textarea.setSelectionRange(0, textarea.value.length);
    return typeof document.execCommand === 'function' && document.execCommand('copy');
  } catch {
    return false;
  } finally {
    document.body.removeChild(textarea);
  }
}

export async function copyHandoffText(
  text: string,
  deps: ClipboardAndShareDeps = {},
): Promise<CopyOutcome> {
  const writeClipboard =
    deps.writeClipboard ??
    (typeof navigator !== 'undefined' && navigator.clipboard?.writeText
      ? (value: string) => navigator.clipboard.writeText(value)
      : undefined);

  if (writeClipboard) {
    try {
      await writeClipboard(text);
      return 'clipboard';
    } catch {
      // Fall through to execCommand fallback below.
    }
  }

  const execCopy = deps.execCommandCopy ?? defaultExecCommandCopy;
  return execCopy(text) ? 'exec-command' : 'failed';
}

function isShareAbortError(error: unknown): boolean {
  if (!error || typeof error !== 'object') {
    return false;
  }
  const name = (error as { name?: unknown }).name;
  return name === 'AbortError';
}

export async function shareHandoffText(
  params: { title: string; text: string },
  deps: ClipboardAndShareDeps = {},
): Promise<ShareOutcome> {
  const nativeShare =
    deps.nativeShare ??
    (typeof navigator !== 'undefined' && typeof navigator.share === 'function'
      ? (data: { title: string; text: string }) => navigator.share(data)
      : undefined);

  if (nativeShare) {
    try {
      await nativeShare(params);
      return 'shared';
    } catch (error) {
      if (isShareAbortError(error)) {
        return 'cancelled';
      }
      // Fall back to copying summary text if native share failed unexpectedly.
    }
  }

  const copyOutcome = await copyHandoffText(params.text, deps);
  return copyOutcome === 'failed' ? 'unavailable' : 'fallback-copied';
}
