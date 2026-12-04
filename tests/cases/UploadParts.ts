/** Shared test-case titles for packages/{react,vue}/src/__tests__/UploadParts.test.*
 *  (DropzoneField / UploadFieldList / UploadFieldStack, FileDropZone, UploadDropzoneButtons, FileTypeIcon). */
export const uploadField = {
  name: 'DropzoneField',
  label: 'labels the body input and describes it with the hint and footer',
  error: 'error replaces the helper text, is announced as an alert and marks the body invalid',
  list: 'UploadFieldList separates its rows with hidden rules; UploadFieldStack renders its children',
} as const;

export const fileDropZone = {
  name: 'FileDropZone',
  input: 'wraps a file input described by the caption; picking files reports them',
  drop: 'dropping files reports them (only the first unless multiple)',
  dragState: 'dragging over marks the zone; leaving clears it',
  disabled: 'disabled: the input is disabled and drops are ignored',
  looks: 'soft style and the row, tile and slot layouts are marked on the zone; dragOver holds the drag look',
  noDrop: 'dropTarget off: a drop is left to the box around the zone',
} as const;

export const uploadContainer = {
  name: 'UploadDropzoneButtons',
  role: 'is a button named by its visible label and caption',
  'aria-label': 'aria-label replaces the visible name and the caption becomes the description',
  click: 'click reports the click and opens the native file dialog',
  drop: 'dropping files reports them (only the first unless multiple)',
  disabled: 'disabled: the button is disabled and drops are ignored',
} as const;

export const fileTypeIcon = {
  name: 'FileTypeIcon',
  decorative: 'decorative without aria-label (aria-hidden)',
  named: 'aria-label makes it role="img" with that name',
} as const;
