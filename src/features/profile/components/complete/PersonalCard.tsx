import { UserCircleIcon } from '@hugeicons/core-free-icons';
import { AppText, Input, SectionCard } from '@/components/ui';
import { UsernameTick } from './UsernameTick';
import type { UsernameState } from '../../hooks/useUsernameCheck';

/**
 * The number as the person types it here: the local 11 digits, without +88.
 * It is their own, so it is never masked — the backend only hides other people's
 * (`protectContactDetails` leaves the viewer's own alone).
 */
const localPhone = (phone: string) => phone.replace(/\D/g, '').replace(/^88/, '');

type Props = {
  name: string;
  onName: (value: string) => void;
  username: string;
  onUsername: (value: string) => void;
  usernameState: UsernameState;
  phone: string;
  /** The profile being looked at rather than filled in. */
  readOnly?: boolean;
};

/** Who they are. The number is the one they just verified, so it is read-only. */
export function PersonalCard(props: Props) {
  return (
    <SectionCard title="Personal Information" icon={UserCircleIcon} tone="warm">
      <Input
        label="Name"
        tone="form"
        value={props.name}
        onChangeText={props.onName}
        editable={!props.readOnly}
        placeholder="Full Name"
        autoCapitalize="words"
      />

      <Input
        label="Username"
        tone="form"
        value={props.username}
        onChangeText={(next) => props.onUsername(next.replace(/[^a-z0-9_]/gi, '').toLowerCase())}
        placeholder="Username"
        autoCapitalize="none"
        autoCorrect={false}
        maxLength={20}
        editable={!props.readOnly}
        leading={
          <AppText variant="body" className="pr-0.5 text-muted">
            @
          </AppText>
        }
        trailing={props.readOnly ? null : <UsernameTick state={props.usernameState} />}
        error={
          !props.readOnly && props.usernameState === 'taken' ? 'That username is taken' : undefined
        }
      />

      <Input
        label="Phone Number"
        tone="form"
        value={localPhone(props.phone)}
        editable={false}
        className="text-muted"
      />
    </SectionCard>
  );
}
