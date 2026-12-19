/**
 * Form fields, pickers, uploads and sign-in. Keys are `forms.<component>.<name>`.
 * Each component reads only its own groups (`useMessages(enGroup, …)`), so a
 * component bundles only its own English words.
 */

export const enFormsShared = {
  'forms.shared.optionalTag': '(Optional)',
  'forms.shared.signIn': 'Sign in',
  'forms.shared.firstName': 'First name',
  'forms.shared.lastName': 'Last name',
  'forms.shared.emailAddress': 'Email address',
  'forms.shared.message': 'Message',
  'forms.shared.submit': 'Submit',
  'forms.shared.noResultsFound': 'No results found',
  'forms.shared.filters': 'Filters',
  'forms.shared.moreInfo': 'More info',
  'forms.shared.selectedCount': '{count} selected',
  'forms.shared.closeOptions': 'Close options',
  'forms.shared.openOptions': 'Open options',
  'forms.shared.showPassword': 'Show password',
  'forms.shared.hidePassword': 'Hide password',
  'forms.shared.enterPassword': 'Enter your password',
  'forms.shared.cardNumber': 'Card number',
  'forms.shared.hue': 'Hue',
  'forms.shared.opacity': 'Opacity',
  'forms.shared.recentlyUsed': 'Recently used',
  'forms.shared.addStop': 'Add stop',
  'forms.shared.selectOption': 'Select option',
  'forms.shared.selectAnOption': 'Select an option',
  'forms.shared.selectPlaceholder': 'Select...',
  'forms.shared.noOptions': 'No options',
  'forms.shared.uploaded': 'Uploaded',
  'forms.shared.selectCountry': 'Select country',
  'forms.shared.tagsTotal': '{count} tags total',
  'forms.shared.email': 'Email',
  'forms.shared.password': 'Password',
  'forms.shared.selectTimezone': 'Select timezone',
  'forms.shared.moreCount': '{count} more',
} as const;

export const enFormsApplicationForm = {
  'forms.applicationForm.uploadFile': 'Upload file',
} as const;

export const enFormsColorPicker = {
  'forms.colorPicker.fillType': 'Fill type',
  'forms.colorPicker.stops': 'Stops',
  'forms.colorPicker.pickFromScreen': 'Pick colour from screen',
  'forms.colorPicker.pickUnsupported': 'Not supported in this browser',
  'forms.colorPicker.hueValue': 'Hue {value}°',
  'forms.colorPicker.opacityValue': 'Opacity {value}%',
  'forms.colorPicker.colourSource': 'Colour source',
  'forms.colorPicker.custom': 'Custom',
  'forms.colorPicker.libraries': 'Libraries',
  'forms.colorPicker.recentColours': 'Recently used colours',
  'forms.colorPicker.libraryColours': 'Library colours',
  'forms.colorPicker.contrastFail': 'Fail',
  'forms.colorPicker.contrastAaLarge': 'AA large',
  'forms.colorPicker.contrastOnWhite': '{ratio}:1 on white',
  'forms.colorPicker.contrastOnBlack': '{ratio}:1 on black',
  'forms.colorPicker.contrastAgainstWhite': '{ratio}:1 against white',
  'forms.colorPicker.contrastAgainstBlack': '{ratio}:1 against black',
} as const;

export const enFormsColorSpectrum = {
  'forms.colorSpectrum.label': 'Color spectrum',
  'forms.colorSpectrum.value': 'Saturation {saturation}%, brightness {brightness}%',
} as const;

export const enFormsColorValueInput = {
  'forms.colorValueInput.format': 'Color format',
  'forms.colorValueInput.value': 'Color value',
} as const;

export const enFormsCurrencyField = {
  'forms.currencyField.selectCurrency': 'Select currency',
} as const;

export const enFormsDropzoneField = {
  'forms.dropzoneField.label': 'Upload/Add attachments',
} as const;

export const enFormsFileUploadProgress = {
  'forms.fileUploadProgress.pause': 'Pause upload',
  'forms.fileUploadProgress.resume': 'Resume upload',
  'forms.fileUploadProgress.cancel': 'Cancel upload',
  'forms.fileUploadProgress.retry': 'Retry upload',
  'forms.fileUploadProgress.expand': 'Expand upload tray',
  'forms.fileUploadProgress.delete': 'Delete upload',
  'forms.fileUploadProgress.statusPaused': 'Upload paused',
  'forms.fileUploadProgress.statusComplete': 'Upload complete',
  'forms.fileUploadProgress.statusRemoved': 'File removed',
  'forms.fileUploadProgress.statusUploading': 'Uploading, {percent}%',
  'forms.fileUploadProgress.progressOf': '{current} of {total}, {percent}%',
  'forms.fileUploadProgress.name': '{title} upload',
  'forms.fileUploadProgress.progressName': '{title} upload progress',
  'forms.fileUploadProgress.progressShort': '{title} progress',
  'forms.fileUploadProgress.badgeRemoved': 'Removed',
  'forms.fileUploadProgress.captionPaused': 'Paused',
  'forms.fileUploadProgress.captionFailed': 'Failed',
  'forms.fileUploadProgress.captionQueued': 'Queued',
} as const;

export const enFormsOtpInput = {
  'forms.otpInput.label': 'One-time code',
  'forms.otpInput.character': 'Character {index} of {total}',
} as const;

export const enFormsPasswordStrength = {
  'forms.passwordStrength.header': 'Must contain at least;',
  'forms.passwordStrength.label': 'Password requirements',
  'forms.passwordStrength.idle': 'Not yet met',
  'forms.passwordStrength.success': 'Met',
  'forms.passwordStrength.warning': 'Met with warning',
  'forms.passwordStrength.error': 'Not met',
  'forms.passwordStrength.requirements': 'Requirements',
  'forms.passwordStrength.met': ', met',
  'forms.passwordStrength.notMet': ', not met',
} as const;

export const enFormsSearchField = {
  'forms.searchField.placeholder': 'Type or search for anything...',
} as const;

export const enFormsShareLinkField = {
  'forms.shareLinkField.copied': 'Link copied',
} as const;

export const enFormsSignInForm = {
  'forms.signInForm.forgotPassword': 'Forgot password?',
  'forms.signInForm.orSignInWith': 'Or sign in with',
  'forms.signInForm.resendCode': 'Resend code',
  'forms.signInForm.resendTitle': 'Did not receive OTP?',
  'forms.signInForm.resendHint': 'Check your spam folder or click resend.',
  'forms.signInForm.headerOtp': 'Verify identity',
  'forms.signInForm.headerLogin': 'Sign in with phone',
  'forms.signInForm.otpSent': 'We’ve sent a {length}-digit code to {phone}. Enter it below to continue.',
  'forms.signInForm.resendIn': 'Resend in {seconds}s',
  'forms.signInForm.resendIn30': 'Resend in 30sec',
  'forms.signInForm.resendOtp': 'Resend OTP',
  'forms.signInForm.phonePlaceholder': 'Enter phone number',
  'forms.signInForm.passwordPlaceholder': 'Enter password',
} as const;

export const enFormsSocialSignInButtons = {
  'forms.socialSignInButtons.label': 'Alternative sign-in methods',
  'forms.socialSignInButtons.signInWith': 'Sign in with {provider}',
} as const;

export const enFormsTagInputChips = {
  'forms.tagInputChips.placeholder': 'Choose',
} as const;

export const enFormsUploadedFile = {
  'forms.uploadedFile.refresh': 'Refresh upload',
  'forms.uploadedFile.delete': 'Delete file',
  'forms.uploadedFile.download': 'Download file',
} as const;

export const enFormsMagicLinkForm = {
} as const;

export const enFormsSessionExpiredDialog = {
} as const;

export const enFormsSignUpForm = {
} as const;

export const enFormsTwoFactorSetup = {
} as const;

export const enFormsColorChanger = {
} as const;

export const enFormsColorChooser = {
} as const;

export const enFormsGradientBuilder = {
} as const;

export const enFormsAudienceBuilderPanel = {
} as const;

export const enFormsSharePermissionsPanel = {
} as const;

export const enFormsAddressField = {
  'forms.addressField.legend': 'Address',
  'forms.addressField.line1': 'Address line 1',
  'forms.addressField.line2': 'Address line 2',
  'forms.addressField.line2Placeholder': 'Apt, suite, unit',
  'forms.addressField.city': 'City',
  'forms.addressField.state': 'State / region',
  'forms.addressField.postalCode': 'Postal code',
  'forms.addressField.country': 'Country',
} as const;

export const enFormsInlineEditField = {
  'forms.inlineEditField.placeholder': 'Click to edit',
  'forms.inlineEditField.editLabel': '{value}, {label} — click to edit',
} as const;

export const enFormsSaveBar = {
  'forms.saveBar.message': 'Unsaved changes',
  'forms.saveBar.save': 'Save changes',
  'forms.saveBar.discard': 'Discard',
  'forms.saveBar.saving': 'Saving…',
  'forms.saveBar.label': 'Save bar',
} as const;

export const enFormsPaymentMethodSelectBlock = {
} as const;

export const enFormsPlanSelectorBlock = {
} as const;

export const enFormsSelectableTable = {
  'forms.selectableTable.selectAll': 'Select all rows',
} as const;

export const enFormsPriceRangePanel = {
} as const;

export const enFormsTagPickers = {
  'forms.tagPickers.remove': 'Remove {label}',
  'forms.tagPickers.chipHint': '{label}, press Backspace to remove',
  'forms.tagPickers.selectAll': 'Select all',
  'forms.tagPickers.clearAll': 'Clear all',
  'forms.tagPickers.clear': 'Clear',
  'forms.tagPickers.done': 'Done',
  'forms.tagPickers.keyMove': 'Move',
  'forms.tagPickers.keyRemove': 'Remove',
  'forms.tagPickers.keyClose': 'Close',
  'forms.tagPickers.keyAdd': 'Add',
  'forms.tagPickers.keyNext': 'Next',
  'forms.tagPickers.moreAria': '{count} more selected',
  'forms.tagPickers.moreTitle': '{count} more',
  'forms.tagPickers.editSelection': 'Edit teams',
  'forms.tagPickers.selectedCount': '{count} selected',
  'forms.tagPickers.addedCount': '{count} added',
  'forms.tagPickers.footerCount': '{selected} of {total} · {people} people',
  'forms.tagPickers.personOne': '{count} person',
  'forms.tagPickers.personMany': '{count} people',
  'forms.tagPickers.trayPeople': '{people} people',
  'forms.tagPickers.tabSelected': 'Selected',
  'forms.tagPickers.tabAll': 'All teams',
  'forms.tagPickers.tabShow': 'Show',
  'forms.tagPickers.trayEmpty': 'No teams yet. Pick some under All teams.',
  'forms.tagPickers.overflow.title': 'Changelog digest',
  'forms.tagPickers.overflow.description': 'Pick the teams that get the weekly release notes.',
  'forms.tagPickers.overflow.label': 'Teams',
  'forms.tagPickers.overflow.placeholder': 'Choose teams',
  'forms.tagPickers.overflow.listLabel': 'Teams',
  'forms.tagPickers.overflow.selectedLabel': 'Selected teams',
  'forms.tagPickers.overflow.moreLabel': 'More selected teams',
  'forms.tagPickers.overflow.hint': 'Teams that don’t fit fold into the counter; press it to see them.',
  'forms.tagPickers.overflow.hintTray': 'The counter opens the tray with everyone who is in.',
  'forms.tagPickers.tray.emptyAria': 'Selected teams',
  'forms.tagPickers.comma.title': 'Tag this component',
  'forms.tagPickers.comma.description': 'Tags help people find it in the library.',
  'forms.tagPickers.comma.label': 'Tags',
  'forms.tagPickers.comma.placeholder': 'Add a tag',
  'forms.tagPickers.comma.hint': 'Type a tag and press Enter, or paste a comma-separated list.',
  'forms.tagPickers.comma.hintGhost': 'Tab accepts the grey completion; Enter or a comma adds the tag.',
  'forms.tagPickers.comma.addedLabel': 'Added tags',
  'forms.tagPickers.comma.suggestions': 'Suggestions',
  'forms.tagPickers.comma.matchOne': '{count} match',
  'forms.tagPickers.comma.matchMany': '{count} matches',
  'forms.tagPickers.comma.moreKeep': '{count} more, keep typing to narrow them',
  'forms.tagPickers.comma.noMatch': 'No match in the library',
  'forms.tagPickers.comma.allAdded': 'Everything that matches is already added.',
  'forms.tagPickers.comma.addRow': 'Add {text}',
  'forms.tagPickers.comma.announceAdded': '{tag} added',
  'forms.tagPickers.comma.announceRemoved': '{tag} removed',
  'forms.tagPickers.comma.announceDuplicate': '{tag} is already added',
  'forms.tagPickers.comma.announceArmed': '{tag} selected, press Backspace again to remove',
  'forms.tagPickers.ghost.suggested': 'Suggested',
  'forms.tagPickers.ghost.matches': 'Matches',
  'forms.tagPickers.ghost.noMatch': 'No match: Enter adds it as typed',
  'forms.tagPickers.fold.fold': 'Fold',
  'forms.tagPickers.fold.foldAria': 'Fold the teams back into the counter',
  'forms.tagPickers.fold.people': '{count} people get it',
  'forms.tagPickers.stack.title': 'Export colour styles',
  'forms.tagPickers.stack.description': 'Choose which colour styles ship in the export.',
  'forms.tagPickers.stack.label': 'Colours',
  'forms.tagPickers.stack.placeholder': 'Choose colours',
  'forms.tagPickers.stack.hint': 'The field grows as you pick; Backspace takes the last one off.',
  'forms.tagPickers.stack.selectedLabel': 'Selected colours',
  'forms.tagPickers.stack.stylesCount': '{count} styles',
  'forms.tagPickers.stack.footer': '{selected} colours · {styles} styles',
  'forms.tagPickers.stack.footerOne': '{selected} colour · {styles} styles',
  'forms.tagPickers.stack.aria': '{label}, {selected} selected, {styles} styles',
  'forms.tagPickers.stack.swatches.hint': 'The stack shows every colour you pick; the menu shows them at full size.',
  'forms.tagPickers.stack.swatches.summary': '{names} and {count} more',
  'forms.tagPickers.sorted.other': 'Other',
  'forms.tagPickers.sorted.description': 'Every tag in the library belongs to a kind; a tag you add takes its kind’s tint and files itself into its group.',
  'forms.tagPickers.comma.stateTitle': 'No tags yet',
  'forms.tagPickers.comma.stateText': 'Tags you add show up here.',
} as const;
