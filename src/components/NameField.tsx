import { useId, useState } from 'react';
import { services } from '../app/services';
import { MAX_NAME_LENGTH, sanitizeName } from '../domain/name';

/**
 * "What should we call you?", shared by onboarding and Settings. Optional.
 * The field keeps what is being typed (a trailing space included); `onChange`
 * gets the tidy name, or null when it is empty.
 */
export function NameField({ value, onChange, label = 'What should we call you?', onEnter }: { value: string | null; onChange: (name: string | null) => void; label?: string; onEnter?: () => void }) {
  const [text, setText] = useState(value ?? '');
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-body-sm font-medium text-ink">
        {label}
      </label>
      <p id={`${id}-hint`} className="mb-3 text-caption text-muted">
        {services.storageIsPersistent ? 'Optional. It stays on this device.' : 'Optional. It’s kept only while this tab is open.'}
      </p>
      <input
        id={id}
        type="text"
        className="field"
        value={text}
        maxLength={MAX_NAME_LENGTH}
        autoComplete="given-name"
        autoCapitalize="words"
        spellCheck={false}
        enterKeyHint={onEnter ? 'next' : 'done'}
        aria-describedby={`${id}-hint`}
        onChange={(event) => {
          setText(event.target.value);
          onChange(sanitizeName(event.target.value));
        }}
        // Enter puts a phone's keyboard away, then moves on where there is a next step. Not while an input method is still composing.
        onKeyDown={(event) => {
          if (event.key !== 'Enter' || event.nativeEvent.isComposing || event.repeat) return;
          event.currentTarget.blur();
          onEnter?.();
        }}
      />
    </div>
  );
}
