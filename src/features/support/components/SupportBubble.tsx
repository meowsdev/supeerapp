import { Pressable, View } from 'react-native';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { Pdf01Icon } from '@hugeicons/core-free-icons';
import * as WebBrowser from 'expo-web-browser';
import { AppText, RemotePicture, VoiceMessagePlayer } from '@/components/ui';
import { parseCallLog } from '@/features/order-chat/call-log';
import { CallLogBubble } from '@/features/order-chat/components/CallLogBubble';
import { formatTime } from '@/lib/format';
import { isUploadPath, mediaUrl } from '@/lib/media-url';
import { openImageViewer } from '@/store/useImageViewerStore';
import { useT } from '@/lib/i18n';
import { colors } from '@/theme';
import type { SupportMessage } from '../support.types';

/** A PDF support sent: its name in a card, opened in the phone's own viewer. */
function DocumentCard({ fileUrl, name }: { fileUrl: string; name: string }) {
  const t = useT();
  const link = mediaUrl(fileUrl);

  return (
    <Pressable
      onPress={() => link && void WebBrowser.openBrowserAsync(link)}
      className="min-w-[200px] flex-row items-center gap-2.5 rounded-lg bg-white/70 p-2 hairline"
    >
      <View className="size-9 items-center justify-center rounded-lg bg-surface">
        <HugeiconsIcon icon={Pdf01Icon} size={20} color={colors.danger} strokeWidth={2} />
      </View>
      <View className="min-w-0 shrink">
        <AppText variant="bodyStrong" numberOfLines={1}>
          {name || t('Document')}
        </AppText>
        <AppText variant="caption" className="text-muted">
          {t('PDF · tap to open')}
        </AppText>
      </View>
    </Pressable>
  );
}

/**
 * One message of the Support chat: words, a photo, a PDF, a voice message, or
 * a call that has ended — the web's `SupportBubble`, the same five kinds.
 * Mine on the right, Support's on the left.
 */
export function SupportBubble({
  message,
  isMine,
  viewerId,
  onCall,
}: {
  message: SupportMessage;
  isMine: boolean;
  viewerId?: string;
  /** "Call again" on a call that has ended: the same call the message box starts. */
  onCall?: () => void;
}) {
  const { type = 'TEXT', fileUrl } = message;

  // A call's own history line, saved by the server when the call ended.
  const log = type === 'CALL' ? parseCallLog(message.text) : null;
  if (log) {
    return (
      <CallLogBubble
        log={log}
        isMine={isMine}
        viewerId={viewerId}
        at={message.createdAt}
        onCall={onCall}
      />
    );
  }

  return (
    <View
      className={`max-w-[78%] rounded-xl px-3 py-2 ${isMine ? 'self-end bg-secondary' : 'self-start bg-white'}`}
    >
      {type === 'AUDIO' && isUploadPath(fileUrl, 'voice-messages') ? (
        <VoiceMessagePlayer fileUrl={fileUrl} isMine={isMine} />
      ) : null}

      {type === 'IMAGE' && isUploadPath(fileUrl, 'chat-images') ? (
        <Pressable
          onPress={() => openImageViewer(fileUrl)}
          className={message.text ? 'mb-1' : ''}
        >
          <RemotePicture source={fileUrl} size={220} height={220} rounded={8} />
        </Pressable>
      ) : null}

      {type === 'FILE' && isUploadPath(fileUrl, 'chat-documents') ? (
        <DocumentCard fileUrl={fileUrl} name={message.text} />
      ) : message.text && type !== 'AUDIO' ? (
        <AppText variant="body">{message.text}</AppText>
      ) : null}

      <AppText variant="caption" className="mt-0.5 text-right text-muted">
        {formatTime(message.createdAt)}
      </AppText>
    </View>
  );
}
