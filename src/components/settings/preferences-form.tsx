/**
 * Preference toggles that only persist when the user presses Save. Toggling
 * changes a local draft; Save sends every toggle in the form in a single
 * request. Shared by the Settings and Welcome pages.
 */

import { Button, chakra, HStack, Icon, Text } from '@chakra-ui/react';
import GLOBAL_COPY from 'configs/content/global.json';
import SETTINGS_COPY from 'configs/content/settings.json';
import {
  FormEvent,
  ReactNode,
  useEffect,
  useId,
  useMemo,
  useState,
} from 'react';
import { FaCircleCheck } from 'react-icons/fa6';
import { RichText } from 'src/components/rich-text';
import { useUserData } from 'src/hooks/useUserData';
import {
  SavePreferencesOptions,
  UserPreferences,
  UserPreferencesKeys,
} from 'src/hooks/useUserData/types';

import { SettingsSection } from './settings-section';
import {
  EMAIL_TOGGLE_KEYS,
  getEmailToggleState,
  SettingAlert,
  SettingToggle,
  TOGGLE_TO_PREF,
  ToggleKey,
} from './toggles';

const COPY = SETTINGS_COPY.preferencesForm;

export interface PreferencesFormSection {
  title: ReactNode;
  subtitle?: ReactNode;
  toggleKeys: ToggleKey[];
}

export interface PreferencesFormProps {
  /** Toggle groups, each rendered under its own heading. Keep the array
   * stable (e.g. a module constant). */
  sections: PreferencesFormSection[];
  /**
   * Values to start the toggles from instead of the user's saved preferences,
   * e.g. opt-in defaults for first-time users. Like an input's `defaultValue`,
   * it's only read when the toggles are set up: on mount and once the profile
   * loads. Later changes never overwrite the user's in-progress edits.
   */
  initialValues?: Partial<UserPreferences>;
  saveLabel?: string;
  saveOptions?: SavePreferencesOptions;
  /**
   * Keep Save enabled when nothing has changed (the welcome page's save also
   * completes onboarding). By default Save is disabled until a toggle changes.
   */
  allowUnchangedSave?: boolean;
  /** Called after a successful save. */
  onSaved?: () => void;
  /** Called whenever the form gains or loses unsaved changes, e.g. to warn
   * before leaving the page. */
  onUnsavedChangesChange?: (hasUnsavedChanges: boolean) => void;
}

type PreferenceValues = Partial<Record<UserPreferencesKeys, boolean>>;

const pickValues = (
  source: Partial<UserPreferences>,
  keys: UserPreferencesKeys[],
): PreferenceValues =>
  Object.fromEntries(keys.map(key => [key, Boolean(source[key])]));

export function PreferencesForm({
  sections,
  initialValues,
  saveLabel = COPY.save.label,
  saveOptions,
  allowUnchangedSave = false,
  onSaved,
  onUnsavedChangesChange,
}: PreferencesFormProps) {
  const { account, error, hasLoadedProfile, preferences, savePreferences } =
    useUserData();

  const prefKeys = useMemo(
    () =>
      sections.flatMap(section =>
        section.toggleKeys.map(key => TOGGLE_TO_PREF[key]),
      ),
    [sections],
  );

  // Toggles only change this draft; nothing is persisted until Save.
  const [draft, setDraft] = useState<PreferenceValues>(() =>
    pickValues({ ...preferences, ...initialValues }, prefKeys),
  );
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved'>('idle');

  // Re-seed once when the profile loads (unless it had already loaded on
  // mount), so the toggles show the real values rather than the pre-load ones.
  // Seed only once so later preference updates never overwrite edits.
  // Done during render, not in an effect: an effect would first commit the
  // pre-load draft against the loaded preferences, which reads as unsaved
  // changes and briefly arms the page's leave warning.
  const [hasSeeded, setHasSeeded] = useState(hasLoadedProfile);
  if (hasLoadedProfile && !hasSeeded) {
    setHasSeeded(true);
    setDraft(pickValues({ ...preferences, ...initialValues }, prefKeys));
  }

  const emailToggle = getEmailToggleState(account);
  const emailAlertId = useId();

  // The email toggles can't be on without an email on the record, whatever
  // the draft or saved value says. Until the profile loads the email is
  // unknown, not missing, so show the starting values as they are.
  const withEmailRule = (values: PreferenceValues): PreferenceValues => {
    if (!hasLoadedProfile || !emailToggle.isDisabled) return values;
    const next = { ...values };
    EMAIL_TOGGLE_KEYS.forEach(key => {
      const pref = TOGGLE_TO_PREF[key];
      if (pref in next) next[pref] = false;
    });
    return next;
  };

  const values = withEmailRule(draft);
  const savedValues = withEmailRule(pickValues(preferences, prefKeys));
  const hasChanges = prefKeys.some(key => values[key] !== savedValues[key]);

  useEffect(() => {
    onUnsavedChangesChange?.(hasChanges);
  }, [hasChanges, onUnsavedChangesChange]);

  const isEmailToggle = (key: ToggleKey) => EMAIL_TOGGLE_KEYS.includes(key);
  // Shown once, above the first section with email toggles.
  const emailAlertSection = sections.findIndex(section =>
    section.toggleKeys.some(isEmailToggle),
  );

  const showSaved = status === 'saved' && !hasChanges;

  const handleToggle = (key: ToggleKey, checked: boolean) => {
    setDraft(prev => ({ ...prev, [TOGGLE_TO_PREF[key]]: checked }));
    setStatus('idle');
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatus('saving');
    const result = await savePreferences(values, saveOptions);
    if (!result?.ok) {
      // The hook surfaces the failure through `error`.
      setStatus('idle');
      return;
    }
    setStatus('saved');
    onSaved?.();
  };

  return (
    <chakra.form onSubmit={handleSubmit} w='full'>
      {sections.map((section, sectionIndex) => (
        <SettingsSection
          key={section.toggleKeys.join()}
          title={section.title}
          subtitle={section.subtitle}
        >
          {emailToggle.alert && sectionIndex === emailAlertSection && (
            <SettingAlert id={emailAlertId}>{emailToggle.alert}</SettingAlert>
          )}
          {section.toggleKeys.map((key, index) => (
            <SettingToggle
              key={key}
              label={SETTINGS_COPY.toggles[key].label}
              description={
                <RichText
                  text={SETTINGS_COPY.toggles[key].description}
                  values={{ ecosystemName: GLOBAL_COPY.brand.ecosystemName }}
                />
              }
              isChecked={Boolean(values[TOGGLE_TO_PREF[key]])}
              onChange={checked => handleToggle(key, checked)}
              // Nothing to edit until the profile loads: its values would
              // replace any change made before then.
              isDisabled={
                !hasLoadedProfile ||
                (isEmailToggle(key) && emailToggle.isDisabled)
              }
              // The alert sits above the email toggles, so point each one at
              // it to keep the reason they're disabled with the switch for
              // screen readers.
              describedBy={
                isEmailToggle(key) && emailToggle.alert
                  ? emailAlertId
                  : undefined
              }
            />
          ))}
        </SettingsSection>
      ))}

      {error && (
        <Text color='red.600' fontSize='sm' mb={4} role='alert'>
          {error}
        </Text>
      )}

      <HStack gap={4} flexWrap='wrap'>
        <Button
          type='submit'
          colorPalette='primary'
          // Don't let a save send defaults before the real values have loaded.
          disabled={!hasLoadedProfile || (!allowUnchangedSave && !hasChanges)}
          loading={status === 'saving'}
          loadingText={COPY.save.loading}
        >
          {saveLabel}
        </Button>
        {/* Always mounted so screen readers announce the message when it
            appears. */}
        <HStack>
          {showSaved && (
            <Icon as={FaCircleCheck} color='primary.400' aria-hidden='true' />
          )}
          <Text role='status' color='primary.700' fontSize='sm'>
            {showSaved ? COPY.saved : ''}
          </Text>
        </HStack>
      </HStack>
    </chakra.form>
  );
}
